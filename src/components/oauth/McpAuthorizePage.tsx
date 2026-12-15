// Trang /oauth/authorize — bước "Cho phép" khi Claude (hoặc app MCP khác) kết nối SmartLife qua OAuth.
// Server: api/_lib/mcpOAuth.js. Khi người dùng đồng ý, trang tạo một API key bằng hàm SQL create_api_key
// (đúng user đang đăng nhập, đúng các quyền được tick), gửi cho /api/oauth/consent để đổi thành mã tạm,
// rồi chuyển về ứng dụng kèm ?code=...&state=...
import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, ShieldCheck, AlertTriangle, Check } from 'lucide-react';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../contexts/AuthContext';
import type { Lang } from '../../i18n/i18n';

export const MCP_AUTHORIZE_PATH = '/oauth/authorize';
const RETURN_KEY = 'smartlife_mcp_oauth_return';
const RETURN_TTL_MS = 15 * 60 * 1000;

export const isMcpAuthorizeRoute = () =>
    typeof window !== 'undefined' && window.location.pathname === MCP_AUTHORIZE_PATH;

/** Ghi nhớ trang đồng ý trước khi đăng nhập (đăng nhập Google sẽ quay về trang chủ, làm mất URL này). */
export function rememberMcpAuthorizeUrl() {
    try {
        sessionStorage.setItem(RETURN_KEY, JSON.stringify({ url: window.location.href, at: Date.now() }));
    } catch { /* ignore */ }
}

/** URL trang đồng ý đang chờ (nếu có), chỉ nhận đúng trang /oauth/authorize của chính site này. */
export function pendingMcpAuthorizeUrl(): string | null {
    try {
        const raw = sessionStorage.getItem(RETURN_KEY);
        if (!raw) return null;
        const { url, at } = JSON.parse(raw);
        const u = new URL(url);
        if (Date.now() - at > RETURN_TTL_MS || u.origin !== window.location.origin || u.pathname !== MCP_AUTHORIZE_PATH) {
            sessionStorage.removeItem(RETURN_KEY);
            return null;
        }
        return u.href;
    } catch {
        return null;
    }
}

export const clearPendingMcpAuthorizeUrl = () => {
    try { sessionStorage.removeItem(RETURN_KEY); } catch { /* ignore */ }
};

type Phase = 'checking' | 'ready' | 'working' | 'redirecting' | 'error';

