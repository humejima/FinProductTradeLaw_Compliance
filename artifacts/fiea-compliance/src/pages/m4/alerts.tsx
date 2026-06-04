import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";

const ALERTS = [
  { id: "ALT-M4-001", severity: "Critical", message: "VC07: 利益相反管理規程が未整備です。至急整備が必要です。", date: "2026-06-04", status: "未対応" },
  { id: "ALT-M4-002", severity: "Critical", message: "VC04: TX-001 — 自己取引で同意未取得のまま実施されています。", date: "2026-06-04", status: "審査中" },
  { id: "ALT-M4-003", severity: "Critical", message: "VC02: TX-004 — 情報遮断措置が設置されていません。", date: "2026-05-22", status: "未対応" },
  { id: "ALT-M4-004", severity: "High",     message: "VC03: TX-001 — 顧客への利益相反開示が未実施です。", date: "2026-06-04", status: "審査中" },
  { id: "ALT-M4-005", severity: "Medium",   message: "VC10: TX-003 — 利益相反記録の5年保存要件が未設定です。", date: "2026-05-20", status: "審査中" },
];

const SEV_CLS: Record<string, string> = {
  Critical: "border-l-4 border-l-red-500 bg-red-50",
  High:     "border-l-4 border-l-orange-500 bg-orange-50",
  Medium:   "border-l-4 border-l-amber-500 bg-amber-50",
};
const SEV_BADGE: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

export default function M4Alerts() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Bell className="w-6 h-6 text-violet-500" />
          アラート管理（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          利益相反違反の自動アラート — 重篤度別・対応状況の管理
        </p>
      </div>
      <div className="space-y-3">
        {ALERTS.map((a) => (
          <div key={a.id} className={cn("rounded-lg p-4 border border-slate-200", SEV_CLS[a.severity])}>
            <div className="flex items-center justify-between gap-3 mb-1 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-slate-500">{a.id}</span>
                <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", SEV_BADGE[a.severity])}>
                  {SEV_JP[a.severity]}
                </span>
              </div>
              <span className="text-[10px] text-slate-400">{a.date}</span>
            </div>
            <p className="text-sm text-slate-700">{a.message}</p>
            <div className="mt-1 text-[10px] text-slate-400">{a.status}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
