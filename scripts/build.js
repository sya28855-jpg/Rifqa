import { build, context } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";

const serve = process.argv.includes("--serve");
const options = {
  entryPoints: [
    "src/app.js",
    "src/startup.js",
    "styles/base.css",
    "styles/responsive.css",
    "styles/interaction.css",
  ],
  bundle: true,
  minify: !serve,
  format: "esm",
  outdir: "dist",
  external: ["../assets/*"],
  charset: "utf8",
  target: "es2022",
};
await rm("dist", { recursive: true, force: true });
await mkdir("dist");
for (const file of ["index.html", "assets", "LICENSES.txt"])
  await cp(file, "dist/" + file, { recursive: true });
if (serve) {
  const ctx = await context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: "dist", port: 3000 });
  console.log("http://localhost:" + port);
} else await build(options);
