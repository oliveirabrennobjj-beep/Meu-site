import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Página pública da prévia (previa/index.html no GitHub Pages): mesma montagem do painel,
// outra entrada. React vem do cdnjs, como no painel.
export default defineConfig({
  plugins: [tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  esbuild: { jsx: "transform", jsxInject: `import * as React from "react"` },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: "dist-previa",
    cssCodeSplit: false,
    lib: {
      entry: path.resolve(__dirname, "src/previa-publica.tsx"),
      formats: ["iife"],
      name: "PreviaPublica",
      fileName: () => "previa.js",
      cssFileName: "previa",
    },
    rollupOptions: {
      external: ["react", "react-dom", "react-dom/client"],
      output: {
        globals: { react: "React", "react-dom": "ReactDOM", "react-dom/client": "ReactDOM" },
      },
    },
  },
});
