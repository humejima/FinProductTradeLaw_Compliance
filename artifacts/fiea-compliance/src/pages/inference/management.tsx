import { useState } from "react";
import { useListSwrlRules } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings2, Play, Clock, CheckCircle2, AlertTriangle, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const JOB_HISTORY = [
  { id: "JOB-0018", startTime: "2026-06-02 15:00", endTime: "2026-06-02 15:00:02", rules: 16, records: 24, violations: 2, status: "completed" },
  { id: "JOB-0017", startTime: "2026-06-02 14:00", endTime: "2026-06-02 14:00:03", rules: 16, records: 31, violations: 5, status: "completed" },
  { id: "JOB-0016", startTime: "2026-06-02 13:00", endTime: "2026-06-02 13:00:01", rules: 16, records: 18, violations: 1, status: "completed" },
  { id: "JOB-0015", startTime: "2026-06-02 12:00", endTime: "2026-06-02 12:00:04", rules: 16, records: 42, violations: 8, status: "completed" },
  { id: "JOB-0014", startTime: "2026-06-02 11:00", endTime: "—",                   rules: 16, records: 0,  violations: 0, status: "failed" },
];

export default function InferenceManagement() {
  const { data: swrlRules } = useListSwrlRules();
  const [schedule, setSchedule] = useState("毎時0分");

  const iRules = swrlRules?.filter(r => r.ruleType === "I-Rule").length ?? 0;
  const vRules = swrlRules?.filter(r => r.ruleType === "V-Rule").length ?? 0;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              <Settings2 className="w-7 h-7 text-primary" />推論実行管理
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P30</Badge>
          </div>
          <p className="text-muted-foreground text-sm">SWRLルールエンジンのスケジュール・実行履歴・パフォーマンス管理</p>
        </div>
        <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white">
          <Play className="w-3.5 h-3.5 mr-1" />今すぐ実行
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "ロード済みルール", value: swrlRules?.length ?? 0, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "I-Rule (中間推論)", value: iRules, color: "text-teal-600", bg: "bg-teal-50" },
          { label: "V-Rule (違反判定)", value: vRules, color: "text-rose-600", bg: "bg-rose-50" },
          { label: "平均実行時間", value: "1.8s", color: "text-violet-600", bg: "bg-violet-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><Zap className={`w-4 h-4 ${s.color}`} /></div>
              <div><p className="text-2xl font-bold">{s.value}</p><p className="text-[10px] text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Schedule config */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2"><Clock className="w-4 h-4 text-primary" />実行スケジュール</CardTitle>
        </CardHeader>
        <CardContent className="p-5 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-600">スケジュール:</span>
            <select value={schedule} onChange={(e) => setSchedule(e.target.value)}
              className="h-8 rounded-md border border-input bg-background px-3 text-xs">
              {["毎時0分", "毎時30分", "6時間毎", "日次 03:00"].map(v => <option key={v}>{v}</option>)}
            </select>
          </div>
          <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse inline-block" />スケジュール稼働中
          </Badge>
          <span className="text-xs text-muted-foreground ml-auto">次回実行: 2026-06-02 16:00:00</span>
          <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white h-7">保存</Button>
        </CardContent>
      </Card>

      {/* Job history */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">実行履歴</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-5 py-3">ジョブID</th><th className="px-5 py-3">開始時刻</th>
                <th className="px-5 py-3">終了時刻</th><th className="px-5 py-3">ルール数</th>
                <th className="px-5 py-3">対象件数</th><th className="px-5 py-3">検出違反</th>
                <th className="px-5 py-3">状態</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {JOB_HISTORY.map((j) => (
                <tr key={j.id} className={cn("hover:bg-muted/20 transition-colors", j.status === "failed" && "bg-red-50/20")}>
                  <td className="px-5 py-3 font-mono text-xs font-bold text-primary">{j.id}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">{j.startTime}</td>
                  <td className="px-5 py-3 text-xs text-slate-600">{j.endTime}</td>
                  <td className="px-5 py-3 text-xs">{j.rules}</td>
                  <td className="px-5 py-3 text-xs">{j.records || "—"}</td>
                  <td className="px-5 py-3 text-xs">
                    {j.violations > 0 ? <span className="text-amber-600 font-semibold">{j.violations}</span> : <span className="text-slate-400">0</span>}
                  </td>
                  <td className="px-5 py-3">
                    {j.status === "completed"
                      ? <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-2.5 h-2.5 mr-1" />完了</Badge>
                      : <Badge variant="outline" className="text-[10px] bg-red-50 text-red-700 border-red-200"><AlertTriangle className="w-2.5 h-2.5 mr-1" />失敗</Badge>}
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
