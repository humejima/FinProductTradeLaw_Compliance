import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

const EXCEPTIONS = [
  { id: "EXC-M4-001", ruleId: "V-M4-03", reason: "顧客が書面による承認済みのため開示義務を例外承認", approver: "CRO", date: "2026-05-16", status: "承認済" },
  { id: "EXC-M4-002", ruleId: "V-M4-11", reason: "規制当局指導による暫定的緩和措置（3ヶ月以内に措置実施予定）", approver: "CEO", date: "2026-05-21", status: "審査中" },
];

export default function M4Exceptions() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-violet-500" />
          例外承認（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          利益相反管理ルールの例外承認一覧 — 合理的理由がある場合の承認管理
        </p>
      </div>
      <div className="space-y-3">
        {EXCEPTIONS.map((e) => (
          <Card key={e.id} className="bg-white border-border shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <span className="font-mono text-xs text-slate-500">{e.id}</span>
                <span className="font-mono text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded border border-red-200">{e.ruleId}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${e.status === "承認済" ? "bg-green-100 text-green-700 border-green-200" : "bg-amber-100 text-amber-700 border-amber-200"}`}>{e.status}</span>
                <span className="text-slate-400 text-xs ml-auto">{e.date}</span>
              </div>
              <p className="text-xs text-slate-600">{e.reason}</p>
              <p className="text-[10px] text-slate-400 mt-1">承認者: {e.approver}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
