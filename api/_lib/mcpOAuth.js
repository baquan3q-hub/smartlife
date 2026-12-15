// File: api/_lib/mcpOAuth.js
// OAuth 2.1 tối giản cho MCP server (api/mcp.js), để Claude (claude.ai, Desktop, Code) tự đăng nhập SmartLife.
//
// Luồng (đúng chuẩn MCP Authorization 2025-06-18):
//   1. Claude POST /api/mcp không có token → 401 + WWW-Authenticate: resource_metadata="…/.well-known/oauth-protected-resource"
//   2. Claude đọc /.well-known/oauth-protected-resource → biết máy chủ đăng nhập
//   3. Claude đọc /.well-known/oauth-authorization-server → biết các endpoint
//   4. Claude tự đăng ký: POST /api/oauth/register (Dynamic Client Registration) → client_id
//   5. Mở trình duyệt tới /oauth/authorize (trang React): người dùng đăng nhập SmartLife, bấm "Cho phép".
//      Trang đó tạo API key bằng hàm SQL create_api_key có sẵn (đúng user đang đăng nhập),
//      rồi gọi POST /api/oauth/consent để đổi key thành "mã tạm" (authorization code).
//   6. Claude POST /api/oauth/token (code + code_verifier PKCE) → access_token = chính API key đó.
//
// KHÔNG cần bảng mới trong database: client_id và authorization code là dữ liệu được MÃ HOÁ
// (AES-256-GCM) bằng secret trong biến môi trường MCP_OAUTH_SECRET, server tự giải mã để kiểm tra.
// Người dùng thu hồi quyền của Claude bằng cách thu hồi key ở Cài đặt → API Keys.

import crypto from 'node:crypto';
import { callRpc, ApiError } from './authKey.js';

const KEY_PATTERN = /^sl_live_[0-9a-f]{48}$/;
const CODE_TTL_SEC = 5 * 60; // mã tạm sống 5 phút
const KEY_TTL_SEC = 90 * 24 * 3600; // trang đồng ý tạo key 90 ngày
export const SCOPES_SUPPORTED = ['read:all', 'tasks:write', 'finance:write', 'insights:write', 'sticky:read', 'sticky:write'];

// ---------------------------------------------------------------------------
// Tiện ích
// ---------------------------------------------------------------------------
const LOOPBACK_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

/** Origin công khai của site (https://www.smartlife.courses, hoặc http://localhost:xxxx khi chạy thử). */
export function publicOrigin(req) {
    const first = (v) => String(v || '').split(',')[0].trim();
    const host = first(req.headers['x-forwarded-host']) || first(req.headers.host);
    const proto = first(req.headers['x-forwarded-proto']) || (LOOPBACK_HOST.test(host) ? 'http' : 'https');
    return `${proto}://${host}`;
}

export const resourceUrl = (origin) => `${origin}/api/mcp`;
export const resourceMetadataUrl = (origin) => `${origin}/.well-known/oauth-protected-resource`;

/** Header WWW-Authenticate cho phản hồi 401 của /api/mcp (chỉ cho Claude biết đi đăng nhập ở đâu). */
export function wwwAuthenticate(origin, error) {
    const parts = [`Bearer realm="SmartLife MCP"`, `resource_metadata="${resourceMetadataUrl(origin)}"`];
    if (error) parts.push(`error="${error}"`);
    return parts.join(', ');
}

const b64u = (buf) => Buffer.from(buf).toString('base64url');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest();

// Ưu tiên MCP_OAUTH_SECRET riêng. Nếu chưa đặt, dẫn xuất khoá từ một secret server-only đã có
// (băm kèm nhãn riêng nên không lộ secret gốc). Đổi secret gốc chỉ làm Claude phải kết nối lại.
const SECRET_SOURCES = ['MCP_OAUTH_SECRET', 'GEMINI_API_KEYS', 'RESEND_API_KEY'];

function secretKey() {
    const name = SECRET_SOURCES.find((n) => (process.env[n] || '').length >= 32);
    if (!name) {
        throw new ApiError(500, 'server_misconfigured', 'MCP_OAUTH_SECRET chưa được cấu hình (cần chuỗi ngẫu nhiên ≥ 32 ký tự).');
    }
    return sha256(`smartlife-mcp-oauth:${name}:${process.env[name]}`);
}

/** Mã hoá + ký một object. `purpose` gắn vào AAD để mã client_id không dùng được như authorization code và ngược lại. */
export function seal(obj, purpose) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', secretKey(), iv);
    cipher.setAAD(Buffer.from(purpose));
    const ct = Buffer.concat([cipher.update(JSON.stringify(obj), 'utf8'), cipher.final()]);
    return b64u(Buffer.concat([iv, cipher.getAuthTag(), ct]));
}

