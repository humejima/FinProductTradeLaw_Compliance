import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Search, AlertOctagon, Shield, SlidersHorizontal, X } from "lucide-react";

const SEVERITY_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-yellow-100 text-yellow-700 border-yellow-200",
  Low:      "bg-slate-100 text-slate-500 border-slate-200",
};
const SEVERITY_JP: Record<string, string> = {
  Critical: "重大", High: "高", Medium: "中", Low: "低",
};
const STATUS_CLS: Record<string, string> = {
  Open:      "bg-red-500 text-white",
  InReview:  "bg-amber-500 text-white",
  Escalated: "bg-purple-600 text-white",
  Resolved:  "bg-green-600 text-white",
};
const STATUS_JP: Record<string, string> = {
  Open: "未対応", InReview: "審査中", Escalated: "エスカレ済", Resolved: "対応済",
};

const VIOLATIONS = [
  {
    id: "V-B1-13-001", ruleId: "V-B1-13", ruleName: "断定的判断提供禁止違反",
    customer: "株式会社東洋貿易", product: "USD/JPY 通貨オプション（コール）",
    severity: "Critical", status: "Escalated", date: "2026-06-13",
    legalBasis: "金商法第38条第2号", requiredAction: "即時エスカレーション",
    detail: "担当者が「必ず円高になる」と断定的判断を提供",
  },
  {
    id: "V-B1-15-001", ruleId: "V-B1-15", ruleName: "損失補填・特別利益提供禁止違反",
    customer: "山田機工株式会社（別案件）", product: "金利スワップ 5年",
    severity: "Critical", status: "Escalated", date: "2026-06-12",
    legalBasis: "金商法第39条", requiredAction: "即時エスカレーション",
    detail: "損失補填の約束をした証跡（通話録音#CALL-0523）",
  },
  {
    id: "V-B1-16-001", ruleId: "V-B1-16", ruleName: "デリバ無経験×高リスクOTC",
    customer: "東海物産株式会社", product: "USD/JPY 通貨スワップ 3年",
    severity: "High", status: "InReview", date: "2026-06-12",
    legalBasis: "金商法第40条", requiredAction: "上席承認取得",
    detail: "デリバティブ取引経験なし × OTC Grade4",
  },
  {
    id: "V-M1-08-001", ruleId: "V-M1-08", ruleName: "契約締結前書面未交付",
    customer: "北陸産業株式会社", product: "円金利キャップ 1年",
    severity: "High", status: "Open", date: "2026-06-11",
    legalBasis: "金商法第37条の3", requiredAction: "書面交付",
    detail: "書面交付記録が存在しない",
  },
  {
    id: "V-B1-12-001", ruleId: "V-B1-12", ruleName: "不招請勧誘",
    customer: "関西精機株式会社", product: "円金利キャップ 2年",
    severity: "High", status: "InReview", date: "2026-06-11",
    legalBasis: "金商法第38条の2第1号", requiredAction: "勧誘ブロック",
    detail: "勧誘受託意思確認なし × OTCデリバ × 法人ヘッジ除外非該当",
  },
  {
    id: "VOPT01-001", ruleId: "V-B1-OPT-01", ruleName: "バリア条件説明不足",
    customer: "中央貿易株式会社", product: "ノックイン通貨オプション USD/JPY",
    severity: "High", status: "Open", date: "2026-06-10",
    legalBasis: "金商法第37条の3+第40条の2", requiredAction: "バリア条件説明実施",
    detail: "BarrierOptionInstrument × バリア条件説明なし（A-3-5未完了）",
  },
  {
    id: "V-B1-11-001", ruleId: "V-B1-11", ruleName: "再勧誘禁止違反",
    customer: "大阪鋼業株式会社", product: "USD/JPY 通貨スワップ 2年",
    severity: "High", status: "Resolved", date: "2026-06-08",
    legalBasis: "金商法第38条の2第2号", requiredAction: "勧誘ブロック",
    detail: "顧客拒否（2026-05-20）後に再勧誘",
  },
  {
    id: "V-B1-08B-001", ruleId: "V-B1-08B", ruleName: "書面有効期限切れ",
    customer: "九州電気工業株式会社", product: "円金利スワップ 3年",
    severity: "High", status: "Resolved", date: "2026-06-05",
    legalBasis: "金商法第37条の3", requiredAction: "書面再交付",
    detail: "交付書面有効期限（2026-06-01）超過後に勧誘",
  },
  {
    id: "V-B1-14-001", ruleId: "V-B1-14", ruleName: "通貨オプション非線形損益未説明",
    customer: "北海道水産株式会社", product: "EUR/JPY 通貨オプション",
    severity: "High", status: "InReview", date: "2026-06-07",
    legalBasis: "金商法第37条の3+第40条の2", requiredAction: "シミュレーション提示",
    detail: "CurrencyOption × simulationProvided=false（A-3-6未実施）",
  },
  {
    id: "VOPT02-001", ruleId: "V-B1-OPT-02", ruleName: "プレミアム説明不足",
    customer: "東日本商事株式会社", product: "USD/JPY 通貨オプション（プット）",
    severity: "Medium", status: "Resolved", date: "2026-06-04",
    legalBasis: "金商法第37条の3", requiredAction: "プレミアム説明実施",
    detail: "premiumExplained=false（A-3-4未完了）",
  },
  {
    id: "V-M1-02-001", ruleId: "V-M1-02", ruleName: "高リスク×低資産",
    customer: "静岡繊維株式会社", product: "金利スワップ 5年",
    severity: "High", status: "Resolved", date: "2026-06-03",
    legalBasis: "金商法第40条", requiredAction: "上席承認取得",
    detail: "Asset3to10M × Grade4（HighRisk）",
  },
  {
    id: "V-M1-02-002", ruleId: "V-M1-02", ruleName: "高リスク×低資産",
    customer: "広島物流株式会社", product: "通貨スワップ 2年",
    severity: "High", status: "Open", date: "2026-06-06",
    legalBasis: "金商法第40条", requiredAction: "上席承認取得",
    detail: "AssetLt3M × Grade4（HighRisk）",
  },
  {
    id: "V-B1-16-002", ruleId: "V-B1-16", ruleName: "デリバ無経験×高リスクOTC",
    customer: "四国商事株式会社", product: "EUR/JPY 通貨スワップ 1年",
    severity: "High", status: "Open", date: "2026-06-09",
    legalBasis: "金商法第40条", requiredAction: "上席承認取得",
    detail: "ExpNone × OTCDerivativeInstrument × Grade4",
  },
  {
    id: "V-B1-11-002", ruleId: "V-B1-11", ruleName: "再勧誘禁止違反",
    customer: "仙台港湾株式会社", product: "金利キャップ",
    severity: "High", status: "InReview", date: "2026-06-10",
    legalBasis: "金商法第38条の2第2号", requiredAction: "勧誘ブロック",
    detail: "顧客拒否（2026-06-02）後に電話勧誘",
  },
];

