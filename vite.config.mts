import { relative, resolve } from "path";
import type { UserConfig } from "vite";

console.log("Targetting", process.env.NODE_ENV);

function abs(path: string) {
  return resolve(import.meta.dirname, path);
}

const root = abs("./src/");

export default {
  root,
  publicDir: abs("./src/public/"),

  input: {
    main: "./index.html",
  },

  build: {
    assetsInlineLimit: 0,

    emptyOutDir: true,
    outDir: relative(root, abs("./dist-app/")),

    rolldownOptions: {
      output: {
        strict: true,
        cleanDir: true,
        chunkFileNames: "[hash:6].js",
        entryFileNames: "[hash:6].js",

        assetFileNames(assets): string {
          if (assets.originalFileNames.length > 0) {
            if (assets.originalFileNames[0].endsWith(".woff2")) {
              return "fonts/[hash:6][extname]";
            }
          }

          return "[hash:6][extname]";
        },
      },
    },
  },

  appType: "spa",

  server: {
    port: 2604,
  },
} satisfies UserConfig;
