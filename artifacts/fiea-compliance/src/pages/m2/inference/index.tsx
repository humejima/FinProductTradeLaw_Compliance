import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { PlayCircle, CheckCircle2, Cpu, Loader2, Terminal } from "lucide-react";

const QUEUE_DATA = [
  { id: "ER-Q-001", recId: "SR-20260604-001", customer: "田中 義雄 (C-009234)", instrument: "仕組債（ノックイン型）" },
  { id: "ER-Q-002", recId: "SR-20260604-002", customer: "鈴木 美咲 (C-022108)", instrument: "外貨建債券（豪ドル建）" },
  { id: "ER-Q-003", recId: "SR-20260604-003", customer: "高橋 五郎 (C-018421)", instrument: "仕組オプション（円建）" },
  { id: "ER-Q-004", recId: "SR-20260603-011", customer: "山田 花子 (C-031052)", instrument: "新興国債券ファンド" },
  { id: "ER-Q-005", recId: "SR-20260603-019", customer: "佐藤 一郎 (C-004411)", instrument: "レバレッジETF" },
];

type SimResult = {
  id: string;
  result: "適合" | "書面未交付" | "強化説明不足" | "実質的説明義務違反" | "確認書未取得";
  rule: string;
  severity: "Critical" | "High" | "—";
  ms: number;
};

