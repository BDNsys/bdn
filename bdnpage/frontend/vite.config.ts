import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development Vite proxies the Django API, media and static files.
// In production the build lands in Django's static folder and is served by
// the `spa` view together with the API.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Django serves the production build under /static/react/; in dev the app
  // must live at the root so React Router paths work normally.
  base: command === "build" ? "/static/react/" : "/",
  build: {
    outDir: "../static/react",
    emptyOutDir: true,
    assetsDir: "assets",
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": "http://127.0.0.1:8010",
      "/media": "http://127.0.0.1:8010",
      "/static": "http://127.0.0.1:8010",
    },
  },
}));
