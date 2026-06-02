import { useListSolicitations, useListViolations } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Briefcase, CheckCircle2, Clock, RefreshCcw, Play, Database, Users, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

const BATCH_JOBS = [
  { id: "BATCH-01", name: "顧客プロファイル同期",      schedule: "毎日 02:00", lastRun: "2026-06-02 02:00", status: "success", duration: "4.2s" },
  { id: "BATCH-02", name: "金融商品マスタ更新",        schedule: "毎日 02:30", lastRun: "2026-06-02 02:30", status: "success", duration: "2.1s" },
  { id: "BATCH-03", name: "SWRL推論一括実行",          schedule: "毎時",       lastRun: "2026-06-02 15:00", status: "success", duration: "1.8s" },
  { id: "BATCH-04", name: "違反アラート通知",          schedule: "毎時",       lastRun: "2026-06-02 15:01", status: "success", duration: "0.5s" },
  { id: "BATCH-05", name: "監査ログアーカイブ",        schedule: "毎週月曜 04:00", lastRun: "2026-06-01 04:00", status: "success", duration: "12.4s" },
  { id: "BATCH-06", name: "レポート自動生成（月次）",  schedule: "月末 23:59", lastRun: "2026-05-31 23:59", status: "failed",  duration: "—" },
];

const MASTER_TABLES = [
  { name: "顧客マスタ",       records: 248, lastUpdated: "2026-06-02 02:00", status: "synced" },
  { name: "金融商品マスタ",   records: 94,  lastUpdated: "2026-06-02 02:30", status: "synced" },
  { name: "営業担当者マスタ", records: 32,  lastUpdated: "2026-06-01 02:00", status: "stale" },
  { name: "コードテーブル",   records: 156, lastUpdated: "2026-06-02 02:30", status: "synced" },
];

export default function BizOps() {
  const { data: solicitations } = useListSolicitations();
  const { data: violations }    = useListViolations();

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Briefcase className="w-7 h-7 text-primary" />業務オペレーション
          </h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">P46</Badge>
        </div>
        <p className="text-muted-foreground text-sm">日次業務処理・バッチ実行・マスターデータ同期の管理ダッシュボード</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "総勧誘記録",   value: solicitations?.length ?? 0, icon: Users,         color: "text-blue-600",  bg: "bg-blue-50" },
          { label: "未解決違反",   value: violations?.filter(v => v.status === "Open").length ?? 0, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50" },
          { label: "バッチ成功率", value: `${Math.round((BATCH_JOBS.filter(j => j.status === "success").length / BATCH_JOBS.length) * 100)}%`, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
          { label: "マスタ同期数", value: MASTER_TABLES.filter(m => m.status === "synced").length, icon: Database, color: "text-teal-600", bg: "bg-teal-50" },
        ].map((s) => (
          <Card key={s.label} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${s.bg}`}><s.icon className={`w-4 h-4 ${s.color}`} /></div>
              <div><p className="text-2xl font-bold">{s.value}</p><p className="text-[10px] text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Batch jobs */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60 flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2"><Play className="w-4 h-4 text-primary" />バッチジョブ</CardTitle>
          <Button variant="outline" size="sm" className="text-xs h-7"><RefreshCcw className="w-3 h-3 mr-1" />全ジョブ更新</Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-5 py-3">ジョブ名</th><th className="px-5 py-3">スケジュール</th>
                <th className="px-5 py-3">最終実行</th><th className="px-5 py-3">所要時間</th>
                <th className="px-5 py-3">状態</th><th className="px-5 py-3">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {BATCH_JOBS.map((j) => (
                <tr key={j.id} className={cn("hover:bg-muted/20 transition-colors", j.status === "failed" && "bg-red-50/20")}>
                  <td className="px-5 py-3 text-xs font-semibold text-slate-700">{j.name}</td>
                  <td className="px-5 py-3 text-xs text-slate-500">{j.schedule}</td>
                  <td className="px-5 py-3 text-xs text-slate-500">{j.lastRun}</td>
                  <td className="px-5 py-3 text-xs font-mono">{j.duration}</td>
                  <td className="px-5 py-3">
                    {j.status === "success"
                      ? <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="w-2.5 h-2.5 mr-1" />成功</Badge>
                      : <Badge variant="outline" className="text-[10px] bg-red-50 text-red-700 border-red-200"><AlertTriangle className="w-2.5 h-2.5 mr-1" />失敗</Badge>}
                  </td>
                  <td className="px-5 py-3">
                    <Button variant="outline" size="sm" className="h-6 text-[10px] px-2"><Play className="w-2.5 h-2.5 mr-1" />手動実行</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Master tables */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2"><Database className="w-4 h-4 text-primary" />マスターデータ同期状態</CardTitle>
        </CardHeader>
        <div className="grid grid-cols-2 gap-0 divide-x divide-y divide-border">
          {MASTER_TABLES.map((m) => (
            <div key={m.name} className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
              <div>
                <div className="text-xs font-semibold text-slate-700">{m.name}</div>
                <div className="text-[10px] text-slate-400">{m.records} レコード · {m.lastUpdated}</div>
              </div>
              <Badge variant="outline" className={cn("text-[10px]",
                m.status === "synced" ? "bg-green-50 text-green-700 border-green-200" : "bg-amber-50 text-amber-700 border-amber-200")}>
                {m.status === "synced" ? <CheckCircle2 className="w-2.5 h-2.5 mr-1" /> : <Clock className="w-2.5 h-2.5 mr-1" />}
                {m.status === "synced" ? "同期済" : "要更新"}
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