/** Giải mã; trả null nếu sai / bị sửa / sai mục đích. */
export function unseal(token, purpose) {
    if (typeof token !== 'string' || token.length < 40 || token.length > 4096) return null;
    try {
        const raw = Buffer.from(token, 'base64url');
        const decipher = crypto.createDecipheriv('aes-256-gcm', secretKey(), raw.subarray(0, 12));
        decipher.setAAD(Buffer.from(purpose));
        decipher.setAuthTag(raw.subarray(12, 28));
        const pt = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]);
        return JSON.parse(pt.toString('utf8'));
    } catch (err) {
        if (err instanceof ApiError) throw err;
        return null;
    }
}

const now = () => Math.floor(Date.now() / 1000);

/** redirect_uri hợp lệ: https bất kỳ, http chỉ cho localhost (Claude Code, MCP Inspector), hoặc scheme riêng của app desktop. */
export function isAllowedRedirectUri(uri) {
    if (typeof uri !== 'string' || uri.length > 2000) return false;
    let u;
    try {
        u = new URL(uri);
    } catch {
        return false;
    }
    if (u.hash) return false;
    if (u.protocol === 'https:') return true;
    if (u.protocol === 'http:') return LOOPBACK_HOST.test(u.host);
    return /^[a-z][a-z0-9+.-]*:$/.test(u.protocol) && !['javascript:', 'data:', 'vbscript:', 'file:', 'blob:'].includes(u.protocol);
}

/** Đọc client_id do /api/oauth/register phát ra. */
export function readClient(clientId) {
    const c = unseal(clientId, 'client');
    if (!c || !Array.isArray(c.r) || c.r.length === 0) return null;
    return { name: c.n || 'MCP client', redirectUris: c.r };
}

/** Chọn redirect_uri: phải khớp CHÍNH XÁC một URI đã đăng ký (bỏ trống được nếu chỉ đăng ký 1 URI). */
function resolveRedirect(client, redirectUri) {
    if (!redirectUri) return client.redirectUris.length === 1 ? client.redirectUris[0] : null;
    return client.redirectUris.includes(redirectUri) ? redirectUri : null;
}

const oauthError = (status, error, description) => ({ status, body: { error, error_description: description } });

// ---------------------------------------------------------------------------
// Metadata (RFC 9728 + RFC 8414)
// ---------------------------------------------------------------------------
export function protectedResourceMetadata(origin) {
    return {
        resource: resourceUrl(origin),
        authorization_servers: [origin],
        scopes_supported: SCOPES_SUPPORTED,
        bearer_methods_supported: ['header'],
        resource_name: 'SmartLife',
        resource_documentation: `${origin}/`,
    };
}

export function authorizationServerMetadata(origin) {
    return {
        issuer: origin,
        authorization_endpoint: `${origin}/oauth/authorize`,
        token_endpoint: `${origin}/api/oauth/token`,
        registration_endpoint: `${origin}/api/oauth/register`,
        response_types_supported: ['code'],
        response_modes_supported: ['query'],
        grant_types_supported: ['authorization_code'],
        code_challenge_methods_supported: ['S256'],
        token_endpoint_auth_methods_supported: ['none'],
        scopes_supported: SCOPES_SUPPORTED,
        service_documentation: `${origin}/`,
    };
}

// ---------------------------------------------------------------------------
// POST /api/oauth/register — Dynamic Client Registration (RFC 7591)
// ---------------------------------------------------------------------------
export function registerClient(body) {
    const b = body && typeof body === 'object' ? body : {};
    const uris = b.redirect_uris;
    if (!Array.isArray(uris) || uris.length === 0 || uris.length > 10) {
        return oauthError(400, 'invalid_redirect_uri', 'redirect_uris phải là mảng 1–10 URL.');
    }
    if (!uris.every(isAllowedRedirectUri)) {
        return oauthError(400, 'invalid_redirect_uri', 'redirect_uri phải là https, http://localhost hoặc scheme riêng của ứng dụng.');
    }
    if (b.token_endpoint_auth_method && b.token_endpoint_auth_method !== 'none') {
        return oauthError(400, 'invalid_client_metadata', 'Chỉ hỗ trợ public client (token_endpoint_auth_method = none) với PKCE.');
    }
    const name = String(b.client_name || 'MCP client').replace(/[\u0000-\u001f]/g, '').slice(0, 60) || 'MCP client';
    const issuedAt = now();
    const clientId = seal({ n: name, r: uris, iat: issuedAt }, 'client');
    return {
        status: 201,
        body: {
            client_id: clientId,
            client_id_issued_at: issuedAt,
            client_name: name,
            redirect_uris: uris,
            grant_types: ['authorization_code'],
            response_types: ['code'],
            token_endpoint_auth_method: 'none',
        },
    };
}

