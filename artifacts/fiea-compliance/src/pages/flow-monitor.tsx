import { useState } from "react";
import { useListSolicitations, useListViolations } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, ArrowRight, CheckCircle2, AlertTriangle, Clock, RefreshCcw, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const PIPELINE_STAGES = [
  { label: "データ受信",   sub: "勧誘記録取込",         color: "border-sky-200 bg-sky-50 text-sky-700" },
  { label: "スキーマ検証", sub: "Zodバリデーション",     color: "border-indigo-200 bg-indigo-50 text-indigo-700" },
  { label: "エンリッチ",   sub: "FIBOクラス付与",       color: "border-violet-200 bg-violet-50 text-violet-700" },
  { label: "SWRL推論",    sub: "16ルール実行",          color: "border-blue-200 bg-blue-50 text-blue-700" },
  { label: "違反検出",    sub: "V-Rule判定",           color: "border-amber-200 bg-amber-50 text-amber-700" },
  { label: "アラート生成", sub: "Critical通知",         color: "border-rose-200 bg-rose-50 text-rose-700" },
];

const RECENT_RUNS = [
  { id: "RUN-0042", time: "2026-06-02 14:55", records: 24, violations: 2, duration: "1.4s", status: "ok" },
  { id: "RUN-0041", time: "2026-06-02 14:50", records: 18, violations: 1, duration: "1.2s", status: "ok" },
  { id: "RUN-0040", time: "2026-06-02 14:45", records: 31, violations: 5, duration: "2.1s", status: "warn" },
  { id: "RUN-0039", time: "2026-06-02 14:40", records: 12, violations: 0, duration: "0.9s", status: "ok" },
  { id: "RUN-0038", time: "2026-06-02 14:35", records: 8,  violations: 0, duration: "0.7s", status: "ok" },
];

export default function FlowMonitor() {
  const { data: solicitations } = useListSolicitations();
  const { data: violations }    = useListViolations();
  const [live, setLive] = useState(true);

  const totalRecs = solicitations?.length ?? 0;
  const totalViol = violations?.length ?? 0;
  const violRate  = totalRecs > 0 ? ((totalViol / totalRecs) * 100).toFixed(1) : "0.0";

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Activity className="w-7 h-7 text-primary" />フローモニター
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P6</Badge>
          </div>
          <p className="text-muted-foreground text-sm">推論パイプラインのリアルタイム処理監視・実行履歴</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLive(!live)}
            className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border",
              live ? "bg-green-50 text-green-700 border-green-200" : "bg-white text-slate-500 border-slate-200")}
          >
            <span className={cn("w-1.5 h-1.5 rounded-full", live ? "bg-green-500 animate-pulse" : "bg-slate-300")} />
            {live ? "ライブ監視中" : "停止中"}
          </button>
          <Button variant="outline" size="sm" className="text-xs"><RefreshCcw className="w-3.5 h-3.5 mr-1" />更新</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "本日処理件数",  value: totalRecs,     icon: Zap,           color: "text-blue-600",  bg: "bg-blue-50" },
          { label: "違反検出数",    value: totalViol,     icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "違反率",        value: `${violRate}%`, icon: Activity,     color: "text-rose-600",  bg: "bg-rose-50" },
          { label: "平均処理時間",  value: "1.3s",        icon: Clock,         color: "text-teal-600",  bg: "bg-teal-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><s.icon className={`w-4 h-4 ${s.color}`} /></div>
              <div><p className="text-2xl font-bold">{s.value}</p><p className="text-[10px] text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pipeline */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">推論パイプライン — 最終実行: RUN-0042（全ステージ正常）</CardTitle>
        </CardHeader>
        <CardContent className="p-5 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {PIPELINE_STAGES.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={cn("border-2 rounded-lg px-4 py-3 min-w-[110px] text-center relative", s.color)}>
                  <CheckCircle2 className="w-3 h-3 absolute top-1.5 right-1.5 opacity-50" />
                  <div className="text-xs font-bold">{s.label}</div>
                  <div className="text-[10px] opacity-70 mt-0.5">{s.sub}</div>
                </div>
                {i < PIPELINE_STAGES.length - 1 && <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* History */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">直近の実行履歴</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-5 py-3">実行ID</th><th className="px-5 py-3">実行時刻</th>
                <th className="px-5 py-3">処理件数</th><th className="px-5 py-3">違反数</th>
                <th className="px-5 py-3">所要時間</th><th className="px-5 py-3">状態</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {RECENT_RUNS.map((r) => (
                <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-primary">{r.id}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">{r.time}</td>
                  <td className="px-5 py-3 text-xs">{r.records}</td>
                  <td className="px-5 py-3 text-xs">
                    {r.violations > 0 ? <span className="text-amber-600 font-semibold">{r.violations}</span> : <span className="text-slate-400">0</span>}
                  </td>
                  <td className="px-5 py-3 text-xs font-mono">{r.duration}</td>
                  <td className="px-5 py-3">
                    {r.status === "ok"
                      ? <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-2.5 h-2.5 mr-1" />正常</Badge>
                      : <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200"><AlertTriangle className="w-2.5 h-2.5 mr-1" />警告</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
