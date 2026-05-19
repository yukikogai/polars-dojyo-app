import { QueryResult } from "@/types";

const PYODIDE_VERSION = "0.27.7";
const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Pyodide = any;

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<Pyodide>;
  }
}

// Python 側のハーネス。ユーザーコードの実行・DataFrame のシリアライズ・正誤判定を担う。
const HARNESS = `
import json, ast, traceback
import polars as pl

def _to_jsonable(v):
    if v is None:
        return None
    if isinstance(v, bool):
        return v
    if isinstance(v, (int, float, str)):
        return v
    return str(v)

def _df_payload(df, limit=1000):
    head = df.head(limit)
    rows = [{k: _to_jsonable(v) for k, v in row.items()}
            for row in head.iter_rows(named=True)]
    return {"columns": list(df.columns), "rows": rows, "rowCount": df.height}

def _eval_code(code, ns):
    tree = ast.parse(code)
    if not tree.body:
        return None
    last = tree.body[-1]
    if isinstance(last, ast.Expr):
        if tree.body[:-1]:
            mod = ast.Module(body=tree.body[:-1], type_ignores=[])
            exec(compile(mod, "<code>", "exec"), ns)
        return eval(compile(ast.Expression(body=last.value), "<code>", "eval"), ns)
    exec(compile(tree, "<code>", "exec"), ns)
    return None

def _resolve_df(value, ns):
    for c in (value, ns.get("result")):
        if isinstance(c, pl.DataFrame):
            return c
        if isinstance(c, pl.LazyFrame):
            return c.collect()
        if isinstance(c, pl.Series):
            return c.to_frame()
    return None

def _make_ns(setup):
    ns = {"pl": pl}
    exec(compile(ast.parse(setup), "<setup>", "exec"), ns)
    return ns

def _user_error(e):
    line = None
    tb = e.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == "<code>":
            line = tb.tb_lineno
        tb = tb.tb_next
    return f"{type(e).__name__}: {e}", line

def _norm_val(v):
    if v is None:
        return "\\x00N\\x00"
    if isinstance(v, bool):
        return "T" if v else "F"
    if isinstance(v, (int, float)):
        return format(round(float(v), 6), ".6f")
    return str(v)

def _norm_rows(df):
    cols = sorted(df.columns)
    return ["\\x01".join(f"{c}={_norm_val(row[c])}" for c in cols)
            for row in df.iter_rows(named=True)]

def _compare(u, s, ordered):
    if set(u.columns) != set(s.columns):
        return False
    if u.height != s.height:
        return False
    ur, sr = _norm_rows(u), _norm_rows(s)
    if not ordered:
        ur, sr = sorted(ur), sorted(sr)
    return ur == sr

def run_and_judge(setup, user_code, solution, ordered):
    try:
        ns = _make_ns(setup)
    except Exception as e:
        return json.dumps({"error": f"セットアップエラー: {type(e).__name__}: {e}"}, ensure_ascii=False)
    try:
        udf = _resolve_df(_eval_code(user_code, ns), ns)
    except SyntaxError as e:
        return json.dumps({"error": f"構文エラー (行 {e.lineno}): {e.msg}", "errorLine": e.lineno}, ensure_ascii=False)
    except Exception as e:
        msg, line = _user_error(e)
        return json.dumps({"error": msg, "errorLine": line}, ensure_ascii=False)
    if udf is None:
        return json.dumps({"error": "結果が polars の DataFrame ではありません。最後の行を DataFrame を返す式にするか、変数 result に代入してください。"}, ensure_ascii=False)
    payload = _df_payload(udf)
    judge = None
    try:
        sdf = _resolve_df(_eval_code(solution, _make_ns(setup)), _make_ns(setup))
        if sdf is not None:
            judge = "correct" if _compare(udf, sdf, ordered) else "wrong"
    except Exception:
        judge = None
    payload["judge"] = judge
    return json.dumps(payload, ensure_ascii=False)

def get_input_frames(setup):
    try:
        ns = _make_ns(setup)
    except Exception as e:
        return json.dumps({"error": f"{type(e).__name__}: {e}"}, ensure_ascii=False)
    frames = []
    for name, val in ns.items():
        if name == "pl":
            continue
        if isinstance(val, pl.DataFrame):
            frames.append({"name": name, **_df_payload(val)})
        elif isinstance(val, pl.LazyFrame):
            frames.append({"name": name, **_df_payload(val.collect())})
    return json.dumps(frames, ensure_ascii=False)
`;

let pyodidePromise: Promise<Pyodide> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`スクリプトの読み込みに失敗しました: ${src}`));
    document.head.appendChild(script);
  });
}

export function initPyodide(onStatus?: (msg: string) => void): Promise<Pyodide> {
  if (pyodidePromise) return pyodidePromise;

  pyodidePromise = (async () => {
    onStatus?.("Pyodide を読み込み中...");
    await loadScript(`${PYODIDE_CDN}pyodide.js`);
    const pyodide = await window.loadPyodide!({ indexURL: PYODIDE_CDN });

    onStatus?.("polars を読み込み中...");
    await pyodide.loadPackage("polars");

    await pyodide.runPythonAsync(HARNESS);
    onStatus?.("準備完了");
    return pyodide;
  })();

  return pyodidePromise;
}

export interface RunOutcome {
  result: QueryResult;
  judge: "correct" | "wrong" | null;
  errorLine: number | null;
}

export async function runAndJudge(
  setup: string,
  userCode: string,
  solution: string,
  ordered: boolean,
): Promise<RunOutcome> {
  const pyodide = await initPyodide();
  pyodide.globals.set("_setup", setup);
  pyodide.globals.set("_user", userCode);
  pyodide.globals.set("_sol", solution);
  pyodide.globals.set("_ordered", ordered);

  const start = performance.now();
  const jsonStr: string = await pyodide.runPythonAsync(
    "run_and_judge(_setup, _user, _sol, _ordered)",
  );
  const timeMs = Math.round(performance.now() - start);
  const parsed = JSON.parse(jsonStr);

  if (parsed.error) {
    return {
      result: { columns: [], rows: [], rowCount: 0, timeMs, error: parsed.error },
      judge: null,
      errorLine: parsed.errorLine ?? null,
    };
  }

  return {
    result: {
      columns: parsed.columns,
      rows: parsed.rows,
      rowCount: parsed.rowCount,
      timeMs,
    },
    judge: parsed.judge ?? null,
    errorLine: null,
  };
}

export interface InputFrame {
  name: string;
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
}

export async function getInputFrames(setup: string): Promise<InputFrame[]> {
  const pyodide = await initPyodide();
  pyodide.globals.set("_setup", setup);
  const jsonStr: string = await pyodide.runPythonAsync("get_input_frames(_setup)");
  const parsed = JSON.parse(jsonStr);
  if (parsed.error) return [];
  return parsed;
}
