// Existing files are served directly by Cloudflare. This code runs only for addresses with no file.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/sitemap.xml') return Response.redirect(`${url.origin}/platforma/sitemap.xml`, 308);
    if (!url.pathname.startsWith('/platforma/')) return Response.redirect(`${url.origin}/platforma/`, 308);
    // A missing file (picture, script) is a plain 404. A missing page shows the application, with status 404.
    if (/\.[a-z0-9]+$/i.test(url.pathname)) return new Response('Not found', { status: 404 });
    const page = await env.ASSETS.fetch(new Request(`${url.origin}/platforma/`));
    return new Response(page.body, { status: 404, headers: page.headers });
  },
};
