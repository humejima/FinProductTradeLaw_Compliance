import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, Database, Clock, CheckCircle2, RefreshCcw, Save } from "lucide-react";
import { cn } from "@/lib/utils";

const SOURCES = [
  { id: "src-1", name: "CRM システム", type: "REST API", endpoint: "https://crm.internal/api/solicitations", status: "接続中", lastSync: "2026-06-02 14:55" },
  { id: "src-2", name: "営業支援ツール", type: "SFTP", endpoint: "sftp://sfa.internal/export/", status: "接続中", lastSync: "2026-06-02 14:50" },
  { id: "src-3", name: "コールセンター", type: "Webhook", endpoint: "https://cc.internal/webhook/compliance", status: "停止", lastSync: "2026-06-01 09:00" },
];

export default function IngestSettings() {
  const [scheduleHour, setScheduleHour] = useState("03");
  const [scheduleMin, setScheduleMin] = useState("00");
  const [batchSize, setBatchSize] = useState("100");

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Settings className="w-7 h-7 text-primary" />取込設定
          </h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">P28</Badge>
        </div>
        <p className="text-muted-foreground text-sm">勧誘記録データソースの接続設定・スケジュール・フォーマット管理</p>
      </div>

      {/* Data sources */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60 flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Database className="w-4 h-4 text-primary" />データソース接続
          </CardTitle>
          <Button size="sm" className="text-xs h-7 bg-blue-600 hover:bg-blue-700 text-white">+ ソース追加</Button>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-5 py-3">名前</th><th className="px-5 py-3">種別</th>
                <th className="px-5 py-3">エンドポイント</th><th className="px-5 py-3">状態</th>
                <th className="px-5 py-3">最終同期</th><th className="px-5 py-3">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SOURCES.map((s) => (
                <tr key={s.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-3 text-xs font-semibold text-slate-700">{s.name}</td>
                  <td className="px-5 py-3"><Badge variant="outline" className="text-[10px] font-mono">{s.type}</Badge></td>
                  <td className="px-5 py-3 font-mono text-[10px] text-slate-500">{s.endpoint}</td>
                  <td className="px-5 py-3">
                    <Badge variant="outline" className={cn("text-[10px]", s.status === "接続中" ? "bg-green-50 text-green-700 border-green-200" : "bg-slate-50 text-slate-500 border-slate-200")}>
                      {s.status === "接続中" && <CheckCircle2 className="w-2.5 h-2.5 mr-1" />}{s.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">{s.lastSync}</td>
                  <td className="px-5 py-3">
                    <div className="flex gap-1">
                      <Button variant="outline" size="sm" className="h-6 text-[10px] px-2"><RefreshCcw className="w-2.5 h-2.5 mr-1" />同期</Button>
                      <Button variant="outline" size="sm" className="h-6 text-[10px] px-2">編集</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Schedule */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />自動取込スケジュール
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 grid grid-cols-3 gap-5">
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">実行時刻（時）</Label>
            <Input value={scheduleHour} onChange={(e) => setScheduleHour(e.target.value)} className="text-xs h-8 font-mono w-20" maxLength={2} />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">実行時刻（分）</Label>
            <Input value={scheduleMin} onChange={(e) => setScheduleMin(e.target.value)} className="text-xs h-8 font-mono w-20" maxLength={2} />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1 block">バッチサイズ（件/回）</Label>
            <Input value={batchSize} onChange={(e) => setBatchSize(e.target.value)} className="text-xs h-8 font-mono w-24" />
          </div>
          <div className="col-span-3 flex items-center gap-2 pt-2">
            <Button size="sm" className="text-xs bg-blue-600 hover:bg-blue-700 text-white">
              <Save className="w-3.5 h-3.5 mr-1" />設定を保存
            </Button>
            <span className="text-xs text-muted-foreground">毎日 {scheduleHour}:{scheduleMin} JST に自動実行</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
