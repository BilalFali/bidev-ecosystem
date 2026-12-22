import { getSingletonHighlighter } from "shiki";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

// Cloudflare Workers disallows runtime WebAssembly.instantiate(), which is
// how shiki's default (oniguruma/wasm) engine loads — every page that hit
// this component 500'd in production. The JS regex engine does the same
// tokenization without WASM, at the cost of some rarer grammar edge cases.
// The engine is chosen when the singleton highlighter is created, not per call.
const highlighterPromise = getSingletonHighlighter({
  langs: ["dart", "yaml", "bash"],
  themes: ["github-dark"],
  engine: createJavaScriptRegexEngine(),
});

export async function CodeBlock({ code, language }: { code: string; language: string }) {
  const highlighter = await highlighterPromise;
  const html = highlighter.codeToHtml(code, {
    lang: language,
    theme: "github-dark",
    transformers: [
      {
        pre(node) {
          const style = (node.properties.style as string | undefined) ?? "";
          node.properties.style = style.replace(/background-color:[^;]*;?/, "");
        },
      },
    ],
  });

  return (
    <div
      className="rounded-xl border border-border bg-bg-card text-sm overflow-x-auto [&_pre]:p-5 [&_pre]:m-0 [&_pre]:bg-transparent"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
