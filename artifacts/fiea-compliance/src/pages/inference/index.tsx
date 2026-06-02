import { useState } from "react";
import { useListSolicitations, useRunBatchInference } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { PlayCircle, CheckCircle2, Cpu, Loader2, Terminal } from "lucide-react";
import { getListSolicitationsQueryKey, getGetDashboardQueryKey } from "@workspace/api-client-react";

export default function InferenceConsole() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: solicitations, isLoading } = useListSolicitations();
  const runBatchInference = useRunBatchInference();

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lastResult, setLastResult] = useState<any>(null);

  const pendingSolicitations = solicitations?.filter((s) => s.status === "Pending") || [];

  const handleSelectAll = (checked: boolean) => {
    if (checked) setSelectedIds(new Set(pendingSolicitations.map((s) => s.id)));
    else setSelectedIds(new Set());
  };

  const handleSelect = (id: string, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedIds(next);
  };

  const executeInference = () => {
    if (selectedIds.size === 0) return;
    runBatchInference.mutate(
      { data: { solicitationIds: Array.from(selectedIds) } },
      {
        onSuccess: (res) => {
          toast({
            title: "推論バッチ完了",
            description: `${res.totalProcessed}件処理。${res.totalViolations}件の違反を検出。`,
          });
          setLastResult(res);
          setSelectedIds(new Set());
          queryClient.invalidateQueries({ queryKey: getListSolicitationsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardQueryKey() });
        },
        onError: () => {
          toast({
            title: "エンジンエラー",
            description: "バッチ推論の実行に失敗しました。",
            variant: "destructive",
          });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <Skeleton className="w-full h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-1 text-foreground flex items-center gap-2">
          <Cpu className="w-7 h-7 text-primary" /> 推論エンジン コンソール
        </h1>
        <p className="text-muted-foreground text-sm">
          保留中の勧誘記録にSWRL推論を実行し、金商法第40条の適合性を検証します。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Queue */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">実行キュー</CardTitle>
                <CardDescription>審査待ちの勧誘記録</CardDescription>
              </div>
              <Button
                onClick={executeInference}
                disabled={selectedIds.size === 0 || runBatchInference.isPending}
                className="bg-primary text-primary-foreground shadow-sm"
              >
                {runBatchInference.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <PlayCircle className="w-4 h-4 mr-2" />
                )}
                推論実行 ({selectedIds.size})
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {pendingSolicitations.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border">
                      <tr>
                        <th className="px-4 py-3 w-12">
                          <Checkbox
                            checked={
                              selectedIds.size === pendingSolicitations.length &&
                              pendingSolicitations.length > 0
                            }
                            onCheckedChange={handleSelectAll}
                          />
                        </th>
                        <th className="px-4 py-3">記録ID</th>
                        <th className="px-4 py-3">顧客</th>
                        <th className="px-4 py-3">金融商品</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {pendingSolicitations.map((sol) => (
                        <tr key={sol.id} className="hover:bg-muted/30">
                          <td className="px-4 py-3">
                            <Checkbox
                              checked={selectedIds.has(sol.id)}
                              onCheckedChange={(c) => handleSelect(sol.id, !!c)}
                            />
                          </td>
                          <td className="px-4 py-3 font-mono text-xs">{sol.solicitationId}</td>
                          <td className="px-4 py-3">{sol.customerName}</td>
                          <td className="px-4 py-3 text-muted-foreground">{sol.instrumentName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500 mb-3 opacity-50" />
                  <p className="font-medium text-foreground">キューは空です</p>
                  <p className="text-sm mt-1">全ての勧誘記録が審査済みです</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Engine Output */}
        <div className="space-y-4">
          <Card className="bg-card border-border shadow-sm h-full flex flex-col">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
                <Terminal className="w-4 h-4 text-primary" /> エンジン出力
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 font-mono text-xs flex-1 overflow-y-auto bg-slate-50 rounded-b-lg">
              {runBatchInference.isPending ? (
                <div className="flex flex-col items-start space-y-3 text-slate-600">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-500 mb-1" />
                  <div className="animate-pulse text-blue-600">▶ Neo4jグラフを初期化中...</div>
                  <div className="animate-pulse text-blue-600 delay-75">▶ SWRLルールを読み込み中...</div>
                  <div className="animate-pulse text-blue-600 delay-150">▶ 推論を実行中...</div>
                </div>
              ) : lastResult ? (
                <div className="space-y-3 text-slate-700">
                  <div className="text-emerald-600 font-bold">✓ バッチ推論完了</div>
                  <div className="text-slate-500">処理件数: {lastResult.totalProcessed}件</div>
                  <div
                    className={
                      lastResult.totalViolations > 0
                        ? "text-red-600 font-bold"
                        : "text-slate-500"
                    }
                  >
                    違反数: {lastResult.totalViolations}件検出
                  </div>
                  <div className="mt-3 space-y-2 pt-3 border-t border-slate-200">
                    {lastResult.results.map((r: any, idx: number) => (
                      <div key={idx} className="bg-white border border-slate-200 p-2 rounded">
                        <div className="text-slate-400 mb-1">[{r.solicitationId}]</div>
                        <div className="flex items-center gap-2">
                          {r.result === "Compliant" ? (
                            <span className="text-emerald-600 font-bold">適合</span>
                          ) : (
                            <span className="text-red-600 font-bold">不適合</span>
                          )}
                          <span className="text-slate-400">({r.processingTimeMs}ms)</span>
                        </div>
                        {r.rulesFired && r.rulesFired.length > 0 && (
                          <div className="mt-1 text-blue-500 text-[10px]">
                            適用ルール: {r.rulesFired.join(", ")}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-slate-400 h-full flex items-center justify-center italic">
                  実行待機中...
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
