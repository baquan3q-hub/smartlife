import crypto from 'node:crypto';
import { describe, it, expect, beforeAll, vi } from 'vitest';
import {
    registerClient, consent, exchangeToken, handleOAuth, isAllowedRedirectUri,
    seal, unseal, wwwAuthenticate, publicOrigin,
} from './mcpOAuth.js';
import { ApiError } from './authKey.js';

const KEY = 'sl_live_' + 'ab'.repeat(24);
const CLAUDE_CB = 'https://claude.ai/api/mcp/auth_callback';
const verifier = crypto.randomBytes(32).toString('base64url');
const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
const okVerify = async () => ['read:all', 'sticky:read'];

beforeAll(() => {
    process.env.MCP_OAUTH_SECRET = 'test-secret-'.padEnd(48, 'x');
});

function mockRes() {
    const res = { statusCode: 0, headers: {}, body: undefined };
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (b) => { res.body = b; return res; };
    res.end = () => res;
    res.setHeader = (k, v) => { res.headers[k.toLowerCase()] = v; };
    return res;
}

async function fullFlow() {
    const reg = registerClient({ client_name: 'Claude', redirect_uris: [CLAUDE_CB] });
    const clientId = reg.body.client_id;
    const issued = await consent(
        { action: 'issue', client_id: clientId, redirect_uri: CLAUDE_CB, code_challenge: challenge, key: KEY },
        { verifyKey: okVerify },
    );
    return { clientId, code: issued.body.code };
}

describe('seal / unseal', () => {
    it('round-trips and rejects tampering or wrong purpose', () => {
        const t = seal({ a: 1 }, 'code');
        expect(unseal(t, 'code')).toEqual({ a: 1 });
        expect(unseal(t, 'client')).toBeNull();
        const bad = t.slice(0, -2) + (t.endsWith('AA') ? 'BB' : 'AA');
        expect(unseal(bad, 'code')).toBeNull();
    });
    it('needs a server secret, falls back to an existing one', () => {
        const names = ['MCP_OAUTH_SECRET', 'GEMINI_API_KEYS', 'RESEND_API_KEY'];
        const saved = Object.fromEntries(names.map((n) => [n, process.env[n]]));
        names.forEach((n) => delete process.env[n]);
        expect(() => seal({}, 'code')).toThrow(ApiError);
        process.env.GEMINI_API_KEYS = 'AIza'.padEnd(39, 'k');
        const t = seal({ a: 1 }, 'code');
        expect(unseal(t, 'code')).toEqual({ a: 1 });
        names.forEach((n) => (saved[n] === undefined ? delete process.env[n] : (process.env[n] = saved[n])));
    });
});

describe('redirect_uri rules', () => {
    it.each([
        [CLAUDE_CB, true],
        ['http://localhost:6274/oauth/callback', true],
        ['http://127.0.0.1:33418/callback', true],
        ['cursor://anysphere.cursor-retrieval/oauth/callback', true],
        ['http://evil.com/cb', false],
        ['javascript:alert(1)', false],
        ['https://x.com/cb#frag', false],
        ['not a url', false],
    ])('%s → %s', (uri, ok) => expect(isAllowedRedirectUri(uri)).toBe(ok));
});

describe('register', () => {
    it('issues a client_id for Claude', () => {
        const r = registerClient({ client_name: 'Claude', redirect_uris: [CLAUDE_CB] });
        expect(r.status).toBe(201);
        expect(r.body.client_id).toBeTruthy();
        expect(r.body.token_endpoint_auth_method).toBe('none');
    });
    it('rejects bad redirect uris and confidential clients', () => {
        expect(registerClient({ redirect_uris: ['http://evil.com'] }).status).toBe(400);
        expect(registerClient({}).status).toBe(400);
        expect(registerClient({ redirect_uris: [CLAUDE_CB], token_endpoint_auth_method: 'client_secret_basic' }).status).toBe(400);
    });
});

