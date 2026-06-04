import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const CASES = [
  { id: "CASE-M4-001", title: "自己取引（TX-001）利益相反案件", violations: ["VIO-002", "VIO-003", "VIO-006", "VIO-007"], priority: "Critical", status: "InProgress", assignee: "コンプライアンス部" },
  { id: "CASE-M4-002", title: "情報遮断未実施（TX-004）案件",   violations: ["VIO-004", "VIO-005"],                       priority: "Critical", status: "Open",       assignee: "法務部" },
  { id: "CASE-M4-003", title: "グループIPO優遇配分（TX-002）案件", violations: ["VIO-008", "VIO-009"],                    priority: "High",     status: "Resolved",  assignee: "コンプライアンス部" },
  { id: "CASE-M4-004", title: "利益相反管理規程未整備",          violations: ["VIO-001"],                                  priority: "Critical", status: "InProgress", assignee: "経営企画部" },
];

const PRI_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
};
const PRI_JP: Record<string, string> = { Critical: "重大", High: "高" };

const STA_CLS: Record<string, string> = {
  Open:       "bg-red-50 text-red-600 border-red-200",
  InProgress: "bg-amber-50 text-amber-700 border-amber-200",
  Resolved:   "bg-green-50 text-green-700 border-green-200",
};
const STA_JP: Record<string, string> = { Open: "未対応", InProgress: "対応中", Resolved: "解決済" };

export default function M4Cases() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FolderOpen className="w-6 h-6 text-violet-500" />
          案件管理（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          利益相反違反案件の管理 — 複数違反をまとめた案件単位での対応追跡
        </p>
      </div>
      <div className="space-y-3">
        {CASES.map((c) => (
          <Card key={c.id} className="bg-white border-border shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3 mb-2 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-mono text-[10px] text-slate-400">{c.id}</span>
                    <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", PRI_CLS[c.priority] ?? "bg-slate-100 text-slate-600 border-slate-200")}>
                      {PRI_JP[c.priority] ?? c.priority}
                    </span>
                    <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", STA_CLS[c.status])}>
                      {STA_JP[c.status]}
                    </span>
                  </div>
                  <div className="font-semibold text-sm text-slate-700">{c.title}</div>
                </div>
                <div className="text-xs text-slate-400 flex-shrink-0">担当: {c.assignee}</div>
              </div>
              <div className="flex flex-wrap gap-1">
                {c.violations.map((v) => (
                  <span key={v} className="font-mono text-[9px] bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.5 rounded">{v}</span>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