export default function M2InferenceConsole() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<SimResult[] | null>(null);

  const handleSelectAll = (c: boolean) =>
    setSelectedIds(c ? new Set(QUEUE_DATA.map((r) => r.id)) : new Set());
  const handleSelect = (id: string, c: boolean) => {
    const next = new Set(selectedIds);
    c ? next.add(id) : next.delete(id);
    setSelectedIds(next);
  };

  const run = () => {
    if (selectedIds.size === 0) return;
    setRunning(true);
    setResults(null);
    setTimeout(() => {
      const sim: SimResult[] = Array.from(selectedIds).map((id) => {
        const rec = QUEUE_DATA.find((r) => r.id === id)!;
        if (id === "ER-Q-001")
          return { id: rec.recId, result: "書面未交付",          rule: "V-M2-02", severity: "Critical", ms: Math.floor(Math.random() * 80) + 20 };
        if (id === "ER-Q-002")
          return { id: rec.recId, result: "強化説明不足",         rule: "V-M2-06", severity: "High",     ms: Math.floor(Math.random() * 80) + 20 };
        if (id === "ER-Q-003")
          return { id: rec.recId, result: "確認書未取得",          rule: "V-M2-08", severity: "High",     ms: Math.floor(Math.random() * 80) + 20 };
        if (id === "ER-Q-005")
          return { id: rec.recId, result: "実質的説明義務違反",    rule: "V-M2-05", severity: "Critical", ms: Math.floor(Math.random() * 80) + 20 };
        return { id: rec.recId, result: "適合", rule: "—", severity: "—", ms: Math.floor(Math.random() * 40) + 10 };
      });
      setResults(sim);
      setRunning(false);
    }, 2200);
  };

  const violations = results?.filter((r) => r.result !== "適合").length ?? 0;

  const RESULT_CLS: Record<string, string> = {
    適合:             "text-emerald-600",
    書面未交付:       "text-red-700 font-bold",
    強化説明不足:     "text-orange-600 font-bold",
    実質的説明義務違反: "text-red-700 font-bold",
    確認書未取得:     "text-orange-600 font-bold",
  };

  return (
    <div className="space-y-5 max-w-[1200px] mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1 flex items-center gap-2">
          <Cpu className="w-6 h-6 text-blue-600" /> M2 推論エンジン コンソール
        </h1>
        <p className="text-sm text-slate-500">
          勧誘記録に対して I-M2-01〜05 / V-M2-01〜12 SWRLルールを実行し、説明義務コンプライアンスを検証します。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Queue */}
        <div className="lg:col-span-2">
          <Card className="bg-white border-border shadow-sm">
            <CardHeader className="border-b border-border/50 pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">実行キュー</CardTitle>
                <CardDescription className="text-xs">書面交付・説明水準チェック待ちの勧誘記録</CardDescription>
              </div>
              <Button
                onClick={run}
                disabled={selectedIds.size === 0 || running}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8"
              >
                {running
                  ? <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />実行中...</>
                  : <><PlayCircle className="w-3.5 h-3.5 mr-1.5" />推論実行 ({selectedIds.size})</>}
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 text-xs font-medium border-b border-border">
                    <tr>
                      <th className="px-4 py-2.5 w-10">
                        <Checkbox
                          checked={selectedIds.size === QUEUE_DATA.length && QUEUE_DATA.length > 0}
                          onCheckedChange={handleSelectAll}
                        />
                      </th>
                      <th className="px-4 py-2.5">記録ID</th>
                      <th className="px-4 py-2.5">顧客</th>
                      <th className="px-4 py-2.5">金融商品</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {QUEUE_DATA.map((row) => (
                      <tr key={row.id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="px-4 py-2.5">
                          <Checkbox
                            checked={selectedIds.has(row.id)}
                            onCheckedChange={(c) => handleSelect(row.id, !!c)}
                          />
                        </td>
                        <td className="px-4 py-2.5 font-mono text-xs text-blue-700">{row.recId}</td>
                        <td className="px-4 py-2.5 text-xs">{row.customer}</td>
                        <td className="px-4 py-2.5 text-xs text-slate-500">{row.instrument}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Engine output */}
        <div>
          <Card className="bg-white border-border shadow-sm h-full flex flex-col">
            <CardHeader className="border-b border-border/50 pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Terminal className="w-4 h-4 text-blue-600" /> エンジン出力
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 font-mono text-xs flex-1 overflow-y-auto bg-slate-50 rounded-b-lg">
              {running ? (
                <div className="space-y-2 text-slate-600">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-500 mb-2" />
                  <div className="animate-pulse text-blue-600">▶ Neo4j グラフを初期化中...</div>
                  <div className="animate-pulse text-blue-500">▶ V-M2-01〜12 ルールをロード中...</div>
                  <div className="animate-pulse text-blue-400">▶ 書面交付・説明水準チェックを実行中...</div>
                  <div className="animate-pulse text-teal-500">▶ I-M2-01〜05 中間推論を実行中...</div>
                </div>
              ) : results ? (
                <div className="space-y-2 text-slate-700">
                  <div className="text-emerald-600 font-bold">✓ M2 バッチ推論完了</div>
                  <div className="text-slate-500">処理件数: {results.length}件</div>
                  <div className={violations > 0 ? "text-red-600 font-bold" : "text-slate-400"}>
                    違反数: {violations}件検出
                  </div>
                  <div className="mt-2 space-y-1.5 pt-2 border-t border-slate-200">
                    {results.map((r) => (
                      <div key={r.id} className="bg-white border border-slate-200 p-1.5 rounded">
                        <div className="text-slate-400 text-[9px] mb-0.5">[{r.id}]</div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={RESULT_CLS[r.result] ?? "text-slate-600"}>{r.result}</span>
                          {r.rule !== "—" && <span className="text-blue-500 text-[9px] font-mono">{r.rule}</span>}
                          {r.severity !== "—" && (
                            <span className={`text-[8px] font-bold px-1 rounded ${
                              r.severity === "Critical" ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"
                            }`}>{r.severity}</span>
                          )}
                          <span className="text-slate-400 text-[9px]">({r.ms}ms)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-slate-400 flex items-center justify-center h-full italic text-xs">
                  実行待機中...
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Applied rules info */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">適用ルール（M2モジュール: 17本）</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
          {[
            { rule: "I-M2-01", label: "説明義務発生判定（標準説明要求）",    color: "bg-teal-50 border-teal-200 text-teal-700" },
            { rule: "I-M2-02", label: "強化説明要求判定（低知識×複雑商品）", color: "bg-teal-50 border-teal-200 text-teal-700" },
            { rule: "I-M2-03", label: "高齢者強化説明要求判定（75歳以上）",  color: "bg-teal-50 border-teal-200 text-teal-700" },
            { rule: "I-M2-04", label: "確認書取得義務発生判定",               color: "bg-teal-50 border-teal-200 text-teal-700" },
            { rule: "I-M2-05", label: "特定投資家の説明義務適用除外判定",     color: "bg-teal-50 border-teal-200 text-teal-700" },
          ].map((r) => (
            <div key={r.rule} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[11px] font-semibold ${r.color}`}>
              <Badge variant="outline" className="font-mono text-[9px] shrink-0">{r.rule}</Badge>
              <span className="leading-tight">{r.label}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-red-50 border-red-200 text-red-700 text-[11px] font-semibold">
          <Badge variant="outline" className="font-mono text-[9px] bg-red-100 text-red-700 border-red-300 shrink-0">
            V-M2-01〜12
          </Badge>
          <span>違反検出ルール 12本（Critical×3 / High×7 / Medium×2）— 書面交付・実質的説明義務・特定投資家除外</span>
        </div>
      </div>
    </div>
  );
}
