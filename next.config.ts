import type { NextConfig } from "next";

// Páginas internas (tienda, POS, admin, planes) ocultas por ahora: quien
// escriba la dirección va a la home. Redirección temporal (307) para poder
// reactivarlas quitando la ruta de esta lista.
const HIDDEN_ROUTES = ["/shop", "/pos", "/admin", "/plans", "/account"];

const nextConfig: NextConfig = {
  async redirects() {
    return HIDDEN_ROUTES.flatMap((route) => [
      { source: route, destination: "/", permanent: false },
      { source: `${route}/:path*`, destination: "/", permanent: false },
    ]);
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
    ],
  },
};

export default nextConfig;
