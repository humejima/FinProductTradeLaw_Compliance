import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, AlertTriangle, CheckCircle2, ArrowRight, RefreshCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const IMPACT_ITEMS = [
  { id: "IMP-001", changeType: "ルール修正",  target: "V-M1-04", description: "高齢顧客定義を75歳→70歳に変更",                  affected: { solicitations: 14, customers: 8, violations: 3 }, risk: "High",   status: "analysis_complete" },
  { id: "IMP-002", changeType: "条文改正",    target: "第40条", description: "内閣府令117条の追加説明要件を強化",              affected: { solicitations: 31, customers: 15, violations: 7 }, risk: "Critical", status: "pending" },
  { id: "IMP-003", changeType: "FIBOクラス", target: "fsa:SuitabilityAssessment", description: "m1Usage フィールドを更新",      affected: { solicitations: 0,  customers: 0,  violations: 0 }, risk: "Low",    status: "analysis_complete" },
  { id: "IMP-004", changeType: "ルール追加",  target: "V-11 (新規)", description: "デジタル資産勧誘の適合性チェックを追加",    affected: { solicitations: 5,  customers: 4,  violations: 0 }, risk: "Medium", status: "pending" },
];

const RISK_STYLE: Record<string, string> = {
  Critical: "bg-red-50 text-red-700 border-red-200",
  High:     "bg-orange-50 text-orange-700 border-orange-200",
  Medium:   "bg-amber-50 text-amber-700 border-amber-200",
  Low:      "bg-green-50 text-green-700 border-green-200",
};

export default function ImpactAnalysis() {
  const [selected, setSelected] = useState<string | null>("IMP-001");
  const item = IMPACT_ITEMS.find(i => i.id === selected);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Zap className="w-7 h-7 text-primary" />影響範囲分析
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P42</Badge>
          </div>
          <p className="text-muted-foreground text-sm">ルール変更・条文改正が既存データに与える影響範囲のシミュレーション</p>
        </div>
        <Button variant="outline" size="sm" className="text-xs"><RefreshCcw className="w-3.5 h-3.5 mr-1" />再分析</Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* List */}
        <div className="space-y-2">
          {IMPACT_ITEMS.map((imp) => (
            <Card key={imp.id}
              onClick={() => setSelected(imp.id)}
              className={cn("bg-white border-border shadow-sm cursor-pointer transition-all hover:shadow-md",
                selected === imp.id ? "ring-2 ring-blue-400" : "")}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[9px] font-mono bg-slate-50">{imp.changeType}</Badge>
                    <span className="font-mono text-xs font-bold text-primary">{imp.target}</span>
                  </div>
                  <Badge variant="outline" className={cn("text-[10px]", RISK_STYLE[imp.risk])}>{imp.risk}</Badge>
                </div>
                <p className="text-xs text-slate-700 mb-2">{imp.description}</p>
                <div className="flex gap-3 text-[10px] text-slate-500">
                  <span>勧誘 {imp.affected.solicitations}件</span>
                  <span>顧客 {imp.affected.customers}名</span>
                  <span>違反 {imp.affected.violations}件</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Detail */}
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold">影響詳細: {item?.id ?? "—"}</CardTitle>
          </CardHeader>
          {item ? (
            <CardContent className="p-5 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">変更種別</span>
                  <Badge variant="outline" className="text-[10px] font-mono">{item.changeType}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">対象</span>
                  <span className="font-mono font-bold text-primary">{item.target}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">リスクレベル</span>
                  <Badge variant="outline" className={cn("text-[10px]", RISK_STYLE[item.risk])}>{item.risk}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">分析状態</span>
                  <Badge variant="outline" className={cn("text-[10px]",
                    item.status === "analysis_complete" ? "bg-green-50 text-green-700 border-green-200" : "bg-amber-50 text-amber-700 border-amber-200")}>
                    {item.status === "analysis_complete" ? <CheckCircle2 className="w-2.5 h-2.5 mr-1" /> : <AlertTriangle className="w-2.5 h-2.5 mr-1" />}
                    {item.status === "analysis_complete" ? "分析完了" : "分析待ち"}
                  </Badge>
                </div>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-medium text-slate-600 mb-3">影響件数サマリ</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "影響する勧誘記録", value: item.affected.solicitations, color: "text-blue-600 bg-blue-50" },
                    { label: "影響する顧客",     value: item.affected.customers,    color: "text-purple-600 bg-purple-50" },
                    { label: "新規検出違反（予測）", value: item.affected.violations, color: "text-rose-600 bg-rose-50" },
                  ].map((s) => (
                    <div key={s.label} className={cn("rounded-lg p-3 text-center", s.color.split(" ")[1])}>
                      <p className={cn("text-2xl font-bold", s.color.split(" ")[0])}>{s.value}</p>
                      <p className="text-[9px] text-slate-500 mt-0.5 leading-tight">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-2 flex gap-2">
                <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white flex-1">変更を適用</Button>
                <Button variant="outline" size="sm" className="text-xs">シミュレーション</Button>
              </div>
            </CardContent>
          ) : (
            <CardContent className="p-8 text-center text-sm text-muted-foreground">左側の項目を選択してください</CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
