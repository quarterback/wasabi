import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const workerPath = resolve(projectRoot, "dist/server/index.js");

const [source] = await Promise.all([
  readFile(workerPath, "utf8"),
]);

// A data URL forces ESM parsing even though the generated output has no package.json.
const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const workerModule = await import(moduleUrl);
assert.equal(
  typeof workerModule.default?.fetch,
  "function",
  `${pathToFileURL(workerPath)} must export default.fetch`,
);

console.log("Artifact is valid ESM and exports default.fetch");
const original = (await import('../worker/index.js')).default
for(const path of ['/', '/lab','/run?shows=1','/lab/run?seed=176&join=2']){
 const request=new Request('https://test'+path)
 const bundled=await workerModule.default.fetch(request)
 const expected=await original.fetch(request)
 assert.equal(bundled.status,200)
 assert.equal(await bundled.text(),await expected.text())
}
console.log('Built routes match the source')
