// node scripts/review.cjs stills <out-dir> <frames>  |  video <out-dir> [scale]  |  cover <out-dir>
// BVT_CHROME may name a local headless browser.
const fs = require("node:fs"), path = require("node:path");
require("./loopback-only.cjs");
const { bundle } = require("@remotion/bundler");
const { openBrowser, selectComposition, renderStill, renderMedia } = require("@remotion/renderer");
(async () => {
  const [mode, dir, arg] = process.argv.slice(2);
  const target = path.resolve(dir);
  fs.mkdirSync(target, { recursive: true });
  const browserExecutable = process.env.BVT_CHROME || null;
  const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx"), outDir: path.join(target, "bundle"), enableCaching: false });
  const browser = await openBrowser("chrome", { browserExecutable });
  try {
    const composition = await selectComposition({ serveUrl, id: "Episode07", puppeteerInstance: browser, browserExecutable });
    const common = { serveUrl, composition, puppeteerInstance: browser, browserExecutable };
    if (mode === "cover") {
      const cover = await selectComposition({ serveUrl, id: "Episode07Cover", puppeteerInstance: browser, browserExecutable });
      await renderStill({ ...common, composition: cover, frame: 0, output: path.join(target, "cover.png"), overwrite: true });
    } else if (mode === "stills") {
      for (const frame of arg.split(",").map(Number))
        await renderStill({ ...common, frame, scale: 0.34, output: path.join(target, `f${String(frame).padStart(4, "0")}.png`), overwrite: true });
    } else {
      let last = -1;
      await renderMedia({ ...common, outputLocation: path.join(target, "video-unmastered.mp4"), scale: Number(arg || 0.5), codec: "h264", audioCodec: "aac", audioBitrate: "192k", sampleRate: 48000, pixelFormat: "yuv420p", crf: 20, x264Preset: "veryfast", concurrency: 6, imageFormat: "jpeg", jpegQuality: 90, overwrite: false, onProgress: (p) => { const v = Math.floor(p.progress * 10); if (v !== last) { last = v; console.log(v * 10 + "%"); } } });
    }
  } finally {
    await browser.close({ silent: true }).catch(() => {});
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
