import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Radar, Search, AlertTriangle, ShieldAlert, Info, FileX } from "lucide-react";
import { cn } from "@/lib/utils";

const SEV_STYLE: Record<string, string> = {
  High:   "bg-orange-50 text-orange-700 border-orange-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low:    "bg-slate-50 text-slate-600 border-slate-200",
};

const DETECTIONS = [
  { id: "M2-VIO-0031", ruleId: "V-M2-01", ruleName: "説明記録なし",                customer: "C-009234", instrument: "PROD-NKI-001", severity: "High",   status: "Open",     detectedAt: "2026-06-04T15:00:01Z" },
  { id: "M2-VIO-0032", ruleId: "V-M2-02", ruleName: "低知識×複雑商品×標準説明",    customer: "C-022108", instrument: "PROD-FCD-031", severity: "Medium", status: "Open",     detectedAt: "2026-06-04T15:00:01Z" },
  { id: "M2-VIO-0033", ruleId: "V-M2-01", ruleName: "説明記録なし",                customer: "C-018421", instrument: "PROD-OPT-007", severity: "High",   status: "Open",     detectedAt: "2026-06-04T14:00:02Z" },
  { id: "M2-VIO-0030", ruleId: "V-M2-02", ruleName: "低知識×複雑商品×標準説明",    customer: "C-004411", instrument: "PROD-ETF-LEV", severity: "Medium", status: "Resolved", detectedAt: "2026-06-04T13:00:01Z" },
  { id: "M2-VIO-0029", ruleId: "V-M2-01", ruleName: "説明記録なし",                customer: "C-031052", instrument: "PROD-EM-BND", severity: "High",   status: "Resolved", detectedAt: "2026-06-04T12:00:02Z" },
  { id: "M2-VIO-0028", ruleId: "V-M2-02", ruleName: "低知識×複雑商品×標準説明",    customer: "C-011203", instrument: "PROD-NKI-005", severity: "Medium", status: "Open",     detectedAt: "2026-06-03T15:00:01Z" },
  { id: "M2-VIO-0027", ruleId: "V-M2-01", ruleName: "説明記録なし",                customer: "C-055019", instrument: "PROD-STR-999", severity: "High",   status: "Open",     detectedAt: "2026-06-03T14:00:01Z" },
  { id: "M2-VIO-0026", ruleId: "V-M2-02", ruleName: "低知識×複雑商品×標準説明",    customer: "C-092411", instrument: "PROD-NKI-002", severity: "Medium", status: "Resolved", detectedAt: "2026-06-03T12:00:02Z" },
];

export default function M2InferenceDetections() {
  const [search, setSearch] = useState("");
  const [filterSev, setFilterSev] = useState<string | null>(null);
  const [filterRule, setFilterRule] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return DETECTIONS.filter((v) => {
      const mQ = !q || v.id.toLowerCase().includes(q) || v.ruleId.toLowerCase().includes(q) || v.customer.toLowerCase().includes(q);
      const mS = !filterSev || v.severity === filterSev;
      const mR = !filterRule || v.ruleId === filterRule;
      return mQ && mS && mR;
    });
  }, [search, filterSev, filterRule]);

  const sevCounts = {
    High:   DETECTIONS.filter((v) => v.severity === "High").length,
    Medium: DETECTIONS.filter((v) => v.severity === "Medium").length,
  };
  const ruleCounts = {
    "V-M2-01": DETECTIONS.filter((v) => v.ruleId === "V-M2-01").length,
    "V-M2-02": DETECTIONS.filter((v) => v.ruleId === "V-M2-02").length,
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-1">
          <Radar className="w-6 h-6 text-blue-600" /> M2 検知一覧
        </h1>
        <p className="text-sm text-slate-500">説明義務V-Rule（V-08/V-09）が検知した説明義務問題の一覧</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "総検知数",    value: DETECTIONS.length, icon: Radar,       color: "text-blue-600",  bg: "bg-blue-50" },
          { label: "V-08 検知",  value: ruleCounts["V-M2-01"],  icon: FileX,       color: "text-red-600",   bg: "bg-red-50" },
          { label: "V-09 検知",  value: ruleCounts["V-M2-02"],  icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-50" },
          { label: "Medium",    value: sevCounts.Medium,    icon: Info,        color: "text-amber-600", bg: "bg-amber-50" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-border rounded-lg p-3 flex items-center gap-3 shadow-sm">
            <div className={`p-2 rounded-lg ${s.bg}`}><s.icon className={`w-4 h-4 ${s.color}`} /></div>
            <div>
              <p className="text-xl font-bold">{s.value}</p>
              <p className="text-[10px] text-slate-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-border rounded-lg shadow-sm overflow-hidden">
        <div className="p-3 border-b border-border flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[180px] max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="違反ID・ルール・顧客IDで検索..." className="pl-8 h-7 text-xs" />
          </div>
          <div className="flex gap-1">
            {([null, "High", "Medium"] as const).map((s) => (
              <button key={s ?? "all"} onClick={() => setFilterSev(s)}
                className={cn("px-2.5 py-1 rounded text-[11px] font-medium border transition-colors",
                  filterSev === s ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}>
                {s ?? "全件"}
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            {([null, "V-M2-01", "V-M2-02"] as const).map((r) => (
              <button key={r ?? "all-r"} onClick={() => setFilterRule(r)}
                className={cn("px-2.5 py-1 rounded text-[11px] font-medium border transition-colors font-mono",
                  filterRule === r ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}>
                {r ?? "全ルール"}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-400 ml-auto">{filtered.length} / {DETECTIONS.length} 件</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-400 text-xs font-medium border-b border-border text-left">
              <tr>
                <th className="px-4 py-2.5">違反ID</th>
                <th className="px-4 py-2.5">発火ルール</th>
                <th className="px-4 py-2.5">顧客ID</th>
                <th className="px-4 py-2.5">金融商品</th>
                <th className="px-4 py-2.5">深刻度</th>
                <th className="px-4 py-2.5">検知日時</th>
                <th className="px-4 py-2.5">状態</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-2.5 font-mono text-xs font-bold text-blue-700">{v.id}</td>
                  <td className="px-4 py-2.5">
                    <span className="font-mono text-xs font-semibold text-slate-700">{v.ruleId}</span>
                    <div className="text-[9px] text-slate-400">{v.ruleName}</div>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs">{v.customer}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-500">{v.instrument}</td>
                  <td className="px-4 py-2.5">
                    <Badge variant="outline" className={cn("text-[9px]", SEV_STYLE[v.severity] ?? "")}>
                      {v.severity}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-400">
                    {new Date(v.detectedAt).toLocaleString("ja-JP")}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant="outline" className={cn("text-[9px]",
                      v.status === "Open"     ? "bg-red-50 text-red-600 border-red-200" :
                      v.status === "Resolved" ? "bg-green-50 text-green-700 border-green-200" :
                                                "bg-slate-50 text-slate-500 border-slate-200")}>
                      {v.status}
                    </Badge>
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
