import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { SIDEKICK_API_ORIGIN } = loadEnv(mode, process.cwd(), "SIDEKICK_");

  return {
    plugins: [react()],
    server: {
      proxy: SIDEKICK_API_ORIGIN
        ? {
            "/auth": { target: SIDEKICK_API_ORIGIN, changeOrigin: true },
            "/tasks": { target: SIDEKICK_API_ORIGIN, changeOrigin: true },
          }
        : undefined,
    },
  };
});
