import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  HardDrive,
  Plus,
  Download,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  User,
  Database,
  RefreshCcw,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Backup {
  id: string;
  createdAt: string;
  kind: "自動" | "手動";
  sizeMB: number;
  classesCnt: number;
  mappingsCnt: number;
  status: "success" | "failed" | "running";
  createdBy: string;
  version: string;
  note?: string;
}

const BACKUPS: Backup[] = [
  { id: "BK-009", createdAt: "2026-06-02 03:00", kind: "自動", sizeMB: 2.6, classesCnt: 14, mappingsCnt: 14, status: "success", createdBy: "システム", version: "v2.2.0" },
  { id: "BK-008", createdAt: "2026-06-01 15:30", kind: "手動", sizeMB: 2.5, classesCnt: 14, mappingsCnt: 13, status: "success", createdBy: "管理者", version: "v2.1.5", note: "OWL差分適用前バックアップ" },
  { id: "BK-007", createdAt: "2026-06-01 03:00", kind: "自動", sizeMB: 2.4, classesCnt: 13, mappingsCnt: 12, status: "success", createdBy: "システム", version: "v2.1.0" },
  { id: "BK-006", createdAt: "2026-05-31 03:00", kind: "自動", sizeMB: 2.4, classesCnt: 13, mappingsCnt: 12, status: "failed", createdBy: "システム", version: "v2.1.0", note: "Neo4j接続タイムアウトにより失敗" },
  { id: "BK-005", createdAt: "2026-05-30 03:00", kind: "自動", sizeMB: 2.3, classesCnt: 12, mappingsCnt: 11, status: "success", createdBy: "システム", version: "v2.0.5" },
  { id: "BK-004", createdAt: "2026-05-29 10:00", kind: "手動", sizeMB: 2.1, classesCnt: 12, mappingsCnt: 11, status: "success", createdBy: "管理者", version: "v2.0.5", note: "月次メンテナンス前" },
  { id: "BK-003", createdAt: "2026-05-28 03:00", kind: "自動", sizeMB: 2.0, classesCnt: 11, mappingsCnt: 10, status: "success", createdBy: "システム", version: "v2.0.0" },
  { id: "BK-002", createdAt: "2026-05-27 03:00", kind: "自動", sizeMB: 2.0, classesCnt: 11, mappingsCnt: 10, status: "success", createdBy: "システム", version: "v2.0.0" },
  { id: "BK-001", createdAt: "2026-05-26 03:00", kind: "自動", sizeMB: 1.9, classesCnt: 10, mappingsCnt: 9, status: "success", createdBy: "システム", version: "v1.9.0" },
];

const TOTAL_STORAGE_MB = 30;
const usedMB = BACKUPS.reduce((sum, b) => sum + b.sizeMB, 0);

