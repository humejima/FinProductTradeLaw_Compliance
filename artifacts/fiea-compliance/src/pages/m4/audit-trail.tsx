import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClipboardList } from "lucide-react";

const TRAIL = [
  { ts: "2026-06-04 09:15", actor: "System",               event: "V-M4-07 違反検知", detail: "全顧客対象 / Critical" },
  { ts: "2026-06-04 09:20", actor: "compliance@example.jp", event: "違反確認",       detail: "VIO-001 確認済み" },
  { ts: "2026-06-03 14:00", actor: "admin@example.jp",      event: "SWRLルール更新", detail: "V-M4-11 triger条件修正" },
  { ts: "2026-05-22 10:30", actor: "System",               event: "V-M4-02 違反検知", detail: "TX-004 情報遮断なし / Critical" },
  { ts: "2026-05-15 17:00", actor: "compliance@example.jp", event: "是正完了",       detail: "VIO-008 Resolved" },
];

export default function M4AuditTrail() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-violet-500" />
          証跡管理（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          利益相反管理コンプライアンス操作証跡 — 変更・検知・是正の完全履歴
        </p>
      </div>
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">操作証跡</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {TRAIL.map((t, i) => (
              <div key={i} className="px-4 py-3 grid grid-cols-[auto_auto_1fr_auto] gap-4 items-center text-xs">
                <span className="font-mono text-slate-400 w-36">{t.ts}</span>
                <span className="text-slate-500 w-36 truncate">{t.actor}</span>
                <span className="font-semibold text-slate-700">{t.event}</span>
                <span className="text-slate-400 text-[10px]">{t.detail}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
