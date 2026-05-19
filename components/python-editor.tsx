"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection, highlightActiveLineGutter } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { indentOnInput, bracketMatching } from "@codemirror/language";
import { closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap, type CompletionContext } from "@codemirror/autocomplete";
import { lintGutter, setDiagnostics, type Diagnostic } from "@codemirror/lint";

export interface PythonEditorRef {
  setError: (line: number, message: string) => void;
  clearError: () => void;
}

interface PythonEditorProps {
  value: string;
  columns: string[];
  onChange: (value: string) => void;
  onRun: () => void;
}

// polars でよく使うメソッド・式の補完候補
const POLARS_HINTS = [
  "select", "filter", "with_columns", "group_by", "agg", "sort", "head", "tail",
  "join", "unique", "n_unique", "rename", "drop", "drop_nulls", "fill_null",
  "cast", "pivot", "unpivot", "explode", "concat", "limit", "describe",
  "pl.col", "pl.lit", "pl.sum", "pl.mean", "pl.count", "pl.len", "pl.max", "pl.min",
  "pl.when", "pl.DataFrame", "pl.LazyFrame", "pl.concat",
  "alias", "over", "rank", "shift", "cum_sum", "rolling_mean", "is_in", "is_null",
  "str.contains", "str.to_uppercase", "str.to_lowercase", "str.len_chars",
  "dt.year", "dt.month", "dt.day", "dt.weekday",
];

export const PythonEditor = forwardRef<PythonEditorRef, PythonEditorProps>(
  function PythonEditor({ value, columns, onChange, onRun }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewRef = useRef<EditorView | null>(null);
    const onRunRef = useRef(onRun);
    const onChangeRef = useRef(onChange);

    onRunRef.current = onRun;
    onChangeRef.current = onChange;

    useImperativeHandle(ref, () => ({
      setError(line, message) {
        const view = viewRef.current;
        if (!view) return;
        const doc = view.state.doc;
        if (line < 1 || line > doc.lines) return;
        const lineInfo = doc.line(line);
        const diagnostic: Diagnostic = {
          from: lineInfo.from,
          to: lineInfo.to,
          severity: "error",
          message,
        };
        view.dispatch(setDiagnostics(view.state, [diagnostic]));
      },
      clearError() {
        const view = viewRef.current;
        if (!view) return;
        view.dispatch(setDiagnostics(view.state, []));
      },
    }));

    // columns が変わったらエディタを再作成（問題切り替え）
    useEffect(() => {
      if (!containerRef.current) return;

      const runKeymap = keymap.of([
        {
          key: "Ctrl-Enter",
          mac: "Mod-Enter",
          run: () => { onRunRef.current(); return true; },
        },
      ]);

      const completeSource = (context: CompletionContext) => {
        const word = context.matchBefore(/[\w.]*/);
        if (!word || (word.from === word.to && !context.explicit)) return null;
        const options = [
          ...columns.map((c) => ({ label: `"${c}"`, type: "variable", detail: "列" })),
          ...POLARS_HINTS.map((h) => ({ label: h, type: "function", detail: "polars" })),
        ];
        return { from: word.from, options };
      };

      const state = EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          drawSelection(),
          history(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          python(),
          autocompletion({ override: [completeSource] }),
          lintGutter(),
          oneDark,
          runKeymap,
          keymap.of([
            ...closeBracketsKeymap,
            ...completionKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }
          }),
          EditorView.theme({
            "&": { height: "100%", fontSize: "14px" },
            ".cm-scroller": {
              overflow: "auto",
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
            },
            ".cm-tooltip.cm-tooltip-autocomplete": { fontSize: "13px" },
            ".cm-lint-marker-error": { cursor: "default" },
          }),
        ],
      });

      viewRef.current?.destroy();
      viewRef.current = new EditorView({ state, parent: containerRef.current });

      return () => {
        viewRef.current?.destroy();
        viewRef.current = null;
      };
      // columns が変わった時のみ再作成（value は別 useEffect で同期）
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [columns]);

    // 外部からの value 変更を反映（問題切り替え時）
    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      const current = view.state.doc.toString();
      if (current !== value) {
        view.dispatch({
          changes: { from: 0, to: current.length, insert: value },
        });
      }
    }, [value]);

    return <div ref={containerRef} className="h-full w-full" />;
  }
);
