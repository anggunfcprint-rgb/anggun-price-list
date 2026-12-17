const APPS_SCRIPT_URL = "
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby6RqPdfyWE2BPsx-zL-cYQIMEJd85BhHzozFT7syYwQqA56b7epJr-Hgm6Kp2VOErh/exec";
";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/gallery" || url.pathname === "/api/image") {
      if (!APPS_SCRIPT_URL.startsWith("https://script.google.com/macros/s/")) {
        return Response.json({ok:false,error:"URL Apps Script belum diisi pada src/index.js."},{status:500});
      }

      const upstream = new URL(APPS_SCRIPT_URL);
      if (url.pathname === "/api/gallery") {
        upstream.searchParams.set("api", "gallery");
      } else {
        const key = url.searchParams.get("key") || "";
        if (!key || key.length > 160) {
          return Response.json({ok:false,error:"Parameter kelompok tidak valid."},{status:400});
        }
        upstream.searchParams.set("api", "image");
        upstream.searchParams.set("key", key);
      }

      try {
        const response = await fetch(upstream.toString(), {
          redirect: "follow",
          headers: { "Accept": "application/json" }
        });
        const body = await response.text();
        return new Response(body, {
          status: response.ok ? 200 : 502,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": url.pathname === "/api/gallery"
              ? "public, max-age=30, s-maxage=30"
              : "private, no-store"
          }
        });
      } catch (error) {
        return Response.json({
          ok:false,
          error:"Gagal menghubungi Apps Script: " + (error?.message || String(error))
        }, {status:502});
      }
    }

    return env.ASSETS.fetch(request);
  }
};