async function postConsent(body: Record<string, unknown>) {
    const res = await fetch('/api/oauth/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error_description || data.error || `HTTP ${res.status}`);
    return data;
}

const McpAuthorizePage: React.FC<{ lang: Lang }> = ({ lang }) => {
    const { user, signOut } = useAuth();
    const L = (vi: string, en: string) => (lang === 'vi' ? vi : en);

    const params = useMemo(() => new URLSearchParams(window.location.search), []);
    const clientId = params.get('client_id') || '';
    const state = params.get('state');

    const [phase, setPhase] = useState<Phase>('checking');
    const [error, setError] = useState('');
    const [clientName, setClientName] = useState('');
    const [redirectUri, setRedirectUri] = useState('');
    const [allowWrite, setAllowWrite] = useState(false);
    const [allowNotes, setAllowNotes] = useState(false);

    const goBack = (target: string, extra: Record<string, string>) => {
        const u = new URL(target);
        Object.entries(extra).forEach(([k, v]) => u.searchParams.set(k, v));
        if (state) u.searchParams.set('state', state);
        setPhase('redirecting');
        window.location.replace(u.href);
    };

    useEffect(() => {
        clearPendingMcpAuthorizeUrl();
        if (!clientId) {
            setError(L('Thiếu client_id. Hãy thêm lại connector trong Claude.', 'Missing client_id. Please add the connector again in Claude.'));
            setPhase('error');
            return;
        }
        postConsent({ action: 'check', client_id: clientId, redirect_uri: params.get('redirect_uri') || undefined })
            .then((d) => {
                setClientName(d.client_name);
                setRedirectUri(d.redirect_uri);
                // Chỉ khi redirect_uri đã được xác minh mới trả lỗi về ứng dụng (tránh chuyển hướng tới địa chỉ lạ)
                if (params.get('response_type') !== 'code') {
                    goBack(d.redirect_uri, { error: 'unsupported_response_type' });
                } else if (!params.get('code_challenge') || params.get('code_challenge_method') !== 'S256') {
                    goBack(d.redirect_uri, { error: 'invalid_request', error_description: 'PKCE S256 is required' });
                } else {
                    setPhase('ready');
                }
            })
            .catch((e) => {
                setError(e.message);
                setPhase('error');
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const approve = async () => {
        setPhase('working');
        setError('');
        try {
            const scopes = ['read:all'];
            if (allowNotes) scopes.push('sticky:read');
            if (allowWrite) scopes.push('tasks:write', 'finance:write', 'insights:write');
            if (allowWrite && allowNotes) scopes.push('sticky:write');

            const { data, error: rpcError } = await supabase.rpc('create_api_key', {
                p_name: `${clientName} (OAuth)`.slice(0, 80),
                p_scopes: scopes,
                p_expires_in_days: 90,
            });
            if (rpcError) {
                throw new Error(rpcError.code === 'PT409'
                    ? L('Bạn đã có 10 API key đang hoạt động. Vào Cài đặt → API Keys thu hồi bớt key cũ rồi thử lại.',
                        'You already have 10 active API keys. Revoke an old one in Settings → API Keys and try again.')
                    : rpcError.message);
            }
            const key = (data as { key?: string })?.key;
            if (!key) throw new Error(L('Không tạo được key.', 'Could not create a key.'));

            const { code } = await postConsent({
                action: 'issue',
                client_id: clientId,
                redirect_uri: redirectUri,
                code_challenge: params.get('code_challenge'),
                key,
            });
            goBack(redirectUri, { code });
        } catch (e: any) {
            setError(e?.message || String(e));
            setPhase('ready');
        }
    };

    const deny = () => goBack(redirectUri, { error: 'access_denied' });

    let redirectHost = '';
    try { redirectHost = redirectUri ? new URL(redirectUri).host || redirectUri : ''; } catch { /* ignore */ }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-slate-100 p-7">
                <div className="flex items-center gap-3 mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">SmartLife</p>
                        <h1 className="text-lg font-bold text-slate-900">{L('Cho phép kết nối', 'Authorize connection')}</h1>
                    </div>
                </div>

                {phase === 'checking' || phase === 'redirecting' ? (
                    <div className="flex items-center gap-2 text-slate-500 py-8 justify-center">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        {phase === 'checking' ? L('Đang kiểm tra…', 'Checking…') : L('Đang quay lại ứng dụng…', 'Returning to the app…')}
                    </div>
                ) : phase === 'error' ? (
                    <div className="flex gap-2 text-red-700 bg-red-50 rounded-2xl p-4 text-sm">
                        <AlertTriangle className="w-5 h-5 shrink-0" />
                        <span>{error}</span>
                    </div>
                ) : (
                    <>
                        <p className="text-slate-700 text-sm leading-relaxed">
                            <strong className="text-slate-900">{clientName}</strong>{' '}
                            {L('muốn truy cập dữ liệu SmartLife của tài khoản', 'wants to access the SmartLife data of')}{' '}
                            <strong className="text-slate-900">{user?.email}</strong>.
                        </p>

                        <ul className="mt-4 space-y-2 text-sm">
                            <li className="flex gap-2 text-slate-700">
                                <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                                {L('Đọc việc cần làm, lịch, mục tiêu, tài chính, thói quen', 'Read tasks, calendar, goals, finance, habits')}
                            </li>
                        </ul>

                        <div className="mt-4 space-y-2">
                            <label className="flex gap-3 items-start p-3 rounded-2xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                                <input type="checkbox" className="mt-1" checked={allowNotes} onChange={(e) => setAllowNotes(e.target.checked)} />
                                <span className="text-sm text-slate-700">
                                    {L('Đọc cả ghi chú dán (Sticky Notes)', 'Also read Sticky Notes')}
                                    <span className="block text-xs text-slate-400">{L('Ghi chú thường chứa nội dung riêng tư.', 'Notes often contain private content.')}</span>
                                </span>
                            </label>
                            <label className="flex gap-3 items-start p-3 rounded-2xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                                <input type="checkbox" className="mt-1" checked={allowWrite} onChange={(e) => setAllowWrite(e.target.checked)} />
                                <span className="text-sm text-slate-700">
                                    {L('Cho phép thêm và sửa dữ liệu', 'Allow creating and editing data')}
                                    <span className="block text-xs text-slate-400">
                                        {L('Tạo/sửa việc, ghi giao dịch, lưu nhận định', 'Create/edit tasks, add transactions, save insights')}
                                        {allowNotes ? L(', ghi chú', ', notes') : ''}.
                                    </span>
                                </span>
                            </label>
                        </div>

                        {error && (
                            <div className="mt-4 flex gap-2 text-red-700 bg-red-50 rounded-2xl p-3 text-sm">
                                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}

                        <p className="mt-4 text-xs text-slate-400 leading-relaxed">
                            {L('Sau khi đồng ý, bạn sẽ quay về', 'After approving you will return to')} <span className="font-mono">{redirectHost}</span>.{' '}
                            {L('Quyền này dùng 90 ngày; thu hồi bất cứ lúc nào ở Cài đặt → API Keys.', 'Access lasts 90 days; revoke anytime in Settings → API Keys.')}
                        </p>

                        <div className="mt-5 flex gap-3">
                            <button
                                onClick={deny}
                                disabled={phase === 'working'}
                                className="flex-1 py-3 rounded-2xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-50"
                            >
                                {L('Từ chối', 'Deny')}
                            </button>
                            <button
                                onClick={approve}
                                disabled={phase === 'working'}
                                className="flex-1 py-3 rounded-2xl bg-sky-600 text-white font-semibold hover:bg-sky-700 disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                {phase === 'working' && <Loader2 className="w-4 h-4 animate-spin" />}
                                {L('Cho phép', 'Allow')}
                            </button>
                        </div>

                        <button
                            onClick={() => { rememberMcpAuthorizeUrl(); signOut(); }}
                            className="mt-4 w-full text-xs text-slate-400 hover:text-slate-600"
                        >
                            {L('Không phải bạn? Đăng nhập tài khoản khác', 'Not you? Sign in with another account')}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default McpAuthorizePage;
