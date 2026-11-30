import { globSync, readFileSync } from "node:fs";

/*
 * Sinaliza raios fora dos tokens do design system.
 * - Classes Tailwind: só nomes do tema (rounded, rounded-lg...) ou valores
 *   arbitrários que referenciem uma variável --radius.
 * - CSS e estilos inline: border-radius precisa usar var(--radius...) ou 0.
 */

const files = process.argv.slice(2);
const sourceFiles = files.length
  ? files
  : globSync(["app/**/*.{ts,tsx,css}", "components/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}"]);

const NAMED = new Set(["none", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "full"]);
const usesToken = (value) => /var\(--radius/.test(value) || /^\(--radius/.test(value);

const classPattern = /\brounded(?:-(?:[trblse]{1,2}|ss|se|es|ee))?(?:-([\w[\]().,%-]+))?(?=[\s"'`:!]|$)/g;
const cssPattern = /border(?:-[a-z]+)*-radius\s*:\s*([^;}]+)/gi;
const inlinePattern = /borderRadius\s*:\s*([^,}\n]+)/g;

let failures = 0;
function fail(file, line, message) {
  console.error(`${file}:${line}: ${message}`);
  failures += 1;
}

for (const file of sourceFiles) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((text, index) => {
    const line = index + 1;
    if (file.endsWith(".css")) {
      for (const [, value] of text.matchAll(cssPattern)) {
        const clean = value.trim();
        if (clean !== "0" && !usesToken(clean)) fail(file, line, `raio fora dos tokens: ${clean}`);
      }
      return;
    }
    for (const match of text.matchAll(classPattern)) {
      const value = match[1];
      if (!value) continue;
      if (value.startsWith("[") || value.startsWith("(")) {
        if (!usesToken(value)) fail(file, line, `raio arbitrário fora dos tokens: ${match[0]}`);
      } else if (!NAMED.has(value)) {
        fail(file, line, `raio desconhecido: ${match[0]}`);
      }
    }
    for (const [, value] of text.matchAll(inlinePattern)) {
      if (!usesToken(value)) fail(file, line, `borderRadius inline fora dos tokens: ${value.trim()}`);
    }
  });
}

if (failures) {
  process.exitCode = 1;
} else {
  console.log(`Raios conferidos em ${sourceFiles.length} arquivos.`);
}