describe('consent', () => {
    it('check returns client name and only a registered redirect_uri', async () => {
        const { body } = registerClient({ client_name: 'Claude', redirect_uris: [CLAUDE_CB] });
        const ok = await consent({ action: 'check', client_id: body.client_id, redirect_uri: CLAUDE_CB });
        expect(ok.body).toEqual({ client_name: 'Claude', redirect_uri: CLAUDE_CB });
        const bad = await consent({ action: 'check', client_id: body.client_id, redirect_uri: 'https://evil.com/cb' });
        expect(bad.status).toBe(400);
        expect((await consent({ action: 'check', client_id: 'garbage'.repeat(10) })).body.error).toBe('invalid_client');
    });
    it('issue refuses revoked keys and missing PKCE', async () => {
        const { body } = registerClient({ redirect_uris: [CLAUDE_CB] });
        const revoked = async () => { throw new ApiError(401, 'invalid_api_key', 'revoked'); };
        const base = { action: 'issue', client_id: body.client_id, redirect_uri: CLAUDE_CB, key: KEY };
        expect((await consent({ ...base, code_challenge: challenge }, { verifyKey: revoked })).status).toBe(400);
        expect((await consent(base, { verifyKey: okVerify })).status).toBe(400);
    });
});

describe('token', () => {
    it('exchanges a code with the right PKCE verifier for the API key', async () => {
        const { clientId, code } = await fullFlow();
        const r = exchangeToken({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: clientId, redirect_uri: CLAUDE_CB });
        expect(r.status).toBe(200);
        expect(r.body).toMatchObject({ access_token: KEY, token_type: 'Bearer', scope: 'read:all sticky:read' });
    });
    it('rejects wrong verifier, wrong client, expired code', async () => {
        const { clientId, code } = await fullFlow();
        const other = crypto.randomBytes(32).toString('base64url');
        expect(exchangeToken({ grant_type: 'authorization_code', code, code_verifier: other, client_id: clientId }).body.error).toBe('invalid_grant');
        expect(exchangeToken({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: 'x' }).body.error).toBe('invalid_grant');
        expect(exchangeToken({ grant_type: 'refresh_token' }).body.error).toBe('unsupported_grant_type');

        vi.useFakeTimers();
        vi.setSystemTime(Date.now() + 6 * 60 * 1000);
        expect(exchangeToken({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: clientId }).body.error).toBe('invalid_grant');
        vi.useRealTimers();
    });
});

describe('HTTP router', () => {
    const req = (over) => ({ method: 'GET', headers: { host: 'www.smartlife.courses' }, query: {}, ...over });

    it('serves discovery metadata as JSON', async () => {
        const res = mockRes();
        await handleOAuth(req(), res, 'prm');
        expect(res.statusCode).toBe(200);
        expect(res.body.resource).toBe('https://www.smartlife.courses/api/mcp');
        expect(res.body.authorization_servers).toEqual(['https://www.smartlife.courses']);

        const as = mockRes();
        await handleOAuth(req(), as, 'as');
        expect(as.body).toMatchObject({
            issuer: 'https://www.smartlife.courses',
            authorization_endpoint: 'https://www.smartlife.courses/oauth/authorize',
            token_endpoint: 'https://www.smartlife.courses/api/oauth/token',
            registration_endpoint: 'https://www.smartlife.courses/api/oauth/register',
            code_challenge_methods_supported: ['S256'],
        });
    });

    it('accepts form-encoded token requests (string body)', async () => {
        const { clientId, code } = await fullFlow();
        const body = new URLSearchParams({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: clientId }).toString();
        const res = mockRes();
        await handleOAuth(req({ method: 'POST', body }), res, 'token');
        expect(res.statusCode).toBe(200);
        expect(res.body.access_token).toBe(KEY);
    });

    it('builds WWW-Authenticate pointing at the metadata', () => {
        const origin = publicOrigin({ headers: { host: 'localhost:3000' } });
        expect(origin).toBe('http://localhost:3000');
        expect(wwwAuthenticate('https://www.smartlife.courses')).toContain(
            'resource_metadata="https://www.smartlife.courses/.well-known/oauth-protected-resource"');
    });
});