const SEVERITIES = ["Critical", "High", "Medium", "Low"] as const;
const STATUSES   = ["Open", "InReview", "Escalated", "Resolved"] as const;
const RULES      = ["V-B1-11", "V-B1-12", "V-B1-13", "V-B1-14", "V-B1-15", "V-B1-16",
                    "V-B1-08B", "V-B1-OPT-01", "V-B1-OPT-02", "V-B1-OPT-03",
                    "V-M1-02", "V-M1-08"] as const;

function toggleSet<T extends string>(set: Set<T>, val: T): Set<T> {
  const next = new Set(set);
  next.has(val) ? next.delete(val) : next.add(val);
  return next;
}

export default function B1Violations() {
  const [query,      setQuery]      = useState("");
  const [severities, setSeverities] = useState<Set<string>>(new Set());
  const [statuses,   setStatuses]   = useState<Set<string>>(new Set());
  const [rules,      setRules]      = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VIOLATIONS.filter((v) => {
      if (q && ![v.id, v.ruleId, v.ruleName, v.customer, v.product, v.detail]
            .some((s) => s.toLowerCase().includes(q))) return false;
      if (severities.size && !severities.has(v.severity)) return false;
      if (statuses.size   && !statuses.has(v.status))     return false;
      if (rules.size      && !rules.has(v.ruleId))        return false;
      return true;
    });
  }, [query, severities, statuses, rules]);

  const hasFilter = severities.size > 0 || statuses.size > 0 || rules.size > 0 || query.length > 0;

  const counts = { total: VIOLATIONS.length, Critical: 0, High: 0, Open: 0, Escalated: 0 };
  for (const v of VIOLATIONS) {
    if (v.severity === "Critical") counts.Critical++;
    if (v.severity === "High") counts.High++;
    if (v.status === "Open") counts.Open++;
    if (v.status === "Escalated") counts.Escalated++;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* ── ヘッダー ── */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <AlertOctagon className="w-5 h-5 text-orange-600" />
          <h1 className="text-2xl font-bold tracking-tight">B1 違反一覧</h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">
            V-B1-11〜V-B1-16 + V-B1-OPT-01〜03
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          デリバティブ取引適合性原則（金商法第40条・第38条の2・第39条）に基づく違反検知一覧
        </p>
      </div>

      {/* ── サマリ ── */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "全件",        value: counts.total,     cls: "text-slate-700",   bg: "bg-slate-50",   border: "border-slate-200" },
          { label: "Critical",    value: counts.Critical,  cls: "text-red-700",     bg: "bg-red-50",     border: "border-red-100"   },
          { label: "High",        value: counts.High,      cls: "text-orange-700",  bg: "bg-orange-50",  border: "border-orange-100"},
          { label: "未対応/エスカレ", value: counts.Open + counts.Escalated, cls: "text-purple-700", bg: "bg-purple-50", border: "border-purple-100" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-lg border px-4 py-3", s.bg, s.border)}>
            <div className={cn("text-2xl font-bold", s.cls)}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── フィルター ── */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <SlidersHorizontal className="w-3.5 h-3.5" /> フィルター
          {hasFilter && (
            <button
              className="ml-auto flex items-center gap-1 text-red-500 hover:text-red-700"
              onClick={() => { setSeverities(new Set()); setStatuses(new Set()); setRules(new Set()); setQuery(""); }}
            >
              <X className="w-3 h-3" /> クリア
            </button>
          )}
        </div>

        {/* 検索 */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="顧客名・商品・規則IDで検索..."
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-violet-400"
          />
        </div>

        {/* 重篤度 */}
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] font-semibold text-slate-400 self-center mr-1">重篤度</span>
          {SEVERITIES.map((s) => (
            <button
              key={s}
              onClick={() => setSeverities((prev) => toggleSet(prev, s))}
              className={cn(
                "text-[11px] border px-2 py-0.5 rounded-full transition-all",
                severities.has(s) ? SEVERITY_CLS[s] + " font-bold" : "border-slate-200 text-slate-500 hover:bg-slate-50"
              )}
            >
              {SEVERITY_JP[s]}
            </button>
          ))}
        </div>

        {/* ステータス */}
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] font-semibold text-slate-400 self-center mr-1">ステータス</span>
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatuses((prev) => toggleSet(prev, s))}
              className={cn(
                "text-[11px] border px-2 py-0.5 rounded-full transition-all",
                statuses.has(s) ? STATUS_CLS[s] + " font-bold" : "border-slate-200 text-slate-500 hover:bg-slate-50"
              )}
            >
              {STATUS_JP[s]}
            </button>
          ))}
        </div>

        {/* 規則ID */}
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] font-semibold text-slate-400 self-center mr-1">規則</span>
          {RULES.map((r) => (
            <button
              key={r}
              onClick={() => setRules((prev) => toggleSet(prev, r))}
              className={cn(
                "text-[10px] font-mono border px-2 py-0.5 rounded transition-all",
                rules.has(r)
                  ? "bg-violet-600 text-white border-violet-600"
                  : "border-violet-200 text-violet-700 hover:bg-violet-50"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* ── テーブル ── */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-700">
            {filtered.length} 件 / {VIOLATIONS.length} 件
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-4 py-2.5 font-semibold text-slate-500 w-[130px]">規則ID</th>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-500">規則名</th>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-500">顧客</th>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-500">商品</th>
                <th className="text-center px-4 py-2.5 font-semibold text-slate-500 w-[70px]">重篤度</th>
                <th className="text-center px-4 py-2.5 font-semibold text-slate-500 w-[80px]">ステータス</th>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-500 w-[160px]">対応措置</th>
                <th className="text-left px-4 py-2.5 font-semibold text-slate-500 w-[90px]">検知日</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400">該当する違反がありません</td></tr>
              ) : filtered.map((v, i) => (
                <tr key={v.id} className={cn("border-b border-slate-50 hover:bg-slate-50/50 transition-colors", i % 2 === 0 ? "bg-white" : "bg-slate-50/30")}>
                  <td className="px-4 py-3">
                    <span className="font-mono text-[10px] text-violet-700 bg-violet-50 px-1.5 py-0.5 rounded border border-violet-100">
                      {v.ruleId}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-700">{v.ruleName}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{v.detail}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700 font-medium">{v.customer}</td>
                  <td className="px-4 py-3 text-slate-500 max-w-[160px] truncate">{v.product}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn("text-[10px] font-semibold border px-1.5 py-0.5 rounded", SEVERITY_CLS[v.severity])}>
                      {SEVERITY_JP[v.severity]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded", STATUS_CLS[v.status])}>
                      {STATUS_JP[v.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-[11px]">{v.requiredAction}</td>
                  <td className="px-4 py-3 text-slate-400 font-mono text-[10px]">{v.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
