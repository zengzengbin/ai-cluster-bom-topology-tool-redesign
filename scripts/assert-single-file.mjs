import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const distDirectory = resolve("dist");
const files = await readdir(distDirectory, { withFileTypes: true });
const outputFiles = files.filter((entry) => entry.isFile()).map((entry) => entry.name);

if (outputFiles.length !== 1 || !outputFiles[0].endsWith(".html")) {
  throw new Error(`dist 必须只包含一个 HTML 文件，当前为：${outputFiles.join(", ") || "空目录"}`);
}

const html = await readFile(resolve(distDirectory, outputFiles[0]), "utf8");
const externalReferences = [
  /<(?:script|link|img|source|iframe|video|audio)\b[^>]*\b(?:src|href)\s*=\s*["'](?:https?:)?\/\//i,
  /<script[^>]+\bsrc=/i,
  /<link[^>]+\bhref=/i,
  /import\s*\(/i
];

for (const pattern of externalReferences) {
  if (pattern.test(html)) {
    throw new Error(`单文件产物包含外部引用：${pattern}`);
  }
}

if (!/<script/i.test(html)) {
  throw new Error("单文件产物缺少内联脚本。");
}

console.log(`单文件校验通过：${outputFiles[0]}`);
