import type { AuthSession, HttpRequest, HttpResponse, User } from '../types';
import { json, redirect } from '../http';
import {
  clearSessionCookie,
  createSession,
  newAnonId,
  readSession,
  sessionCookie,
  signJWT,
  yandexUserId,
} from '../auth';
import { loadConfig } from '../config';

function origin(req: HttpRequest): string | undefined {
  const o = req.headers.origin ?? req.headers.Origin;
  return typeof o === 'string' ? o : undefined;
}

export async function handleAuthMe(req: HttpRequest): Promise<HttpResponse> {
  const cfg = loadConfig();
  const existing = readSession(req, cfg.session.secret);
  if (existing) {
    return json(200, { user: sessionToUser(existing) }, undefined, { origin: origin(req) });
  }
  // Issue an anonymous session so the demo works without signup.
  const session = createSession(newAnonId(), 'anon');
  const token = signJWT(session as unknown as Record<string, unknown>, cfg.session.secret);
  return json(
    200,
    { user: sessionToUser(session) },
    undefined,
    { origin: origin(req), setCookie: sessionCookie(token) },
  );
}

export async function handleAuthLogout(req: HttpRequest): Promise<HttpResponse> {
  return json(200, { ok: true }, undefined, {
    origin: origin(req),
    setCookie: clearSessionCookie(),
  });
}

export async function handleYandexStart(req: HttpRequest): Promise<HttpResponse> {
  const cfg = loadConfig();
  const { clientId } = cfg.oauth.yandex;
  if (!clientId) {
    return json(503, { error: 'yandex_oauth_not_configured' }, undefined, { origin: origin(req) });
  }
  const redirectUri = cfg.oauth.yandex.redirectUri
    ?? `${deriveSelfUrl(req)}/auth/yandex/callback`;
  const qs = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'login:info login:email login:avatar',
    force_confirm: 'yes',
  });
  return redirect(`https://oauth.yandex.ru/authorize?${qs.toString()}`, origin(req));
}

export async function handleYandexCallback(req: HttpRequest): Promise<HttpResponse> {
  const cfg = loadConfig();
  const { clientId, clientSecret } = cfg.oauth.yandex;
  if (!clientId || !clientSecret) {
    return json(503, { error: 'yandex_oauth_not_configured' }, undefined, { origin: origin(req) });
  }

  const code = typeof req.query.code === 'string' ? req.query.code : undefined;
  const errParam = typeof req.query.error === 'string' ? req.query.error : undefined;
  if (errParam) {
    return redirect(`${cfg.appUrl}/?auth_error=${encodeURIComponent(errParam)}`, origin(req));
  }
  if (!code) {
    return json(400, { error: 'missing_code' }, undefined, { origin: origin(req) });
  }

  const tokenRes = await fetch('https://oauth.yandex.ru/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: clientId,
      client_secret: clientSecret,
    }).toString(),
  });
  if (!tokenRes.ok) {
    const text = await tokenRes.text();
    return json(502, { error: 'token_exchange_failed', detail: text.slice(0, 400) }, undefined, {
      origin: origin(req),
    });
  }
  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  const accessToken = tokenJson.access_token;
  if (!accessToken) {
    return json(502, { error: 'no_access_token' }, undefined, { origin: origin(req) });
  }

  const infoRes = await fetch('https://login.yandex.ru/info?format=json', {
    headers: { Authorization: `OAuth ${accessToken}` },
  });
  if (!infoRes.ok) {
    const text = await infoRes.text();
    return json(502, { error: 'userinfo_failed', detail: text.slice(0, 400) }, undefined, {
      origin: origin(req),
    });
  }
  const info = (await infoRes.json()) as {
    id?: string;
    display_name?: string;
    real_name?: string;
    default_email?: string;
    default_avatar_id?: string;
    is_avatar_empty?: boolean;
  };
  if (!info.id) {
    return json(502, { error: 'no_user_id' }, undefined, { origin: origin(req) });
  }

  const avatar = !info.is_avatar_empty && info.default_avatar_id
    ? `https://avatars.yandex.net/get-yapic/${info.default_avatar_id}/islands-200`
    : undefined;

  const session = createSession(yandexUserId(info.id), 'yandex', {
    email: info.default_email,
    name: info.display_name ?? info.real_name,
    avatar,
  });
  const token = signJWT(session as unknown as Record<string, unknown>, cfg.session.secret);
  return redirect(`${cfg.appUrl}/?auth=ok`, origin(req), sessionCookie(token));
}

function sessionToUser(s: AuthSession): User {
  return {
    id: s.sub,
    provider: s.provider,
    email: s.email,
    name: s.name,
    avatarUrl: s.avatar,
    createdAt: new Date(s.iat * 1000).toISOString(),
  };
}

function deriveSelfUrl(req: HttpRequest): string {
  const host = (req.headers.host ?? req.headers.Host) as string | undefined;
  const proto = ((req.headers['x-forwarded-proto'] ?? req.headers['X-Forwarded-Proto']) as
    | string
    | undefined) ?? 'https';
  if (host) return `${proto}://${host}`;
  return 'https://d5dr5ikpap0jkhpru2c8.6brbn2wz.apigw.yandexcloud.net';
}
