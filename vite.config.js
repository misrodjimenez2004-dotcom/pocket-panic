import { readFileSync, writeFileSync, readdirSync } from "node:fs";
export default {
  base: "/",
  build: { target: "es2020" },
  plugins: [
    {
      name: "precache",
      apply: "build",
      writeBundle() {
        const file = "dist/sw.js";
        writeFileSync(
          file,
          readFileSync(file, "utf8")
            .replace("BUILD_ID", Date.now().toString())
            .replace(
              "ASSET_LIST",
              JSON.stringify(
                readdirSync("dist/assets").map((x) => "/assets/" + x),
              ),
            ),
        );
      },
    },
  ],
};
