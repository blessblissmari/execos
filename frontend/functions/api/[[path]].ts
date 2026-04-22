/**
 * Cloudflare Pages function that proxies /api/* on the frontend origin
 * to the Yandex API Gateway. Keeps the browser on a single origin so
 * cookies + credentials work without cross-site CORS headaches.
 */
const UPSTREAM = 'https://d5dr5ikpap0jkhpru2c8.6brbn2wz.apigw.yandexcloud.net';

interface PagesContext {
  request: Request;
  params: { path?: string | string[] };
}

export const onRequest = async (ctx: PagesContext): Promise<Response> => {
  const incoming = ctx.request;
  const url = new URL(incoming.url);
  const raw = ctx.params.path;
  const pathParts = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const upstreamUrl = `${UPSTREAM}/${pathParts.join('/')}${url.search}`;

  const headers = new Headers(incoming.headers);
  headers.delete('host');
  headers.delete('origin');
  headers.delete('referer');
  headers.delete('cf-connecting-ip');
  headers.delete('cf-ipcountry');
  headers.delete('cf-ray');
  headers.delete('cf-visitor');

  const upstreamReq = new Request(upstreamUrl, {
    method: incoming.method,
    headers,
    body:
      incoming.method === 'GET' || incoming.method === 'HEAD'
        ? undefined
        : await incoming.arrayBuffer(),
    redirect: 'manual',
  });

  const upstreamRes = await fetch(upstreamReq);
  const outHeaders = new Headers(upstreamRes.headers);
  outHeaders.delete('access-control-allow-origin');
  outHeaders.delete('access-control-allow-credentials');
  outHeaders.delete('access-control-allow-methods');
  outHeaders.delete('access-control-allow-headers');
  outHeaders.delete('access-control-max-age');
  outHeaders.delete('access-control-expose-headers');
  outHeaders.delete('vary');

  return new Response(upstreamRes.body, {
    status: upstreamRes.status,
    statusText: upstreamRes.statusText,
    headers: outHeaders,
  });
};
