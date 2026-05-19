// ruff (WASM) で Python コードを整形する。WASM は format ボタン押下時に遅延ロード。

let formatterPromise: Promise<(code: string) => string> | null = null;

function loadFormatter(): Promise<(code: string) => string> {
  if (formatterPromise) return formatterPromise;
  formatterPromise = (async () => {
    const mod = await import("@wasm-fmt/ruff_fmt/bundler");
    return (code: string) =>
      mod.format(code, null, {
        line_width: 88,
        indent_width: 4,
        indent_style: "space",
        quote_style: "double",
      });
  })();
  return formatterPromise;
}

export async function formatPython(code: string): Promise<string> {
  const fmt = await loadFormatter();
  return fmt(code);
}
