import { readFile } from "node:fs/promises";
import { Script } from "node:vm";
new Script(await readFile(new URL("./app.js", import.meta.url), "utf8"), {
  filename: "app.js",
});
console.log("Classic browser script parses successfully.");