// ---------------------------------------------------------------------------
// POST /api/oauth/consent — gọi từ trang /oauth/authorize của SmartLife
//   { action: 'check', client_id, redirect_uri }  → { client_name, redirect_uri }
//   { action: 'issue', client_id, redirect_uri, code_challenge, key } → { code, scope }
// ---------------------------------------------------------------------------
export async function consent(body, { verifyKey = defaultVerifyKey } = {}) {
    const b = body && typeof body === 'object' ? body : {};
    const client = readClient(b.client_id);
    if (!client) return oauthError(400, 'invalid_client', 'Ứng dụng chưa đăng ký hoặc client_id không hợp lệ. Hãy thêm lại connector.');
    const redirectUri = resolveRedirect(client, b.redirect_uri);
    if (!redirectUri) return oauthError(400, 'invalid_request', 'redirect_uri không khớp với địa chỉ ứng dụng đã đăng ký.');

    if (b.action === 'check') {
        return { status: 200, body: { client_name: client.name, redirect_uri: redirectUri } };
    }
    if (b.action !== 'issue') return oauthError(400, 'invalid_request', 'action phải là check hoặc issue.');

    if (typeof b.code_challenge !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(b.code_challenge)) {
        return oauthError(400, 'invalid_request', 'Thiếu code_challenge (PKCE S256).');
    }
    if (!KEY_PATTERN.test(b.key || '')) return oauthError(400, 'invalid_request', 'API key không hợp lệ.');

    // Xác nhận key có thật & còn hiệu lực, đồng thời lấy đúng scope đã cấp từ database.
    let scopes;
    try {
        scopes = await verifyKey(b.key);
    } catch (err) {
        if (err instanceof ApiError && err.status === 401) return oauthError(400, 'invalid_request', 'API key không hợp lệ hoặc đã bị thu hồi.');
        throw err;
    }
    const scope = (scopes || []).join(' ');
    const code = seal({ k: b.key, c: b.client_id, r: redirectUri, ch: b.code_challenge, s: scope, exp: now() + CODE_TTL_SEC }, 'code');
    return { status: 200, body: { code, scope } };
}

async function defaultVerifyKey(key) {
    const data = await callRpc('api_v1_whoami', { p_key: key });
    return data?.key?.scopes || [];
}

// ---------------------------------------------------------------------------
// POST /api/oauth/token — đổi authorization code lấy access token (kiểm tra PKCE)
// ---------------------------------------------------------------------------
export function exchangeToken(body) {
    const b = body && typeof body === 'object' ? body : {};
    if (b.grant_type !== 'authorization_code') {
        return oauthError(400, 'unsupported_grant_type', 'Chỉ hỗ trợ grant_type=authorization_code.');
    }
    const c = unseal(b.code, 'code');
    if (!c) return oauthError(400, 'invalid_grant', 'Mã xác thực không hợp lệ.');
    if (c.exp < now()) return oauthError(400, 'invalid_grant', 'Mã xác thực đã hết hạn, hãy kết nối lại.');
    if (b.client_id !== c.c) return oauthError(400, 'invalid_grant', 'client_id không khớp.');
    if (b.redirect_uri && b.redirect_uri !== c.r) return oauthError(400, 'invalid_grant', 'redirect_uri không khớp.');

    const verifier = typeof b.code_verifier === 'string' ? b.code_verifier : '';
    if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) return oauthError(400, 'invalid_grant', 'Thiếu hoặc sai code_verifier.');
    const expected = Buffer.from(c.ch);
    const actual = Buffer.from(b64u(sha256(verifier)));
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
        return oauthError(400, 'invalid_grant', 'PKCE không khớp.');
    }
    return {
        status: 200,
        body: { access_token: c.k, token_type: 'Bearer', expires_in: KEY_TTL_SEC, scope: c.s },
    };
}

// ---------------------------------------------------------------------------
// Router: api/mcp.js gọi hàm này khi URL có ?oauth=... (vercel.json rewrite tới)
// ---------------------------------------------------------------------------
export async function handleOAuth(req, res, route) {
    const origin = publicOrigin(req);
    const send = ({ status, body }) => res.status(status).json(body);
    const parseBody = () => {
        const raw = req.body;
        if (typeof raw === 'string') {
            try {
                return JSON.parse(raw);
            } catch {
                return Object.fromEntries(new URLSearchParams(raw));
            }
        }
        return raw || {};
    };

    try {
        if (route === 'prm' || route === 'as') {
            if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end();
            res.setHeader('Cache-Control', 'public, max-age=300');
            return res.status(200).json(route === 'prm' ? protectedResourceMetadata(origin) : authorizationServerMetadata(origin));
        }
        if (req.method !== 'POST') {
            res.setHeader('Allow', 'POST');
            return send(oauthError(405, 'invalid_request', 'Dùng POST.'));
        }
        if (route === 'register') return send(registerClient(parseBody()));
        if (route === 'token') return send(exchangeToken(parseBody()));
        if (route === 'consent') return send(await consent(parseBody()));
        return send(oauthError(404, 'not_found', 'Không có endpoint này.'));
    } catch (err) {
        if (err instanceof ApiError) return send(oauthError(err.status, err.code, err.message));
        console.error('[api/mcp oauth]', err);
        return send(oauthError(500, 'server_error', 'Lỗi máy chủ, vui lòng thử lại.'));
    }
}
