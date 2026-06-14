import { useState } from "react";
import { cn } from "@/lib/utils";
import { ClipboardList, CheckCircle2, Clock, AlertTriangle, ChevronDown, ChevronRight, Circle } from "lucide-react";

const CORRECTIONS = [
  {
    id: "COR-B1-001",
    violationId: "VIO-B1-005",
    rule: "V-B1-08B",
    severity: "High",
    customer: "中央貿易株式会社",
    product: "ノックイン通貨オプション USD/JPY",
    issue: "契約締結前交付書面の有効期限切れ（発行日: 2026-03-01、期限: 2026-06-01）",
    action: "最新版の契約締結前交付書面を再交付し、顧客署名を取得",
    dueDate: "2026-06-14",
    completedAt: "2026-06-13 14:30",
    status: "完了",
    owner: "鈴木 担当",
    verifier: "田中 課長",
  },
  {
    id: "COR-B1-002",
    violationId: "VIO-B1-007",
    rule: "V-B1-OPT-02",
    severity: "Medium",
    customer: "中央貿易株式会社",
    product: "ノックイン通貨オプション USD/JPY",
    issue: "通貨オプションのプレミアム説明記録が未作成（CurrencyOptionExplanationRecord.premiumExplained = false）",
    action: "追加説明資料を顧客に送付し、プレミアム説明記録を作成・システムに登録",
    dueDate: "2026-06-15",
    completedAt: "2026-06-13 15:20",
    status: "完了",
    owner: "鈴木 担当",
    verifier: "田中 課長",
  },
  {
    id: "COR-B1-003",
    violationId: "VIO-B1-008",
    rule: "V-M1-08",
    severity: "High",
    customer: "関西精機株式会社",
    product: "円金利キャップ 2年",
    issue: "契約締結前書面が未交付のまま取引説明を実施",
    action: "書面を作成・送付し、顧客の受領確認を取得後、勧誘を再開",
    dueDate: "2026-06-13",
    completedAt: "2026-06-11 16:45",
    status: "完了",
    owner: "佐藤 担当",
    verifier: "山田 課長",
  },
  {
    id: "COR-B1-004",
    violationId: "VIO-B1-003",
    rule: "V-B1-16",
    severity: "High",
    customer: "関西精機株式会社",
    product: "円金利キャップ 2年",
    issue: "デリバ経験区分「中」だがGrade4商品への勧誘。経験不整合。",
    action: "追加の知識・経験確認を実施。過去取引記録の証跡収集後、例外承認申請または取引変更（グレード3以下商品への変更）を検討",
    dueDate: "2026-06-20",
    completedAt: null,
    status: "対応中",
    owner: "山田 担当",
    verifier: "田中 コンプライアンス部長",
  },
  {
    id: "COR-B1-005",
    violationId: "VIO-B1-001",
    rule: "V-B1-13",
    severity: "Critical",
    customer: "株式会社東洋貿易",
    product: "USD/JPY 通貨オプション（コール）",
    issue: "担当者が「必ず円高になります」と断定的判断を提供（第38条第2号違反）",
    action: "①担当者への即時注意処分と再研修実施 ②顧客への訂正説明・謝罪文送付 ③コンプライアンス部への報告書提出 ④再発防止手順の策定",
    dueDate: "2026-06-17",
    completedAt: null,
    status: "未着手",
    owner: "田中 コンプライアンス部長",
    verifier: "経営層",
  },
];

const STA_CLS: Record<string, string> = {
  完了:   "bg-green-50 text-green-700 border-green-200",
  対応中: "bg-amber-50 text-amber-700 border-amber-200",
  未着手: "bg-red-50 text-red-700 border-red-200",
};
const STA_ICON: Record<string, React.ReactNode> = {
  完了:   <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />,
  対応中: <Clock className="w-3.5 h-3.5 text-amber-500" />,
  未着手: <AlertTriangle className="w-3.5 h-3.5 text-red-500" />,
};
const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-amber-100 text-amber-700 border-amber-200",
};

export default function B1Corrections() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const counts = { 完了: CORRECTIONS.filter((c) => c.status === "完了").length, 対応中: CORRECTIONS.filter((c) => c.status === "対応中").length, 未着手: CORRECTIONS.filter((c) => c.status === "未着手").length };
  const shown  = filter === "all" ? CORRECTIONS : CORRECTIONS.filter((c) => c.status === filter);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <ClipboardList className="w-5 h-5 text-violet-600" />
          <h1 className="text-lg font-bold text-slate-800">是正一覧（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 違反検知後の是正措置タスク一覧・進捗管理
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "未着手", value: counts.未着手, color: "text-red-600",   bg: "bg-red-50 border-red-100"    },
          { label: "対応中", value: counts.対応中, color: "text-amber-600", bg: "bg-amber-50 border-amber-100" },
          { label: "完了",   value: counts.完了,   color: "text-green-600", bg: "bg-green-50 border-green-100" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[11px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* フィルタ */}
      <div className="flex gap-1 border-b border-slate-200">
        {(["all", "未着手", "対応中", "完了"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn("px-4 py-2.5 text-sm font-medium border-b-2 transition-colors", filter === f ? "border-violet-600 text-violet-700" : "border-transparent text-slate-500 hover:text-slate-700")}>
            {f === "all" ? "すべて" : f}
            <span className={cn("ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full", filter === f ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-500")}>
              {f === "all" ? CORRECTIONS.length : counts[f as keyof typeof counts]}
            </span>
          </button>
        ))}
      </div>

      {/* 是正カード */}
      <div className="space-y-3">
        {shown.map((c) => {
          const open = expanded === c.id;
          return (
            <div key={c.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <button className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors" onClick={() => setExpanded(open ? null : c.id)}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="text-[10px] font-mono text-slate-400">{c.id}</span>
                      <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full font-mono bg-violet-100 text-violet-700")}>{c.rule}</span>
                      <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", SEV_CLS[c.severity])}>{c.severity}</span>
                    </div>
                    <div className="text-[13px] font-bold text-slate-800">{c.customer}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{c.product}</div>
                    <div className="text-[11px] text-slate-600 mt-1 line-clamp-1">{c.issue}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[10px] text-slate-400">期限: {c.dueDate}</span>
                    <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full border", STA_CLS[c.status])}>
                      {STA_ICON[c.status]}{c.status}
                    </span>
                    {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>
              </button>
              {open && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-3">
                  <div>
                    <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1">検出された問題</div>
                    <p className="text-[12.5px] text-slate-700">{c.issue}</p>
                  </div>
                  <div>
                    <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1">是正措置</div>
                    <p className="text-[12.5px] text-slate-700 leading-relaxed">{c.action}</p>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] text-slate-500">
                    <span>担当者：<strong className="text-slate-700">{c.owner}</strong></span>
                    <span>確認者：<strong className="text-slate-700">{c.verifier}</strong></span>
                    {c.completedAt && <span>完了日時：<strong className="text-slate-700">{c.completedAt}</strong></span>}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
