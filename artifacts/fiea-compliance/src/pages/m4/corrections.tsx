import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const CORRECTIONS = [
  { id: "COR-M4-001", violId: "VIO-001", action: "ActionEstablishCOIPolicy",           title: "利益相反管理規程の策定・整備",          status: "InProgress", due: "2026-06-30" },
  { id: "COR-M4-002", violId: "VIO-002", action: "ActionIdentifyAndRecord",             title: "TX-001の利益相反識別日の記録",          status: "InProgress", due: "2026-06-10" },
  { id: "COR-M4-003", violId: "VIO-003", action: "ActionObtainCustomerConsent",         title: "法人Aへの遡及同意取得または取引取消",   status: "Open",       due: "2026-06-07" },
  { id: "COR-M4-004", violId: "VIO-004", action: "ActionEstablishInformationBarrier",   title: "TX-004取引部門の情報遮断措置設置",      status: "Open",       due: "2026-06-07" },
  { id: "COR-M4-005", violId: "VIO-008", action: "ActionReviewGroupTransactionTerms",   title: "グループ取引条件の見直し（IPO配分）",   status: "Resolved",   due: "2026-05-20" },
];

const STATUS_CLS: Record<string, string> = {
  Open:       "bg-red-50 text-red-600 border-red-200",
  InProgress: "bg-amber-50 text-amber-700 border-amber-200",
  Resolved:   "bg-green-50 text-green-700 border-green-200",
};
const STATUS_JP: Record<string, string> = { Open: "未着手", InProgress: "対応中", Resolved: "完了" };

export default function M4Corrections() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Wrench className="w-6 h-6 text-violet-500" />
          是正措置（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          利益相反違反に対する是正措置の一覧・進捗管理
        </p>
      </div>
      <div className="space-y-3">
        {CORRECTIONS.map((c) => (
          <Card key={c.id} className="bg-white border-border shadow-sm">
            <CardContent className="p-4 flex items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-mono text-[10px] text-slate-400">{c.id}</span>
                  <span className="font-mono text-[10px] text-slate-500">← {c.violId}</span>
                  <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", STATUS_CLS[c.status])}>
                    {STATUS_JP[c.status]}
                  </span>
                </div>
                <div className="font-semibold text-sm text-slate-700 mb-1">{c.title}</div>
                <code className="text-[9px] text-violet-600 font-mono">{c.action}</code>
              </div>
              <div className="text-xs text-slate-400 flex-shrink-0">期限: {c.due}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
