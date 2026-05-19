"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ProblemSidebar } from "@/components/problem-sidebar";
import { PythonEditor, type PythonEditorRef } from "@/components/python-editor";
import { ResultTable } from "@/components/result-table";
import { DataFrameViewer } from "@/components/dataframe-viewer";
import { problems } from "@/lib/problems";
import { loadProgress, saveProgress, loadReview, saveReview } from "@/lib/progress";
import { initPyodide, runAndJudge } from "@/lib/pyodide-runner";
import { Progress, QueryResult, Review } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, KeySquare, Lightbulb, Moon, Play, RotateCcw, Sun, WandSparkles, XCircle } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type JudgeStatus = "correct" | "wrong" | null;

// setup コード（pl.DataFrame({...})）から列名を抽出してエディタ補完に渡す
function parseColumns(setup: string): string[] {
  const cols = new Set<string>();
  const re = /["']([^"']+)["']\s*:\s*\[/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(setup)) !== null) cols.add(m[1]);
  return [...cols];
}

export default function Home() {
  const { theme, setTheme } = useTheme();
  const [currentId, setCurrentId] = useState(problems[0].id);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<QueryResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [judgeStatus, setJudgeStatus] = useState<JudgeStatus>(null);
  const [progress, setProgress] = useState<Progress>({});
  const [review, setReview] = useState<Review>({});
  const [showHint, setShowHint] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [loadStatus, setLoadStatus] = useState("Pyodide を読み込み中...");

  const editorRef = useRef<PythonEditorRef>(null);
  const currentProblem = problems.find((p) => p.id === currentId)!;

  const columns = useMemo(() => parseColumns(currentProblem.setup), [currentProblem.setup]);

  // 問題文を「課題説明」と「データ説明」に分割
  const [taskDesc, dataDesc] = useMemo(() => {
    const marker = "\n### データ";
    const idx = currentProblem.description.indexOf(marker);
    if (idx === -1) return [currentProblem.description, ""];
    return [
      currentProblem.description.slice(0, idx),
      currentProblem.description.slice(idx + 1),
    ];
  }, [currentProblem.description]);

  useEffect(() => {
    setProgress(loadProgress());
    setReview(loadReview());
  }, []);

  // Pyodide + polars を一度だけ初期化
  useEffect(() => {
    let cancelled = false;
    initPyodide(setLoadStatus)
      .then(() => { if (!cancelled) setIsReady(true); })
      .catch((err) => {
        if (!cancelled) setLoadStatus(`読み込みに失敗しました: ${err.message ?? err}`);
      });
    return () => { cancelled = true; };
  }, []);

  function toggleReview(id: string) {
    setReview((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      saveReview(next);
      return next;
    });
  }

  // 問題切り替え時に解答状態をリセット
  useEffect(() => {
    setResult(null);
    setJudgeStatus(null);
    setShowHint(false);
    setHintIndex(0);
    setShowSolution(false);
    setCode("");
    editorRef.current?.clearError();
  }, [currentId]);

  const runCode = useCallback(async () => {
    if (!isReady || !code.trim()) return;

    setIsRunning(true);
    setJudgeStatus(null);
    editorRef.current?.clearError();

    try {
      const outcome = await runAndJudge(
        currentProblem.setup,
        code,
        currentProblem.solution,
        currentProblem.ordered ?? false,
      );
      setResult(outcome.result);

      if (outcome.result.error) {
        if (outcome.errorLine) {
          editorRef.current?.setError(outcome.errorLine, outcome.result.error);
        }
        return;
      }

      setJudgeStatus(outcome.judge);

      if (outcome.judge === "correct") {
        const confetti = (await import("canvas-confetti")).default;
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ["#10b981", "#34d399", "#6ee7b7", "#fff"] });
      }

      if (outcome.judge) {
        setProgress((prev) => {
          if (outcome.judge === "correct" || prev[currentId] !== "solved") {
            const next = {
              ...prev,
              [currentId]: outcome.judge === "correct" ? ("solved" as const) : ("attempted" as const),
            };
            saveProgress(next);
            return next;
          }
          return prev;
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setResult({ columns: [], rows: [], rowCount: 0, timeMs: 0, error: message });
    } finally {
      setIsRunning(false);
    }
  }, [code, currentId, currentProblem, isReady]);

  const handleFormat = useCallback(async () => {
    if (!code.trim()) return;
    try {
      const { formatPython } = await import("@/lib/formatter");
      const formatted = await formatPython(code);
      setCode(formatted);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      editorRef.current?.setError(1, `整形エラー: ${message}`);
    }
  }, [code]);

  const difficultyLabel = { easy: "易", medium: "中", hard: "難" };
  const difficultyClass = {
    easy: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    medium: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    hard: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <ProblemSidebar
        problems={problems}
        currentId={currentId}
        progress={progress}
        review={review}
        onSelect={setCurrentId}
        onToggleReview={toggleReview}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* トップバー */}
        <header className="flex-shrink-0 h-10 border-b flex items-center justify-between px-4 bg-muted/20">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-medium truncate max-w-xs">{currentProblem.title}</h2>
            <Badge
              variant="outline"
              className={cn("text-[10px] px-1.5 py-0", difficultyClass[currentProblem.difficulty])}
            >
              {difficultyLabel[currentProblem.difficulty]}
            </Badge>
            {!isReady && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                {loadStatus}
              </span>
            )}
          </div>

          {/* テーマ切り替え */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="テーマ切り替え"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        {/* 問題説明エリア（タブ切り替え） */}
        <div className="flex-shrink-0 border-b flex flex-col" style={{ height: "43%" }}>
          <Tabs defaultValue="problem" className="flex flex-col flex-1 min-h-0">
            <div className="px-4 pt-2 border-b flex-shrink-0 bg-muted/10">
              <TabsList className="h-7 gap-0.5">
                <TabsTrigger value="problem" className="text-xs px-3 h-6">問題</TabsTrigger>
                <TabsTrigger value="data" className="text-xs px-3 h-6">データ</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="problem" className="flex-1 min-h-0 mt-0 flex">
              {/* 左: 課題説明 + ヒント */}
              <ScrollArea className="flex-1 border-r">
                <div className="px-5 py-4 prose prose-sm dark:prose-invert max-w-none prose-table:text-sm">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{taskDesc}</ReactMarkdown>
                </div>
                <div className="px-5 pb-5 space-y-4">
                  {currentProblem.hints.length > 0 && (
                    <div>
                      <Separator className="mb-4" />
                      {!showHint ? (
                        <button
                          onClick={() => setShowHint(true)}
                          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-amber-500 transition-colors"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          ヒントを見る
                        </button>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-amber-500">
                            <Lightbulb className="w-3.5 h-3.5" />
                            ヒント {hintIndex + 1} / {currentProblem.hints.length}
                          </div>
                          <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg px-3 py-2.5 text-sm">
                            {currentProblem.hints[hintIndex]}
                          </div>
                          {hintIndex < currentProblem.hints.length - 1 && (
                            <button
                              onClick={() => setHintIndex((i) => i + 1)}
                              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                              次のヒントを見る →
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 正解例 */}
                  <div>
                    {currentProblem.hints.length === 0 && <Separator className="mb-4" />}
                    {!showSolution ? (
                      <button
                        onClick={() => setShowSolution(true)}
                        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-blue-500 transition-colors"
                      >
                        <KeySquare className="w-3.5 h-3.5" />
                        正解例を見る
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-blue-500">
                            <KeySquare className="w-3.5 h-3.5" />
                            正解例
                          </div>
                          <button
                            onClick={() => { setCode(currentProblem.solution); setShowSolution(false); }}
                            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                          >
                            エディタに貼り付け →
                          </button>
                        </div>
                        <pre className="bg-blue-500/5 border border-blue-500/20 rounded-lg px-3 py-2.5 text-xs font-mono whitespace-pre-wrap break-all">
                          {currentProblem.solution}
                        </pre>
                        {currentProblem.explanation && (
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {currentProblem.explanation}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </ScrollArea>

              {/* 右: データ説明 */}
              {dataDesc && (
                <ScrollArea className="w-1/2 flex-shrink-0">
                  <div className="px-5 py-4 prose prose-sm dark:prose-invert max-w-none prose-table:text-sm">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{dataDesc}</ReactMarkdown>
                  </div>
                </ScrollArea>
              )}
            </TabsContent>

            <TabsContent value="data" className="flex-1 min-h-0 mt-0">
              <DataFrameViewer key={currentId} setup={currentProblem.setup} isReady={isReady} />
            </TabsContent>
          </Tabs>
        </div>

        {/* エディタ + 結果 */}
        <div className="flex-1 flex min-h-0">
          {/* Python エディタ */}
          <div className="flex flex-col w-1/2 border-r">
            <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/10 flex-shrink-0">
              <span className="text-xs text-muted-foreground font-medium tracking-wide uppercase">エディタ (polars)</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleFormat}
                  disabled={!code.trim()}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors px-2 py-1 rounded-md hover:bg-muted"
                >
                  <WandSparkles className="w-3 h-3" />
                  整形
                </button>
                <button
                  onClick={() => { setCode(""); setResult(null); setJudgeStatus(null); editorRef.current?.clearError(); }}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-md hover:bg-muted"
                >
                  <RotateCcw className="w-3 h-3" />
                  リセット
                </button>
                <button
                  onClick={runCode}
                  disabled={!isReady || isRunning || !code.trim()}
                  className="flex items-center gap-1.5 text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-medium shadow-sm"
                >
                  {isRunning ? (
                    <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Play className="w-3 h-3 fill-current" />
                  )}
                  実行
                  <kbd className="hidden sm:inline-flex items-center gap-0.5 text-[9px] opacity-60 font-mono bg-primary-foreground/10 px-1 rounded">
                    ⌘↵
                  </kbd>
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <PythonEditor
                ref={editorRef}
                value={code}
                columns={columns}
                onChange={setCode}
                onRun={runCode}
              />
            </div>
          </div>

          {/* 結果パネル */}
          <div className={cn(
            "flex flex-col w-1/2 transition-all duration-300",
            judgeStatus === "correct" && "ring-1 ring-inset ring-emerald-500/30",
            judgeStatus === "wrong" && "ring-1 ring-inset ring-red-500/20",
          )}>
            <div className={cn(
              "flex items-center justify-between px-3 py-2 border-b flex-shrink-0 transition-colors duration-300",
              judgeStatus === "correct" ? "bg-emerald-500/10" :
              judgeStatus === "wrong" ? "bg-red-500/5" :
              "bg-muted/10"
            )}>
              <span className="text-xs text-muted-foreground font-medium tracking-wide uppercase">結果</span>

              {judgeStatus === "correct" && (
                <div className="flex items-center gap-1.5 text-emerald-500 text-xs font-semibold animate-in fade-in slide-in-from-right-2 duration-300">
                  <CheckCircle2 className="w-4 h-4" />
                  正解！
                </div>
              )}
              {judgeStatus === "wrong" && (
                <div className="flex items-center gap-1.5 text-red-500 text-xs font-medium animate-in fade-in slide-in-from-right-2 duration-300">
                  <XCircle className="w-4 h-4" />
                  不正解
                </div>
              )}
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <ResultTable result={result} isRunning={isRunning} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
