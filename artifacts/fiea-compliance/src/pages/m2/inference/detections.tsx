import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Radar, Search, AlertTriangle, ShieldAlert, Info, FileX } from "lucide-react";
import { cn } from "@/lib/utils";

const SEV_STYLE: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-300",
  High:     "bg-orange-50 text-orange-700 border-orange-200",
  Medium:   "bg-amber-50 text-amber-700 border-amber-200",
};

const SEV_JP: Record<string, string> = { Critical: "重大", High: "高", Medium: "中" };

const DETECTIONS = [
  { id: "M2-VIO-0033", ruleId: "V-M2-02", ruleName: "契約前書面の未提供・期限切れ",       customer: "C-009234", instrument: "PROD-NKI-001", severity: "Critical", status: "Open",     detectedAt: "2026-06-04T15:00:01Z" },
  { id: "M2-VIO-0032", ruleId: "V-M2-05", ruleName: "実質的説明義務違反（説明未実施）",    customer: "C-004411", instrument: "PROD-ETF-LEV", severity: "Critical", status: "Open",     detectedAt: "2026-06-04T15:00:01Z" },
  { id: "M2-VIO-0031", ruleId: "V-M2-06", ruleName: "強化説明不足（低知識×複雑商品）",    customer: "C-022108", instrument: "PROD-FCD-031", severity: "High",     status: "Open",     detectedAt: "2026-06-04T14:00:02Z" },
  { id: "M2-VIO-0030", ruleId: "V-M2-01", ruleName: "取引開始前書面の未交付",              customer: "C-018421", instrument: "PROD-OPT-007", severity: "High",     status: "Open",     detectedAt: "2026-06-04T14:00:02Z" },
  { id: "M2-VIO-0029", ruleId: "V-M2-08", ruleName: "確認書の未取得（仕組み債・複雑投信）",customer: "C-031052", instrument: "PROD-NKI-002", severity: "High",     status: "Resolved", detectedAt: "2026-06-04T13:00:01Z" },
  { id: "M2-VIO-0028", ruleId: "V-M2-07", ruleName: "高齢者向け強化説明の未実施・不足",   customer: "C-088712", instrument: "PROD-STR-021", severity: "High",     status: "Open",     detectedAt: "2026-06-04T12:00:02Z" },
  { id: "M2-VIO-0027", ruleId: "V-M2-03", ruleName: "契約前書面の必須記載項目欠如",        customer: "C-011203", instrument: "PROD-NKI-005", severity: "Critical", status: "Resolved", detectedAt: "2026-06-03T15:00:01Z" },
  { id: "M2-VIO-0026", ruleId: "V-M2-09", ruleName: "契約締結時書面の未交付",              customer: "C-055019", instrument: "PROD-EM-BND", severity: "High",     status: "Open",     detectedAt: "2026-06-03T14:00:01Z" },
  { id: "M2-VIO-0025", ruleId: "V-M2-10", ruleName: "契約締結時書面の遅延交付",            customer: "C-092411", instrument: "PROD-NKI-002", severity: "Medium",   status: "Resolved", detectedAt: "2026-06-03T12:00:02Z" },
  { id: "M2-VIO-0024", ruleId: "V-M2-11", ruleName: "特定投資家除外要件の未充足",          customer: "C-007831", instrument: "PROD-FCD-045", severity: "High",     status: "Open",     detectedAt: "2026-06-03T10:00:01Z" },
];

// 絞り込み用ルール一覧
const FILTER_RULES = ["V-M2-01","V-M2-02","V-M2-03","V-M2-05","V-M2-06","V-M2-07","V-M2-08","V-M2-09","V-M2-10","V-M2-11"] as const;
type FilterRule = typeof FILTER_RULES[number] | null;

export default function M2InferenceDetections() {
  const [search, setSearch] = useState("");
  const [filterSev, setFilterSev] = useState<string | null>(null);
  const [filterRule, setFilterRule] = useState<FilterRule>(null);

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
    Critical: DETECTIONS.filter((v) => v.severity === "Critical").length,
    High:     DETECTIONS.filter((v) => v.severity === "High").length,
    Medium:   DETECTIONS.filter((v) => v.severity === "Medium").length,
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-1">
          <Radar className="w-6 h-6 text-blue-600" /> M2 検知一覧
        </h1>
        <p className="text-sm text-slate-500">
          説明義務V-Rules（V-M2-01〜12）が検知した違反の一覧
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "総検知数",      value: DETECTIONS.length, icon: Radar,         color: "text-blue-600",  bg: "bg-blue-50" },
          { label: "Critical（重大）", value: sevCounts.Critical, icon: ShieldAlert,   color: "text-red-600",   bg: "bg-red-50" },
          { label: "High（高）",    value: sevCounts.High,    icon: FileX,          color: "text-orange-600",bg: "bg-orange-50" },
          { label: "Medium（中）",  value: sevCounts.Medium,  icon: Info,           color: "text-amber-600", bg: "bg-amber-50" },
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
          {/* Severity filter */}
          <div className="flex gap-1">
            {([null, "Critical", "High", "Medium"] as const).map((s) => (
              <button key={s ?? "all"} onClick={() => setFilterSev(s ?? null)}
                className={cn("px-2.5 py-1 rounded text-[11px] font-medium border transition-colors",
                  filterSev === s ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}>
                {s ?? "全深刻度"}
              </button>
            ))}
          </div>
          {/* Rule filter */}
          <div className="flex gap-1 flex-wrap">
            <button onClick={() => setFilterRule(null)}
              className={cn("px-2 py-1 rounded text-[10px] font-medium border font-mono transition-colors",
                filterRule === null ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}>
              全ルール
            </button>
            {FILTER_RULES.map((r) => (
              <button key={r} onClick={() => setFilterRule(r)}
                className={cn("px-2 py-1 rounded text-[10px] font-medium border font-mono transition-colors",
                  filterRule === r ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300")}>
                {r}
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
                      {SEV_JP[v.severity] ?? v.severity}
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
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-400">
                    条件に一致する検知データがありません
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
