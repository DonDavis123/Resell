import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: "injectManifest", // our own service worker, needed for sharing later
      srcDir: "src",
      filename: "sw.ts",
      manifest: {
        name: "ReSell - Local Classifieds",
        short_name: "ReSell",
        description: "Buy and sell used items near you",
        theme_color: "#0f766e",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
        shortcuts: [
          {
            name: "Sell Item",
            url: "/new",
            icons: [
              { src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
            ],
          },
          {
            name: "Browse Products",
            url: "/browse",
            icons: [
              { src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
            ],
          },
        ],
        share_target: {
          action: "/share-target",
          method: "POST",
          enctype: "multipart/form-data",
          params: { files: [{ name: "photos", accept: ["image/*"] }] },
        },
        screenshots: [
          {
            src: "/screenshots/mobile.png",
            sizes: "780x1688",
            type: "image/png",
            label: "ReSell on phone",
          },
          {
            src: "/screenshots/wide.png",
            sizes: "1280x720",
            type: "image/png",
            form_factor: "wide",
            label: "ReSell on desktop",
          },
        ],
      },
    }),
  ],
});
