import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const VIOLATIONS = [
  { id: "VIO-001", ruleId: "V-M4-07", txId: null,    customer: "全顧客",  code: "VC07-COI-POLICY-NOT-ESTABLISHED",      severity: "Critical", status: "Open",     date: "2026-05-10", action: "ActionEstablishCOIPolicy" },
  { id: "VIO-002", ruleId: "V-M4-01", txId: "TX-001", customer: "法人A",  code: "VC01-CONFLICT-NOT-IDENTIFIED",         severity: "Critical", status: "InReview", date: "2026-05-12", action: "ActionIdentifyAndRecord" },
  { id: "VIO-003", ruleId: "V-M4-04", txId: "TX-001", customer: "法人A",  code: "VC04-SELF-DEALING-NO-CONSENT",        severity: "Critical", status: "InReview", date: "2026-05-12", action: "ActionObtainCustomerConsent" },
  { id: "VIO-004", ruleId: "V-M4-02", txId: "TX-004", customer: "個人D",  code: "VC02-INFORMATION-BARRIER-MISSING",    severity: "Critical", status: "Open",     date: "2026-05-22", action: "ActionEstablishInformationBarrier" },
  { id: "VIO-005", ruleId: "V-M4-04", txId: "TX-004", customer: "個人D",  code: "VC04-SELF-DEALING-NO-CONSENT",        severity: "Critical", status: "Open",     date: "2026-05-22", action: "ActionObtainCustomerConsent" },
  { id: "VIO-006", ruleId: "V-M4-03", txId: "TX-001", customer: "法人A",  code: "VC03-CONFLICT-NOT-DISCLOSED",         severity: "High",     status: "InReview", date: "2026-05-12", action: "ActionDiscloseConflict" },
  { id: "VIO-007", ruleId: "V-M4-08", txId: "TX-001", customer: "法人A",  code: "VC08-FIDUCIARY-DUTY-VIOLATION",       severity: "High",     status: "InReview", date: "2026-05-12", action: "ActionReviewFiduciaryObligations" },
  { id: "VIO-008", ruleId: "V-M4-05", txId: "TX-002", customer: "個人B",  code: "VC05-GROUP-TX-CUSTOMER-DISADVANTAGE", severity: "High",     status: "Resolved", date: "2026-05-15", action: "ActionReviewGroupTransactionTerms" },
  { id: "VIO-009", ruleId: "V-M4-12", txId: "TX-002", customer: "個人B",  code: "VC12-PREFERENTIAL-IPO-ALLOCATION",    severity: "High",     status: "Resolved", date: "2026-05-15", action: "ActionReviewIPOAllocationPolicy" },
  { id: "VIO-010", ruleId: "V-M4-10", txId: "TX-003", customer: "法人C",  code: "VC10-RECORD-RETENTION-DEFICIENCY",    severity: "Medium",   status: "InReview", date: "2026-05-20", action: "ActionEnsureRecordRetention" },
  { id: "VIO-011", ruleId: "V-M4-11", txId: "TX-003", customer: "法人C",  code: "VC11-DISCLOSURE-ONLY-NO-MITIGATION",  severity: "Medium",   status: "Open",     date: "2026-05-20", action: "ActionApplyMitigationMeasure" },
];

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};
const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };
const STATUS_CLS: Record<string, string> = {
  Open:     "bg-red-50 text-red-600 border-red-200",
  InReview: "bg-amber-50 text-amber-700 border-amber-200",
  Resolved: "bg-green-50 text-green-700 border-green-200",
};
const STATUS_JP: Record<string, string> = { Open: "未対応", InReview: "審査中", Resolved: "解決済" };

export default function M4Violations() {
  const critCount = VIOLATIONS.filter((v) => v.severity === "Critical").length;
  const highCount = VIOLATIONS.filter((v) => v.severity === "High").length;
  const medCount  = VIOLATIONS.filter((v) => v.severity === "Medium").length;
  const openCount = VIOLATIONS.filter((v) => v.status === "Open").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-violet-500" />
          利益相反違反一覧（M4）
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          fsa:ConflictOfInterestViolation — V-M4-01〜V-M4-12で検知した利益相反管理違反の一覧
        </p>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "重大", value: critCount, cls: "bg-red-50 border-red-200 text-red-700" },
          { label: "高",   value: highCount, cls: "bg-orange-50 border-orange-200 text-orange-700" },
          { label: "中",   value: medCount,  cls: "bg-amber-50 border-amber-200 text-amber-700" },
          { label: "未対応", value: openCount, cls: "bg-slate-50 border-slate-200 text-slate-700" },
        ].map((k) => (
          <Card key={k.label} className={`border shadow-sm ${k.cls}`}>
            <CardContent className="p-3 text-center">
              <div className="text-2xl font-bold">{k.value}</div>
              <div className="text-[11px] mt-0.5">{k.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="pb-2 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">違反一覧</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="px-3 py-2 text-left font-semibold text-slate-500">違反ID</th>
                  <th className="px-3 py-2 text-left font-semibold text-slate-500">ルール</th>
                  <th className="px-3 py-2 text-left font-semibold text-slate-500">取引ID</th>
                  <th className="px-3 py-2 text-left font-semibold text-slate-500">顧客</th>
                  <th className="px-3 py-2 text-left font-semibold text-slate-500">違反コード</th>
                  <th className="px-3 py-2 text-left font-semibold text-slate-500">重篤度</th>
                  <th className="px-3 py-2 text-left font-semibold text-slate-500">ステータス</th>
                  <th className="px-3 py-2 text-left font-semibold text-slate-500">検知日</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {VIOLATIONS.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono text-slate-600">{v.id}</td>
                    <td className="px-3 py-2">
                      <span className="font-mono text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded border border-red-200">
                        {v.ruleId}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-400">{v.txId ?? "—"}</td>
                    <td className="px-3 py-2 text-slate-700">{v.customer}</td>
                    <td className="px-3 py-2 font-mono text-[9px] text-slate-500">{v.code}</td>
                    <td className="px-3 py-2">
                      <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", SEV_CLS[v.severity])}>
                        {SEV_JP[v.severity]}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", STATUS_CLS[v.status])}>
                        {STATUS_JP[v.status]}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-[10px] text-slate-400">{v.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
