import { useState } from "react";
import { cn } from "@/lib/utils";
import { GitBranch, Clock, CheckCircle2, AlertTriangle, ChevronDown, ChevronRight, XCircle } from "lucide-react";

const CASES = [
  {
    id: "CASE-B1-001",
    title: "株式会社東洋貿易 — 断定的判断提供 Critical案件",
    customer: "株式会社東洋貿易",
    product: "USD/JPY 通貨オプション（コール）",
    violations: ["V-B1-13"],
    severity: "Critical",
    status: "対応中",
    openedAt: "2026-06-14 09:12",
    closedAt: null,
    decision: null,
    owner: "田中 コンプライアンス部長",
    escalatedTo: "コンプライアンス部 → リスク管理委員会",
    summary: "担当者が顧客に対し「必ず円高になります」と断定的判断を提供（金商法第38条第2号違反）。Critical違反として即時エスカレーション。再発防止措置MSR-B1-001と連動。",
    timeline: [
      { ts: "2026-06-14 09:12", event: "SWRL推論により違反V-B1-13を自動検知",           actor: "システム" },
      { ts: "2026-06-14 09:15", event: "アラートA-B1-001生成・コンプライアンス部に通知", actor: "システム" },
      { ts: "2026-06-14 10:00", event: "田中部長による初期調査開始",                     actor: "田中 コンプライアンス部長" },
      { ts: "2026-06-14 11:30", event: "担当者へのヒアリング実施・録音保存",             actor: "田中 コンプライアンス部長" },
    ],
  },
  {
    id: "CASE-B1-002",
    title: "東海物産株式会社 — 複合違反案件（再勧誘・不招請・経験不足）",
    customer: "東海物産株式会社",
    product: "USD/JPY 通貨スワップ 3年",
    violations: ["V-B1-11", "V-B1-12", "V-B1-16"],
    severity: "High",
    status: "クローズ（取引不可）",
    openedAt: "2026-06-12 09:30",
    closedAt: "2026-06-12 17:00",
    decision: "取引不可 — 3件の重大違反を確認。デリバ経験なし×Grade4商品・勧誘受託意思未確認・再勧誘禁止違反。取引を行わない判断。",
    owner: "田中 課長",
    escalatedTo: null,
    summary: "食品卸会社で外為取引経験なし。担当者が勧誘受託意思確認なしで説明を開始し、顧客が一度断った後も再度勧誘。3件のV-Ruleが同時に発火。適合性判定V-B1-JUDGE-02（不適合）。",
    timeline: [
      { ts: "2026-06-12 09:30", event: "SWRL推論によりV-B1-12・V-B1-16を検知",        actor: "システム" },
      { ts: "2026-06-12 10:00", event: "再勧誘記録の確認によりV-B1-11も追加検知",       actor: "システム" },
      { ts: "2026-06-12 11:00", event: "案件として起票・田中課長にアサイン",            actor: "田中 課長" },
      { ts: "2026-06-12 14:00", event: "証跡確認完了・取引不可判定",                   actor: "田中 課長" },
      { ts: "2026-06-12 17:00", event: "顧客への取引お断り連絡・案件クローズ",          actor: "田中 課長" },
    ],
  },
  {
    id: "CASE-B1-003",
    title: "山田機工株式会社 — 損失補填約束 Critical案件",
    customer: "山田機工株式会社",
    product: "円金利スワップ 5年（固定受取）",
    violations: ["V-B1-15"],
    severity: "Critical",
    status: "エスカレ（リスク委員会審査中）",
    openedAt: "2026-06-12 16:44",
    closedAt: null,
    decision: null,
    owner: "田中 コンプライアンス部長",
    escalatedTo: "コンプライアンス部 → リスク管理委員会 → 経営層報告予定",
    summary: "担当者が顧客に「損失が出たら会社が補填します」と口頭で約束した疑いが発生（第39条違反）。顧客の証言あり。録音記録を調査中。",
    timeline: [
      { ts: "2026-06-12 16:44", event: "SWRL推論によりV-B1-15を検知",                  actor: "システム" },
      { ts: "2026-06-12 17:00", event: "コンプライアンス部に即時報告",                  actor: "田中 コンプライアンス部長" },
      { ts: "2026-06-13 09:00", event: "担当者・支店長へのヒアリング開始",              actor: "田中 コンプライアンス部長" },
      { ts: "2026-06-13 14:00", event: "リスク管理委員会への報告・審査開始",            actor: "コンプライアンス部" },
    ],
  },
];

