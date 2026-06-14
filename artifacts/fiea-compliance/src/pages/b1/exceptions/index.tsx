import { useState } from "react";
import { cn } from "@/lib/utils";
import { ClipboardCheck, Clock, CheckCircle2, XCircle, ChevronDown, ChevronRight, AlertTriangle } from "lucide-react";

const EXCEPTIONS = [
  {
    id: "EX-B1-001",
    violation: "VIO-B1-003",
    rule: "V-B1-16",
    severity: "High",
    customer: "関西精機株式会社",
    product: "円金利キャップ 2年",
    reason: "法人担当者（製造部長）はデリバ経験「中」と自己申告。社内ルール上Grade4商品は「高」経験が標準要件だが、具体的な過去取引記録（3社・4件）の証跡を追加提出。コンプライアンス部長による例外審査を申請。",
    requestedBy: "山田 担当",
    requestedAt: "2026-06-13 16:55",
    status: "審査中",
    approver: "田中 コンプライアンス部長",
    conditions: [],
  },
  {
    id: "EX-B1-002",
    violation: "VIO-B1-001",
    rule: "V-B1-12",
    severity: "High",
    customer: "株式会社東洋貿易",
    product: "USD/JPY 通貨オプション（コール）",
    reason: "当初は勧誘受託意思確認書が未署名だったが、顧客の強い要望により取引説明会を先行実施。説明会記録・顧客理解確認書を取得し、その後に勧誘受託意思確認書に署名取得。手続き順序の例外として申請。",
    requestedBy: "鈴木 担当",
    requestedAt: "2026-06-12 10:30",
    status: "承認済",
    approver: "田中 コンプライアンス部長",
    conditions: ["以後の勧誘では必ず事前に勧誘受託意思確認書を取得すること", "当該顧客への今後3か月の勧誘状況を月次報告"],
  },
  {
    id: "EX-B1-003",
    violation: "VIO-B1-007",
    rule: "V-B1-OPT-02",
    severity: "Medium",
    customer: "中央貿易株式会社",
    product: "ノックイン通貨オプション USD/JPY",
    reason: "プレミアム説明記録の電子保存システム障害により、説明済みの記録が消失。担当者の書面メモ・録音データで代替記録を提出。システム障害証明書も添付済み。",
    requestedBy: "佐藤 担当",
    requestedAt: "2026-06-11 14:00",
    status: "承認済",
    approver: "田中 コンプライアンス部長",
    conditions: ["代替記録を5年間保存すること", "システム障害再発防止策の報告書を2週間以内に提出"],
  },
  {
    id: "EX-B1-004",
    violation: "VIO-B1-009",
    rule: "V-B1-OPT-03",
    severity: "High",
    customer: "東海物産株式会社",
    product: "USD/JPY 通貨スワップ 3年",
    reason: "実需（外貨建債務）があると顧客が主張したが、証跡書類（輸入契約書等）が未提出。口頭確認のみで取引を進めようとしたため却下。",
    requestedBy: "田中 担当",
    requestedAt: "2026-06-10 09:15",
    status: "却下",
    approver: "田中 コンプライアンス部長",
    conditions: [],
  },
];

const STA_CLS: Record<string, string> = {
  審査中: "bg-amber-50 text-amber-700 border-amber-200",
  承認済: "bg-green-50 text-green-700 border-green-200",
  却下:   "bg-red-50 text-red-700 border-red-200",
};
const STA_ICON: Record<string, React.ReactNode> = {
  審査中: <Clock className="w-4 h-4 text-amber-500" />,
  承認済: <CheckCircle2 className="w-4 h-4 text-green-500" />,
  却下:   <XCircle className="w-4 h-4 text-red-500" />,
};
const SEV_CLS: Record<string, string> = {
  High:   "bg-orange-100 text-orange-700 border-orange-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
};

export default function B1Exceptions() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const shown = filter === "all" ? EXCEPTIONS : EXCEPTIONS.filter((e) => e.status === filter);
  const counts = { 審査中: EXCEPTIONS.filter((e) => e.status === "審査中").length, 承認済: EXCEPTIONS.filter((e) => e.status === "承認済").length, 却下: EXCEPTIONS.filter((e) => e.status === "却下").length };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <ClipboardCheck className="w-5 h-5 text-amber-600" />
          <h1 className="text-lg font-bold text-slate-800">例外承認（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 標準要件を満たさない案件の例外承認申請・審査・管理（SuitabilityDecision.exceptionApprovalRequired）
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "審査中",   value: counts.審査中, color: "text-amber-600", bg: "bg-amber-50 border-amber-100" },
          { label: "承認済",   value: counts.承認済, color: "text-green-600", bg: "bg-green-50 border-green-100" },
          { label: "却下",     value: counts.却下,   color: "text-red-600",   bg: "bg-red-50 border-red-100"     },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[11px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* フィルタ */}
      <div className="flex gap-1 border-b border-slate-200">
        {(["all", "審査中", "承認済", "却下"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn("px-4 py-2.5 text-sm font-medium border-b-2 transition-colors", filter === f ? "border-violet-600 text-violet-700" : "border-transparent text-slate-500 hover:text-slate-700")}>
            {f === "all" ? "すべて" : f}
            <span className={cn("ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full", filter === f ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-500")}>
              {f === "all" ? EXCEPTIONS.length : counts[f as keyof typeof counts]}
            </span>
          </button>
        ))}
      </div>

      {/* 例外申請カード */}
      <div className="space-y-3">
        {shown.map((ex) => {
          const open = expanded === ex.id;
          return (
            <div key={ex.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <button
                className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors"
                onClick={() => setExpanded(open ? null : ex.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="text-[10px] font-mono text-slate-400">{ex.id}</span>
                      <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full font-mono", "bg-violet-100 text-violet-700")}>{ex.rule}</span>
                      <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", SEV_CLS[ex.severity])}>{ex.severity}</span>
                    </div>
                    <div className="text-[13px] font-bold text-slate-800">{ex.customer}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{ex.product} | 違反: {ex.violation}</div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={cn("inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full border", STA_CLS[ex.status])}>
                      {STA_ICON[ex.status]}{ex.status}
                    </span>
                    {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>
              </button>
              {open && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-3">
                  <div>
                    <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1">例外申請理由</div>
                    <p className="text-[12.5px] text-slate-700 leading-relaxed">{ex.reason}</p>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] text-slate-500">
                    <span>申請者：<strong className="text-slate-700">{ex.requestedBy}</strong></span>
                    <span>申請日時：<strong className="text-slate-700">{ex.requestedAt}</strong></span>
                    <span>審査担当：<strong className="text-slate-700">{ex.approver}</strong></span>
                  </div>
                  {ex.conditions.length > 0 && (
                    <div className="bg-green-50 border border-green-200 rounded px-3 py-2.5">
                      <div className="text-[9.5px] font-semibold text-green-700 uppercase tracking-wider mb-1.5">承認条件</div>
                      {ex.conditions.map((c, i) => (
                        <div key={i} className="flex items-start gap-1.5 text-[12px] text-green-800">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 flex-shrink-0 mt-0.5" />
                          {c}
                        </div>
                      ))}
                    </div>
                  )}
                  {ex.status === "却下" && (
                    <div className="bg-red-50 border border-red-200 rounded px-3 py-2 flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                      <span className="text-[12px] text-red-700">却下 — 証跡書類の不備により例外承認基準を満たさないと判断。取引不可。</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