export default function OntologyBackup() {
  const [restoreTarget, setRestoreTarget] = useState<Backup | null>(null);
  const [creating, setCreating] = useState(false);

  const StatusBadge = ({ status }: { status: Backup["status"] }) => {
    if (status === "success")
      return (
        <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200">
          <CheckCircle2 className="w-2.5 h-2.5 mr-1" />成功
        </Badge>
      );
    if (status === "failed")
      return (
        <Badge variant="outline" className="text-[10px] bg-red-50 text-red-700 border-red-200">
          <XCircle className="w-2.5 h-2.5 mr-1" />失敗
        </Badge>
      );
    return (
      <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200">
        <RefreshCcw className="w-2.5 h-2.5 mr-1 animate-spin" />実行中
      </Badge>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <HardDrive className="w-7 h-7 text-primary" />
              オントロジー バックアップ
            </h1>
            <Badge variant="outline" className="font-mono text-xs text-slate-400">P28b</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            オントロジーデータのバックアップ・リストア・エクスポート管理
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs">
            <Download className="w-3.5 h-3.5 mr-1.5" />全バックアップDL
          </Button>
          <Button
            size="sm"
            className="text-xs bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => setCreating(true)}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />今すぐバックアップ
          </Button>
        </div>
      </div>

      {/* Stats + Storage */}
      <div className="grid grid-cols-3 gap-4">
        {/* Storage gauge */}
        <Card className="bg-white border-border shadow-sm col-span-1">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Database className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-semibold text-slate-700">ストレージ使用量</span>
            </div>
            <div className="flex items-end gap-1 mb-2">
              <span className="text-2xl font-bold text-foreground">{usedMB.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground mb-0.5">MB / {TOTAL_STORAGE_MB} MB</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 mb-1">
              <div
                className="bg-blue-500 rounded-full h-2 transition-all"
                style={{ width: `${(usedMB / TOTAL_STORAGE_MB) * 100}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 text-right">
              {((usedMB / TOTAL_STORAGE_MB) * 100).toFixed(0)}% 使用中
            </div>
          </CardContent>
        </Card>

        {/* Quick stats */}
        <Card className="bg-white border-border shadow-sm col-span-2">
          <CardContent className="p-5 grid grid-cols-3 gap-4">
            {[
              { label: "総バックアップ数", value: BACKUPS.length, icon: HardDrive, color: "text-blue-600", bg: "bg-blue-50" },
              { label: "成功", value: BACKUPS.filter((b) => b.status === "success").length, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
              { label: "失敗", value: BACKUPS.filter((b) => b.status === "failed").length, icon: XCircle, color: "text-red-500", bg: "bg-red-50" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${s.bg}`}>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground">{s.label}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Schedule info */}
      <div className="flex items-center gap-4 px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700">
        <Clock className="w-4 h-4 flex-shrink-0" />
        <div>
          <span className="font-semibold">自動バックアップ:</span> 毎日 03:00 JST（保持期間 30日）
        </div>
        <div className="ml-auto flex items-center gap-1 text-blue-500">
          <Calendar className="w-3.5 h-3.5" />次回: 2026-06-03 03:00
        </div>
      </div>

      {/* Backup list */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">バックアップ履歴</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground font-medium border-b border-border text-left">
              <tr>
                <th className="px-5 py-3 text-xs">バックアップID</th>
                <th className="px-5 py-3 text-xs">作成日時</th>
                <th className="px-5 py-3 text-xs">種別</th>
                <th className="px-5 py-3 text-xs">サイズ</th>
                <th className="px-5 py-3 text-xs">クラス / マッピング</th>
                <th className="px-5 py-3 text-xs">バージョン</th>
                <th className="px-5 py-3 text-xs">作成者</th>
                <th className="px-5 py-3 text-xs">状態</th>
                <th className="px-5 py-3 text-xs">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {BACKUPS.map((b) => (
                <tr key={b.id} className={cn("hover:bg-muted/20 transition-colors", b.status === "failed" && "bg-red-50/30")}>
                  <td className="px-5 py-3">
                    <span className="font-mono text-xs font-bold text-slate-700">{b.id}</span>
                    {b === BACKUPS[0] && (
                      <Badge variant="outline" className="ml-2 text-[9px] bg-blue-50 text-blue-600 border-blue-200">最新</Badge>
                    )}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600 whitespace-nowrap">{b.createdAt}</td>
                  <td className="px-5 py-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px]",
                        b.kind === "自動"
                          ? "bg-slate-50 text-slate-600 border-slate-200"
                          : "bg-purple-50 text-purple-700 border-purple-200"
                      )}
                    >
                      {b.kind === "自動" ? <Clock className="w-2.5 h-2.5 mr-1" /> : <User className="w-2.5 h-2.5 mr-1" />}
                      {b.kind}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">{b.sizeMB} MB</td>
                  <td className="px-5 py-3 text-xs text-slate-600">
                    {b.classesCnt} / {b.mappingsCnt}
                  </td>
                  <td className="px-5 py-3">
                    <span className="font-mono text-[10px] text-slate-500">{b.version}</span>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">{b.createdBy}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-col gap-0.5">
                      <StatusBadge status={b.status} />
                      {b.note && (
                        <span className="text-[9px] text-muted-foreground max-w-[160px] leading-tight">{b.note}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    {b.status === "success" && (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 text-[10px] px-2"
                          onClick={() => setRestoreTarget(b)}
                        >
                          <RotateCcw className="w-2.5 h-2.5 mr-1" />復元
                        </Button>
                        <Button variant="outline" size="sm" className="h-6 text-[10px] px-2">
                          <Download className="w-2.5 h-2.5" />
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Restore Confirmation Dialog */}
      <Dialog open={restoreTarget !== null} onOpenChange={(v) => !v && setRestoreTarget(null)}>
        <DialogContent className="max-w-sm bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center gap-2 text-amber-600">
              <RotateCcw className="w-4 h-4" />バックアップから復元
            </DialogTitle>
          </DialogHeader>
          <div className="py-3">
            <p className="text-sm text-slate-700 mb-3">
              以下のバックアップからオントロジーデータを復元します。現在のデータは自動バックアップ（BK-009）で保護されます。
            </p>
            {restoreTarget && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-1">
                <div className="font-mono text-sm font-bold text-amber-700">{restoreTarget.id}</div>
                <div className="text-xs text-amber-600">{restoreTarget.createdAt} — {restoreTarget.version}</div>
                <div className="text-xs text-amber-600">{restoreTarget.classesCnt} クラス / {restoreTarget.mappingsCnt} マッピング</div>
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" className="text-xs" onClick={() => setRestoreTarget(null)}>
              <X className="w-3 h-3 mr-1" />キャンセル
            </Button>
            <Button
              size="sm"
              className="text-xs bg-amber-600 hover:bg-amber-700 text-white"
              onClick={() => setRestoreTarget(null)}
            >
              <RotateCcw className="w-3 h-3 mr-1" />復元実行
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Backup Dialog */}
      <Dialog open={creating} onOpenChange={(v) => !v && setCreating(false)}>
        <DialogContent className="max-w-sm bg-white">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center gap-2 text-blue-600">
              <HardDrive className="w-4 h-4" />今すぐバックアップ作成
            </DialogTitle>
          </DialogHeader>
          <div className="py-3 space-y-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">バックアップ名（任意）</label>
              <input
                className="w-full h-8 rounded-md border border-input bg-background px-3 text-xs"
                placeholder="例: リリース前バックアップ"
              />
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
              現在のオントロジーデータ（14クラス、14マッピング）をバックアップします。
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" className="text-xs" onClick={() => setCreating(false)}>
              <X className="w-3 h-3 mr-1" />キャンセル
            </Button>
            <Button
              size="sm"
              className="text-xs bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => setCreating(false)}
            >
              <HardDrive className="w-3 h-3 mr-1" />バックアップ作成
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
