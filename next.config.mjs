/** @type {import('next').NextConfig} */

// The storefront pages are plain HTML in public/ and are the live site.
// The Next app around them is the rebuild, page by page, and is not serving
// anything customer-facing yet.
//
// These rewrites keep the URLs the storefront already uses — /apparel, /ecu,
// /mods, /approve, /desk and / — so links already in the wild keep working
// through the cutover. They are `beforeFiles` because / has to reach
// public/index.html rather than app/page.tsx; an ordinary rewrite loses to the
// filesystem and the placeholder would win.
//
// To cut a page over: build it in the app router, delete its line here, and
// delete its file from public/. One page at a time, and nothing else moves.
const STATIC_PAGES = ["apparel", "ecu", "mods", "approve", "desk", "sprockets", "studio"];

const nextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return {
      beforeFiles: [
        // The redesigned Next.js garage homepage now owns /.
        // Static builder routes remain in place during the gradual migration.
        ...STATIC_PAGES.map((p) => ({
          source: `/${p}`,
          destination: `/${p}.html`,
        })),
      ],
    };
  },
  async redirects() {
    // The photo preview page was replaced by the studio's turntable.
    return ["/preview-2d", "/preview-2d.html"].map((source) => ({
      source,
      destination: "/studio",
      permanent: false,
    }));
  },
  async headers() {
    // The operator page is unlinked and carries its own noindex meta tag. This
    // covers both the extensionless route and the file itself.
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/desk", headers: noindex },
      { source: "/desk.html", headers: noindex },
      // The turntable pictures are up to 24 MB for a full turn. Give any
      // replacement set a new folder name, because browsers keep these.
      {
        source: "/bike/workshop/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
    ];
  },
};

export default nextConfig;
