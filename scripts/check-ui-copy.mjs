import { globSync, readFileSync } from "node:fs";
import { parse } from "@babel/parser";

const files = process.argv.slice(2);
const sourceFiles = files.length ? files : globSync([
  "app/**/*.{ts,tsx}",
  "components/**/*.{ts,tsx}",
  "lib/**/*.{ts,tsx}",
]);

function checkNode(node, file) {
  if (!node || typeof node !== "object") return;

  const text = {
    JSXText: node.value,
    StringLiteral: node.value,
    TemplateElement: node.value?.cooked,
  }[node.type];

  if (typeof text === "string" && text.includes("\u2014")) {
    console.error(`${file}:${node.loc.start.line}: texto contém travessão`);
    process.exitCode = 1;
  }

  for (const value of Object.values(node)) {
    if (Array.isArray(value)) {
      value.forEach((child) => checkNode(child, file));
    } else if (value?.type) {
      checkNode(value, file);
    }
  }
}

for (const file of sourceFiles) {
  const ast = parse(readFileSync(file, "utf8"), {
    sourceType: "module",
    plugins: file.endsWith(".tsx") ? ["typescript", "jsx"] : ["typescript"],
  });
  checkNode(ast.program, file);
}
