import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, Play, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "wouter";

const RUNS = [
  { id: "RUN-M3-003", time: "2026-06-04 04:00", ads: 10, violations: 13, duration: "0.8s", status: "完了" },
  { id: "RUN-M3-002", time: "2026-06-03 04:00", ads: 9,  violations: 11, duration: "0.7s", status: "完了" },
  { id: "RUN-M3-001", time: "2026-06-02 04:00", ads: 8,  violations: 9,  duration: "0.6s", status: "完了" },
];

export default function M3InferenceManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6 text-violet-500" />
          推論実行管理（M3）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">SWRL 17ルール推論の実行履歴・スケジュール管理</p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold text-slate-600">推論実行履歴</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {RUNS.map((r) => (
            <div key={r.id} className="px-5 py-3.5 border-b border-border/60 last:border-0 flex items-center gap-4">
              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-mono font-semibold text-slate-700">{r.id}</p>
                <p className="text-xs text-muted-foreground">{r.time} ／ 広告 {r.ads}件 → 違反 {r.violations}件 （{r.duration}）</p>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-50 text-green-700 border border-green-200 shrink-0">{r.status}</span>
            </div>
          ))}
        </CardContent>
      </Card>
      <div className="flex gap-3 text-sm">
        <Link href="/m3/inference">
          <span className="flex items-center gap-1 text-primary hover:underline cursor-pointer">推論コンソール<ArrowRight className="w-3 h-3" /></span>
        </Link>
      </div>
    </div>
  );
}