const STA_CLS: Record<string, string> = {
  "対応中":              "bg-amber-50 text-amber-700 border-amber-200",
  "クローズ（取引不可）": "bg-slate-100 text-slate-600 border-slate-200",
  "エスカレ（リスク委員会審査中）": "bg-rose-50 text-rose-700 border-rose-200",
};
const STA_ICON: Record<string, React.ReactNode> = {
  "対応中":              <Clock className="w-3.5 h-3.5 text-amber-500" />,
  "クローズ（取引不可）": <XCircle className="w-3.5 h-3.5 text-slate-500" />,
  "エスカレ（リスク委員会審査中）": <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />,
};
const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
};

export default function B1Cases() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <GitBranch className="w-5 h-5 text-slate-600" />
          <h1 className="text-lg font-bold text-slate-800">案件管理（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 違反検知から是正・判定完了までを一元管理する案件ライフサイクル管理
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "対応中",    value: CASES.filter((c) => c.status === "対応中").length,       color: "text-amber-600", bg: "bg-amber-50 border-amber-100" },
          { label: "エスカレ中", value: CASES.filter((c) => c.status.startsWith("エスカレ")).length, color: "text-rose-600",  bg: "bg-rose-50 border-rose-100"  },
          { label: "クローズ",  value: CASES.filter((c) => c.status.startsWith("クローズ")).length, color: "text-slate-600", bg: "bg-slate-50 border-slate-200" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[11px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* 案件カード */}
      <div className="space-y-3">
        {CASES.map((c) => {
          const open = expanded === c.id;
          return (
            <div key={c.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <button className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors" onClick={() => setExpanded(open ? null : c.id)}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="text-[10px] font-mono text-slate-400">{c.id}</span>
                      <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border", SEV_CLS[c.severity])}>{c.severity}</span>
                      {c.violations.map((v) => (
                        <span key={v} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 font-mono">{v}</span>
                      ))}
                    </div>
                    <div className="text-[13px] font-bold text-slate-800 mb-0.5">{c.title}</div>
                    <div className="text-[11px] text-slate-500">{c.product} | 起票: {c.openedAt}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap", STA_CLS[c.status])}>
                      {STA_ICON[c.status]}{c.status}
                    </span>
                    {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                  </div>
                </div>
              </button>
              {open && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-4">
                  <p className="text-[12.5px] text-slate-700 leading-relaxed">{c.summary}</p>
                  <div className="flex items-center gap-4 text-[11px] text-slate-500 flex-wrap">
                    <span>担当: <strong className="text-slate-700">{c.owner}</strong></span>
                    {c.escalatedTo && <span>エスカレ先: <strong className="text-slate-700">{c.escalatedTo}</strong></span>}
                    {c.closedAt && <span>クローズ日時: <strong className="text-slate-700">{c.closedAt}</strong></span>}
                  </div>
                  {c.decision && (
                    <div className="bg-slate-100 border border-slate-300 rounded px-3 py-2.5">
                      <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1">判定結果</div>
                      <p className="text-[12px] text-slate-700 font-medium">{c.decision}</p>
                    </div>
                  )}
                  {/* タイムライン */}
                  <div>
                    <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-2">対応タイムライン</div>
                    <div className="space-y-2">
                      {c.timeline.map((t, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="flex flex-col items-center flex-shrink-0">
                            <div className="w-2 h-2 rounded-full bg-violet-400 mt-1.5" />
                            {i < c.timeline.length - 1 && <div className="w-px h-full bg-violet-200 mt-1 min-h-[16px]" />}
                          </div>
                          <div>
                            <div className="text-[10px] font-mono text-slate-400">{t.ts} — {t.actor}</div>
                            <div className="text-[12px] text-slate-700">{t.event}</div>
                          </div>
                        </div>
                      ))}
                    </div>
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
