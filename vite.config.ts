import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  // PUBLIC_ variables (such as PUBLIC_FEEDBACK_ENDPOINT) are public config, like VITE_ ones.
  envPrefix: ["VITE_", "PUBLIC_"],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        // Standalone Swiss AI Dialogue feedback form, served at /feedback/swiss-ai-dialogue-01/
        feedbackSad01: path.resolve(__dirname, "feedback/swiss-ai-dialogue-01/index.html"),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
