import { useListM2Explanations, useListM2Violations } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { FileCheck, FileX, AlertTriangle, BookOpen } from "lucide-react";

const MONTHS = ["2026-03", "2026-04", "2026-05", "2026-06"];

function pct(n: number, d: number) {
  if (d === 0) return "—";
  return `${Math.round((n / d) * 100)}%`;
}

function PctBadge({ val, total }: { val: number; total: number }) {
  const p = total > 0 ? Math.round((val / total) * 100) : 0;
  const cls = p >= 90 ? "bg-green-100 text-green-700 border-green-200"
    : p >= 70 ? "bg-amber-100 text-amber-700 border-amber-200"
    : "bg-red-100 text-red-700 border-red-200";
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border tabular-nums", cls)}>
      {pct(val, total)}
    </span>
  );
}

export default function M2Audit() {
  const { data: expList = [], isLoading: loadExp } = useListM2Explanations();
  const { data: vioList = [], isLoading: loadVio } = useListM2Violations();
  const isLoading = loadExp || loadVio;

  // Build per-month stats from explanation list
  const monthStats = MONTHS.map((m) => {
    const inMonth = expList.filter((r) => r.solicitationDate.startsWith(m));
    const total = inMonth.length;
    const withRec = inMonth.filter((r) => r.hasExplanationRecord).length;
    const docDel = inMonth.filter((r) => r.documentDelivered === true).length;
    const comp = inMonth.filter((r) => r.comprehensionConfirmed === true).length;
    const v08 = inMonth.filter((r) => r.hasV08).length;
    const v09 = inMonth.filter((r) => r.hasV09).length;
    return { m, total, withRec, docDel, comp, v08, v09 };
  });

  // Article-level compliance
  const totalSol = expList.length;
  const withRecord = expList.filter((r) => r.hasExplanationRecord).length;
  const docDelivered = expList.filter((r) => r.documentDelivered === true).length;
  const comprehension = expList.filter((r) => r.comprehensionConfirmed === true).length;
  const v08Open = vioList.filter((v) => v.ruleId === "V-M2-01" && v.status !== "Resolved").length;
  const v09Open = vioList.filter((v) => v.ruleId === "V-M2-02" && v.status !== "Resolved").length;

  const ARTICLES = [
    {
      label: "第37条の3",
      title: "契約締結前書面の交付義務",
      val: docDelivered, total: withRecord,
      icon: FileCheck, colorOk: "text-green-700", colorBad: "text-red-700",
      border: "border-l-blue-500",
    },
    {
      label: "第40条の2",
      title: "説明義務（説明記録保存）",
      val: withRecord, total: totalSol,
      icon: BookOpen, colorOk: "text-green-700", colorBad: "text-red-700",
      border: "border-l-violet-500",
    },
    {
      label: "内閣府令117条",
      title: "高齢顧客理解度確認",
      val: comprehension, total: withRecord,
      icon: FileCheck, colorOk: "text-green-700", colorBad: "text-red-700",
      border: "border-l-amber-500",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">第40条の2 監査レポート</h1>
        <p className="text-sm text-slate-500 mt-1">説明義務コンプライアンス集計 ／ 月次サマリー（M2 violationStore・explanationRecordStore）</p>
      </div>

      {/* Violation summary */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "説明カバレッジ率",  val: pct(withRecord, totalSol),    icon: FileCheck, cls: "bg-blue-50 border-blue-200 text-blue-700"   },
          { label: "書面交付率（第37条の3）",  val: pct(docDelivered, withRecord), icon: FileCheck, cls: "bg-green-50 border-green-200 text-green-700"  },
          { label: "未是正 V-08件数",   val: v08Open,                       icon: FileX,     cls: "bg-red-50 border-red-200 text-red-700"       },
          { label: "未是正 V-09件数",   val: v09Open,                       icon: AlertTriangle, cls: "bg-amber-50 border-amber-200 text-amber-700" },
        ].map((c) => (
          <div key={c.label} className={cn("rounded-xl border p-4 flex items-center gap-3", c.cls)}>
            <c.icon className="w-5 h-5 flex-shrink-0 opacity-70" />
            <div>
              <div className="text-[10px] font-semibold uppercase">{c.label}</div>
              <div className="text-2xl font-bold tabular-nums">{isLoading ? "—" : c.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Article compliance */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">条文別コンプライアンス状況</h2>
        <div className="space-y-3">
          {ARTICLES.map((art) => {
            const p = art.total > 0 ? Math.round((art.val / art.total) * 100) : 0;
            return (
              <div key={art.label} className={cn("flex items-center gap-4 p-3 rounded-lg border-l-4 bg-slate-50", art.border)}>
                <art.icon className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-bold text-slate-600">{art.label}</span>
                    <span className="text-[12px] font-semibold text-slate-700">{art.title}</span>
                  </div>
                  <div className="mt-1.5 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all", p >= 80 ? "bg-green-500" : p >= 60 ? "bg-amber-500" : "bg-red-500")}
                      style={{ width: isLoading ? "0%" : `${p}%` }}
                    />
                  </div>
                </div>
                <div className="text-right flex-shrink-0 w-20">
                  {isLoading ? <span className="text-slate-400 text-sm">—</span> : (
                    <>
                      <PctBadge val={art.val} total={art.total} />
                      <div className="text-[10px] text-slate-400 mt-0.5">{art.val} / {art.total} 件</div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monthly table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">月次コンプライアンス推移</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {["月", "勧誘件数", "説明記録率（第40条の2）", "書面交付率（第37条の3）", "理解確認率（府令117条）", "V-M2-01", "V-M2-02"].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">読込中…</td></tr>
              ) : monthStats.map((row) => (
                <tr key={row.m} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-slate-700">{row.m}</td>
                  <td className="px-4 py-3 text-slate-600 tabular-nums">{row.total}</td>
                  <td className="px-4 py-3"><PctBadge val={row.withRec} total={row.total} /></td>
                  <td className="px-4 py-3"><PctBadge val={row.docDel} total={row.withRec} /></td>
                  <td className="px-4 py-3"><PctBadge val={row.comp} total={row.withRec} /></td>
                  <td className="px-4 py-3">
                    {row.v08 > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                        <AlertTriangle className="w-3 h-3" />{row.v08}
                      </span>
                    ) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    {row.v09 > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">
                        <AlertTriangle className="w-3 h-3" />{row.v09}
                      </span>
                    ) : <span className="text-slate-300">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
