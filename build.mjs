import { readdir, readFile, writeFile, copyFile } from "node:fs/promises";

const source = new URL("./src/", import.meta.url);
const names = (await readdir(source))
  .filter((name) => name.endsWith(".js"))
  .sort();
const parts = await Promise.all(
  names.map((name) => readFile(new URL(name, source), "utf8")),
);
// Preserve the original shared scope and execution order.
await writeFile(new URL("./app.js", import.meta.url), parts.join("\n"));
await copyFile(
  new URL("styles.css", source),
  new URL("./styles.css", import.meta.url),
);
console.log("Built " + names.length + " source modules.");
