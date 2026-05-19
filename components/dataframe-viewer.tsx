"use client";

import { useEffect, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { getInputFrames, type InputFrame } from "@/lib/pyodide-runner";

interface DataFrameViewerProps {
  setup: string;
  isReady: boolean;
}

export function DataFrameViewer({ setup, isReady }: DataFrameViewerProps) {
  const [frames, setFrames] = useState<InputFrame[] | null>(null);

  useEffect(() => {
    if (!isReady) {
      setFrames(null);
      return;
    }

    let cancelled = false;
    setFrames(null);

    getInputFrames(setup)
      .then((result) => {
        if (!cancelled) setFrames(result);
      })
      .catch(() => {
        if (!cancelled) setFrames([]);
      });

    return () => { cancelled = true; };
  }, [setup, isReady]);

  if (frames === null) {
    return (
      <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          読み込み中...
        </div>
      </div>
    );
  }

  if (frames.length === 0) {
    return <div className="p-4 text-sm text-muted-foreground">DataFrame がありません</div>;
  }

  return (
    <Tabs defaultValue={frames[0].name} className="flex flex-col h-full">
      <div className="px-4 pt-3 border-b flex-shrink-0">
        <TabsList className="h-7">
          {frames.map((f) => (
            <TabsTrigger key={f.name} value={f.name} className="text-xs px-3 h-6">
              {f.name}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {frames.map((frame) => (
        <TabsContent key={frame.name} value={frame.name} className="flex-1 min-h-0 mt-0">
          <ScrollArea className="h-full">
            <div className="p-3">
              <p className="text-xs text-muted-foreground mb-2">
                {frame.rowCount} 行 · {frame.columns.length} 列
              </p>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-muted/50">
                      {frame.columns.map((col, colIndex) => (
                        <th
                          key={colIndex}
                          className="text-left px-3 py-2 text-xs font-medium text-muted-foreground border border-border whitespace-nowrap"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {frame.rows.map((row, i) => (
                      <tr key={i} className="hover:bg-muted/30">
                        {frame.columns.map((col, colIndex) => (
                          <td
                            key={colIndex}
                            className="px-3 py-1.5 border border-border font-mono text-xs whitespace-nowrap"
                          >
                            {row[col] === null || row[col] === undefined ? (
                              <span className="text-muted-foreground italic">null</span>
                            ) : (
                              String(row[col])
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </ScrollArea>
        </TabsContent>
      ))}
    </Tabs>
  );
}
