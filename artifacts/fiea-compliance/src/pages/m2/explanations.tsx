import { useState } from "react";
import { useListM2Explanations } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { FileCheck, FileX, AlertTriangle, ChevronRight } from "lucide-react";

type Filter = "all" | "with" | "without" | "insufficient";

const CHANNEL: Record<string, string> = {
  InPerson: "対面", Phone: "電話", Online: "オンライン", Written: "書面",
};

const LEVEL_BADGE: Record<string, { label: string; cls: string }> = {
  ExplanationEnhanced: { label: "拡充",     cls: "bg-violet-100 text-violet-700 border-violet-200" },
  ExplanationStandard: { label: "標準",     cls: "bg-blue-100 text-blue-700 border-blue-200"       },
};

function ExplBadge({ level }: { level: string | null | undefined }) {
  if (!level) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-red-100 text-red-700 border-red-200">
      <FileX className="w-3 h-3" />なし
    </span>
  );
  const b = LEVEL_BADGE[level];
  if (!b) return <span className="text-[11px] text-slate-400">{level}</span>;
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border", b.cls)}>
      <FileCheck className="w-3 h-3" />{b.label}
    </span>
  );
}

function BoolCell({ val, yes = "済", no = "未" }: { val: boolean | null | undefined; yes?: string; no?: string }) {
  if (val === null || val === undefined)
    return <span className="text-slate-300 text-[11px]">—</span>;
  return val ? (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-green-700">
      <FileCheck className="w-3 h-3" />{yes}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600">
      <FileX className="w-3 h-3" />{no}
    </span>
  );
}

export default function M2Explanations() {
  const { data = [], isLoading } = useListM2Explanations();
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = data.filter((r) => {
    if (filter === "with")        return r.hasExplanationRecord && !r.hasV09;
    if (filter === "without")     return !r.hasExplanationRecord;
    if (filter === "insufficient") return r.hasV09 || (r.hasExplanationRecord && r.comprehensionConfirmed === false);
    return true;
  });

  const counts = {
    all:          data.length,
    with:         data.filter((r) => r.hasExplanationRecord && !r.hasV09).length,
    without:      data.filter((r) => !r.hasExplanationRecord).length,
    insufficient: data.filter((r) => r.hasV09 || (r.hasExplanationRecord && r.comprehensionConfirmed === false)).length,
  };

  const TABS: { key: Filter; label: string; color: string }[] = [
    { key: "all",          label: `全件 (${counts.all})`,         color: "text-slate-600"  },
    { key: "with",         label: `記録あり (${counts.with})`,     color: "text-green-700"  },
    { key: "without",      label: `記録なし (${counts.without})`,  color: "text-red-700"    },
    { key: "insufficient", label: `不十分 (${counts.insufficient})`, color: "text-amber-700" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">説明記録一覧</h1>
        <p className="text-sm text-slate-500 mt-1">
          fsa:ExplanationRecord — SolicitationRecord と 1:1 結合ビュー（第40条の2 / 第37条の3）
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-[12px] font-semibold border transition-all",
              filter === t.key
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-slate-400 text-sm">読込中…</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {["勧誘日", "勧誘ID", "顧客名", "商品名", "チャネル", "説明水準", "書面交付", "理解確認", "V-M2-01", "V-M2-02", "状態"].map((h) => (
                    <th key={h} className="px-3 py-2.5 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((r) => (
                  <tr key={r.id} className={cn("hover:bg-slate-50 transition-colors", (!r.hasExplanationRecord || r.hasV08 || r.hasV09) && "bg-red-50/30")}>
                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{r.solicitationDate}</td>
                    <td className="px-3 py-2.5 font-mono text-slate-600 whitespace-nowrap">{r.solicitationId}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-800 whitespace-nowrap">{r.customerName}</td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[140px] truncate">{r.instrumentName}</td>
                    <td className="px-3 py-2.5 text-slate-500">{CHANNEL[r.channel] ?? r.channel}</td>
                    <td className="px-3 py-2.5"><ExplBadge level={r.explanationLevel} /></td>
                    <td className="px-3 py-2.5"><BoolCell val={r.documentDelivered} yes="交付済" no="未交付" /></td>
                    <td className="px-3 py-2.5"><BoolCell val={r.comprehensionConfirmed} yes="確認済" no="未確認" /></td>
                    <td className="px-3 py-2.5">
                      {r.hasV08 ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-100 text-red-700">
                          <AlertTriangle className="w-3 h-3" />V-08
                        </span>
                      ) : <span className="text-slate-300 text-[11px]">—</span>}
                    </td>
                    <td className="px-3 py-2.5">
                      {r.hasV09 ? (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-700">
                          <AlertTriangle className="w-3 h-3" />V-09
                        </span>
                      ) : <span className="text-slate-300 text-[11px]">—</span>}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                        r.solicitationStatus === "Compliant"
                          ? "bg-green-100 text-green-700 border-green-200"
                          : "bg-orange-100 text-orange-700 border-orange-200")}>
                        {r.solicitationStatus === "Compliant" ? "適合" : "違反検知"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="p-8 text-center text-slate-400 text-sm">該当データなし</div>
            )}
          </div>
        )}
      </div>

      {/* FIBO note */}
      <div className="flex items-start gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-[11px] text-blue-700">
        <ChevronRight className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
        <span>
          <strong>fsa:ExplanationRecord</strong> は M2固有エンティティ。
          Customer・Instrument・SolicitationRecord・Violation は M1 と同一ストアを参照（FIBO共用）。
        </span>
      </div>
    </div>
  );
}
