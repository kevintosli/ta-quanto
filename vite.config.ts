import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import pkg from "./package.json" with { type: "json" };

// GitHub Pages serves the app at /ta-quanto/; Vercel (which sets VERCEL=1
// during its builds) serves it at the root of its own domain.
export default defineConfig({
  base: process.env.VERCEL ? "/" : "/ta-quanto/",
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  test: {
    environment: "node",
    // The web app's tests only: ios/firebase has its own (on the Firestore emulator)
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
