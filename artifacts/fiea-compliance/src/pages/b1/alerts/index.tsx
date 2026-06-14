import { useState } from "react";
import { cn } from "@/lib/utils";
import { Bell, AlertTriangle, Clock, CheckCircle2, XCircle, Filter } from "lucide-react";

const ALERTS = [
  { id: "A-B1-001", rule: "V-B1-13", title: "断定的判断の提供（Critical）",           customer: "株式会社東洋貿易",   product: "USD/JPY 通貨オプション（コール）", detectedAt: "2026-06-14 09:12", severity: "Critical", status: "未対応" },
  { id: "A-B1-002", rule: "V-B1-15", title: "損失補填の約束",                         customer: "山田機工株式会社",   product: "円金利スワップ 5年",              detectedAt: "2026-06-13 16:44", severity: "Critical", status: "エスカレ済" },
  { id: "A-B1-003", rule: "V-B1-12", title: "不招請勧誘（勧誘受託意思未確認）",       customer: "東海物産株式会社",   product: "USD/JPY 通貨スワップ 3年",        detectedAt: "2026-06-13 14:20", severity: "High",     status: "未対応" },
  { id: "A-B1-004", rule: "V-B1-11", title: "再勧誘禁止違反",                         customer: "東海物産株式会社",   product: "USD/JPY 通貨スワップ 3年",        detectedAt: "2026-06-13 14:20", severity: "High",     status: "確認済" },
  { id: "A-B1-005", rule: "V-B1-08B", title: "書面有効期限切れ（契約締結前交付書面）", customer: "中央貿易株式会社",   product: "ノックイン通貨オプション USD/JPY", detectedAt: "2026-06-12 11:05", severity: "High",     status: "是正済" },
  { id: "A-B1-006", rule: "V-B1-OPT-01", title: "バリア条件説明不足",                 customer: "中央貿易株式会社",   product: "ノックイン通貨オプション USD/JPY", detectedAt: "2026-06-12 11:05", severity: "High",     status: "是正済" },
  { id: "A-B1-007", rule: "V-B1-16", title: "デリバ経験なし×Grade4商品",              customer: "東海物産株式会社",   product: "USD/JPY 通貨スワップ 3年",        detectedAt: "2026-06-12 09:30", severity: "High",     status: "確認済" },
  { id: "A-B1-008", rule: "V-M1-08",  title: "契約締結前書面未交付",                  customer: "関西精機株式会社",   product: "円金利キャップ 2年",              detectedAt: "2026-06-11 15:00", severity: "High",     status: "是正済" },
];

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};
const STA_CLS: Record<string, string> = {
  未対応:      "bg-red-50 text-red-700 border-red-200",
  エスカレ済:  "bg-rose-100 text-rose-700 border-rose-200",
  確認済:      "bg-amber-50 text-amber-700 border-amber-200",
  是正済:      "bg-green-50 text-green-700 border-green-200",
};
const STA_ICON: Record<string, React.ReactNode> = {
  未対応:     <AlertTriangle className="w-3.5 h-3.5 text-red-500" />,
  エスカレ済: <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />,
  確認済:     <Clock className="w-3.5 h-3.5 text-amber-500" />,
  是正済:     <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />,
};

export default function B1Alerts() {
  const [filter, setFilter] = useState<string>("all");

  const counts = {
    all:      ALERTS.length,
    未対応:   ALERTS.filter((a) => a.status === "未対応").length,
    エスカレ済: ALERTS.filter((a) => a.status === "エスカレ済").length,
    確認済:   ALERTS.filter((a) => a.status === "確認済").length,
    是正済:   ALERTS.filter((a) => a.status === "是正済").length,
  };
  const shown = filter === "all" ? ALERTS : ALERTS.filter((a) => a.status === filter);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Bell className="w-5 h-5 text-orange-500" />
          <h1 className="text-lg font-bold text-slate-800">アラート管理（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — SWRL推論が検知した違反アラートの確認・対応管理
        </p>
      </div>

      {/* KPIバー */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "未対応",     value: counts.未対応,     color: "text-red-600",   bg: "bg-red-50 border-red-100"   },
          { label: "エスカレ済", value: counts.エスカレ済,  color: "text-rose-600",  bg: "bg-rose-50 border-rose-100" },
          { label: "確認済",     value: counts.確認済,     color: "text-amber-600", bg: "bg-amber-50 border-amber-100"},
          { label: "是正済",     value: counts.是正済,     color: "text-green-600", bg: "bg-green-50 border-green-100"},
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[11px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* フィルタ */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-0">
        {(["all", "未対応", "エスカレ済", "確認済", "是正済"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "px-3 py-2 text-[12px] font-medium border-b-2 transition-colors",
              filter === f ? "border-violet-600 text-violet-700" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            {f === "all" ? "すべて" : f}
            <span className={cn("ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full", filter === f ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-500")}>
              {f === "all" ? counts.all : counts[f as keyof typeof counts]}
            </span>
          </button>
        ))}
      </div>

      {/* アラート一覧 */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="grid grid-cols-[90px_110px_1fr_160px_120px_90px_90px] bg-slate-100 border-b border-slate-200 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
          {["ID", "ルール", "タイトル", "顧客", "商品", "重篤度", "ステータス"].map((h) => (
            <div key={h} className="px-3 py-2.5 border-r border-slate-200 last:border-r-0">{h}</div>
          ))}
        </div>
        {shown.map((a) => (
          <div key={a.id} className="grid grid-cols-[90px_110px_1fr_160px_120px_90px_90px] border-b border-slate-100 last:border-b-0 min-h-[48px] items-center hover:bg-slate-50">
            <div className="px-3 py-2.5 border-r border-slate-100 text-[10px] font-mono text-slate-400">{a.id}</div>
            <div className="px-3 py-2.5 border-r border-slate-100">
              <span className="text-[10px] font-bold font-mono bg-violet-100 text-violet-700 px-2 py-0.5 rounded">{a.rule}</span>
            </div>
            <div className="px-3 py-2.5 border-r border-slate-100">
              <div className="text-[12px] font-medium text-slate-800">{a.title}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{a.detectedAt}</div>
            </div>
            <div className="px-3 py-2.5 border-r border-slate-100 text-[11px] text-slate-700">{a.customer}</div>
            <div className="px-3 py-2.5 border-r border-slate-100 text-[11px] text-slate-600">{a.product}</div>
            <div className="px-3 py-2.5 border-r border-slate-100">
              <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", SEV_CLS[a.severity])}>{a.severity}</span>
            </div>
            <div className="px-3 py-2.5">
              <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border", STA_CLS[a.status])}>
                {STA_ICON[a.status]}
                {a.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
