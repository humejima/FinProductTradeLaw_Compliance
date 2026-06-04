import { useListM2Violations } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { AlertTriangle, FileX } from "lucide-react";

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};

const STATUS_CLS: Record<string, string> = {
  Open:     "bg-red-50 text-red-700 border-red-200",
  InReview: "bg-blue-50 text-blue-700 border-blue-200",
  Resolved: "bg-green-50 text-green-700 border-green-200",
  Escalated:"bg-violet-50 text-violet-700 border-violet-200",
};
const STATUS_LABEL: Record<string, string> = {
  Open: "未対応", InReview: "審査中", Resolved: "是正済", Escalated: "エスカレ",
};

const RULE_META: Record<string, { label: string; article: string; color: string }> = {
  "V-M2-01": {
    label: "V-M2-01 説明記録なし",
    article: "第40条の2 / 第37条の3",
    color: "bg-red-50 border-red-300",
  },
  "V-M2-02": {
    label: "V-M2-02 説明不十分",
    article: "第40条の2 / 内閣府令117条",
    color: "bg-amber-50 border-amber-300",
  },
};

export default function M2Violations() {
  const { data = [], isLoading } = useListM2Violations();

  const v08 = data.filter((v) => v.ruleId === "V-M2-01");
  const v09 = data.filter((v) => v.ruleId === "V-M2-02");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">説明義務違反一覧</h1>
        <p className="text-sm text-slate-500 mt-1">V-08（説明記録なし）・V-09（説明不十分）— M1 violationStore 共用・M2フィルター適用</p>
      </div>

      {/* Summary badges */}
      <div className="flex gap-3">
        {["V-M2-01", "V-M2-02"].map((rule) => {
          const items = rule === "V-M2-01" ? v08 : v09;
          const meta = RULE_META[rule];
          const open = items.filter((v) => v.status !== "Resolved").length;
          return (
            <div key={rule} className={cn("flex items-center gap-3 px-4 py-3 rounded-xl border-2", meta.color)}>
              <AlertTriangle className="w-5 h-5 text-slate-500 flex-shrink-0" />
              <div>
                <div className="text-[11px] font-bold text-slate-700">{meta.label}</div>
                <div className="text-[10px] text-slate-500">{meta.article}</div>
              </div>
              <div className="ml-2 text-right">
                <div className="text-lg font-bold text-slate-800 tabular-nums">{items.length}</div>
                <div className="text-[10px] text-slate-500">未是正 {open}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-slate-400 text-sm">読込中…</div>
        ) : data.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm flex flex-col items-center gap-2">
            <FileX className="w-8 h-8 text-slate-200" />
            説明義務違反（V-M2-01/V-09）は検出されていません
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {["重篤度", "ルール", "顧客名", "商品名", "検知日", "根拠条文", "必要措置", "状態"].map((h) => (
                    <th key={h} className="px-3 py-2.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3 py-3">
                      <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                        SEV_CLS[v.severity] ?? "bg-slate-100 text-slate-600 border-slate-200")}>
                        {v.severity}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-700">{v.ruleId}</span>
                        <span className="text-[10px] text-slate-400">{v.ruleName}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-medium text-slate-800">{v.customerName}</td>
                    <td className="px-3 py-3 text-slate-600 max-w-[120px] truncate">{v.instrumentName}</td>
                    <td className="px-3 py-3 text-slate-500 whitespace-nowrap">{v.detectedAt.slice(0, 10)}</td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                        {v.legalBasis}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-slate-600 max-w-[130px] truncate">{v.requiredAction}</td>
                    <td className="px-3 py-3">
                      <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                        STATUS_CLS[v.status] ?? "bg-slate-50 text-slate-500 border-slate-200")}>
                        {STATUS_LABEL[v.status] ?? v.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
