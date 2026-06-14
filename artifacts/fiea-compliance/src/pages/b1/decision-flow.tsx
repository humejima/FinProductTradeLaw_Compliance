import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  Building2, Package, ChevronRight, CheckCircle2, XCircle,
  AlertTriangle, Clock, Shield, FileSearch, GitBranch,
} from "lucide-react";

const SEV = {
  critical: { label: "クリティカル", bg: "bg-red-600",    border: "border-red-500",   text: "text-red-700",    light: "bg-red-50",    ring: "ring-red-400" },
  high:     { label: "ハイ",         bg: "bg-orange-500", border: "border-orange-400", text: "text-orange-700", light: "bg-orange-50", ring: "ring-orange-400" },
  medium:   { label: "ミディアム",   bg: "bg-yellow-400", border: "border-yellow-400", text: "text-yellow-700", light: "bg-yellow-50", ring: "ring-yellow-400" },
  compliant:{ label: "適合",         bg: "bg-green-600",  border: "border-green-500",  text: "text-green-700",  light: "bg-green-50",  ring: "ring-green-400" },
} as const;
type SevKey = keyof typeof SEV;

interface Step {
  id: string;
  question: string;
  violationId: string;
  violationLabel: string;
  sev: SevKey;
  article: string;
}

const STEPS: Step[] = [
  { id: "V-13", question: "断定的判断の提供",                    violationId: "V-B1-13",     violationLabel: "即時エスカレーション",  sev: "critical", article: "金商法第38条第2号" },
  { id: "V-15", question: "損失補填・特別利益の約束",            violationId: "V-B1-15",     violationLabel: "即時エスカレーション",  sev: "critical", article: "金商法第39条" },
  { id: "V-11", question: "顧客拒否後の再勧誘",                  violationId: "V-B1-11",     violationLabel: "勧誘ブロック",          sev: "high",     article: "金商法第38条の2第2号" },
  { id: "V-12", question: "不招請勧誘（OTC×意思未確認）",       violationId: "V-B1-12",     violationLabel: "勧誘ブロック",          sev: "high",     article: "金商法第38条の2第1号" },
  { id: "V-08", question: "契約締結前書面の未交付",              violationId: "V-M1-08",     violationLabel: "書面交付義務",          sev: "high",     article: "金商法第37条の3" },
  { id: "V-08B","question": "交付書面の有効期限切れ",            violationId: "V-B1-08B",    violationLabel: "書面再交付",            sev: "high",     article: "金商法第37条の3" },
  { id: "V-16", question: "デリバ無経験 × OTC Grade4以上",      violationId: "V-B1-16",     violationLabel: "上席承認",              sev: "high",     article: "金商法第40条" },
  { id: "V-02", question: "低資産 × 高リスク商品",               violationId: "V-M1-02",     violationLabel: "上席承認",              sev: "high",     article: "金商法第40条" },
  { id: "V-05", question: "高齢 × 低資産 × 最高リスク",          violationId: "V-M1-05",     violationLabel: "即時エスカレーション",  sev: "critical", article: "金商法第40条+内閣府令117条" },
  { id: "V-14", question: "通貨オプション × 非線形損益未説明",   violationId: "V-B1-14",     violationLabel: "シミュレーション提示義務", sev: "high",   article: "金商法第37条の3+第40条の2" },
  { id: "OPT-01","question": "バリア付OTC × バリア条件未説明",  violationId: "V-B1-OPT-01", violationLabel: "バリア条件説明義務",    sev: "high",     article: "金商法第37条の3" },
  { id: "OPT-03","question": "通貨オプション × 実需確認なし",   violationId: "V-B1-OPT-03", violationLabel: "目的確認義務",          sev: "high",     article: "金商法第40条" },
];

interface TraceResult { stepId: string; result: "PASS" | "TRIGGER" | "SKIP"; reason: string; }
interface TraceRecord {
  id: string; date: string; customer: string; customerType: string;
  product: string; riskGrade: number;
  triggered: string | null;
  outcome: SevKey;
  trace: TraceResult[];
}

const TRACE_RECORDS: TraceRecord[] = [
  {
    id: "REC-B1-2026-001", date: "2026-06-13", customer: "株式会社東洋貿易", customerType: "一般法人",
    product: "USD/JPY 通貨オプション（コール）", riskGrade: 5,
    triggered: "V-13", outcome: "critical",
    trace: [
      { stepId: "V-13",   result: "TRIGGER", reason: "担当者が「必ず円高になる」と断定的判断を提供（録音記録#REC-062）" },
      { stepId: "V-15",   result: "SKIP",    reason: "V-13で判定終了" },
      { stepId: "V-11",   result: "SKIP",    reason: "V-13で判定終了" },
      { stepId: "V-12",   result: "SKIP",    reason: "V-13で判定終了" },
      { stepId: "V-08",   result: "SKIP",    reason: "V-13で判定終了" },
      { stepId: "V-08B",  result: "SKIP",    reason: "V-13で判定終了" },
      { stepId: "V-16",   result: "SKIP",    reason: "V-13で判定終了" },
      { stepId: "V-02",   result: "SKIP",    reason: "V-13で判定終了" },
      { stepId: "V-05",   result: "SKIP",    reason: "V-13で判定終了" },
      { stepId: "V-14",   result: "SKIP",    reason: "V-13で判定終了" },
      { stepId: "OPT-01", result: "SKIP",    reason: "V-13で判定終了" },
      { stepId: "OPT-03", result: "SKIP",    reason: "V-13で判定終了" },
    ],
  },
  {
    id: "REC-B1-2026-002", date: "2026-06-12", customer: "東海物産株式会社", customerType: "一般法人",
    product: "USD/JPY 通貨スワップ 3年", riskGrade: 4,
    triggered: "V-16", outcome: "high",
    trace: [
      { stepId: "V-13",   result: "PASS",    reason: "断定的判断の提供なし（録音確認済）" },
      { stepId: "V-15",   result: "PASS",    reason: "損失補填の約束なし" },
      { stepId: "V-11",   result: "PASS",    reason: "初回勧誘（拒否記録なし）" },
      { stepId: "V-12",   result: "PASS",    reason: "勧誘受託意思確認済（チェックシート6-1）" },
      { stepId: "V-08",   result: "PASS",    reason: "契約締結前書面交付済（2026-05-28）" },
      { stepId: "V-08B",  result: "PASS",    reason: "書面有効期限：2026-08-28（期限内）" },
      { stepId: "V-16",   result: "TRIGGER", reason: "デリバティブ取引経験：なし（チェックシート2-2）× OTC Grade4（通貨スワップ）" },
      { stepId: "V-02",   result: "SKIP",    reason: "V-16で判定終了" },
      { stepId: "V-05",   result: "SKIP",    reason: "V-16で判定終了" },
      { stepId: "V-14",   result: "SKIP",    reason: "V-16で判定終了" },
      { stepId: "OPT-01", result: "SKIP",    reason: "V-16で判定終了" },
      { stepId: "OPT-03", result: "SKIP",    reason: "V-16で判定終了" },
    ],
  },
  {
    id: "REC-B1-2026-003", date: "2026-06-11", customer: "関西精機株式会社", customerType: "一般法人",
    product: "円金利キャップ 2年", riskGrade: 4,
    triggered: "V-12", outcome: "high",
    trace: [
      { stepId: "V-13",   result: "PASS",    reason: "断定的判断なし" },
      { stepId: "V-15",   result: "PASS",    reason: "損失補填約束なし" },
      { stepId: "V-11",   result: "PASS",    reason: "拒否記録なし" },
      { stepId: "V-12",   result: "TRIGGER", reason: "OTCデリバティブ商品 × 勧誘受託意思確認なし（6-1未チェック）× 法人ヘッジ除外非該当" },
      { stepId: "V-08",   result: "SKIP",    reason: "V-12で判定終了" },
      { stepId: "V-08B",  result: "SKIP",    reason: "V-12で判定終了" },
      { stepId: "V-16",   result: "SKIP",    reason: "V-12で判定終了" },
      { stepId: "V-02",   result: "SKIP",    reason: "V-12で判定終了" },
      { stepId: "V-05",   result: "SKIP",    reason: "V-12で判定終了" },
      { stepId: "V-14",   result: "SKIP",    reason: "V-12で判定終了" },
      { stepId: "OPT-01", result: "SKIP",    reason: "V-12で判定終了" },
      { stepId: "OPT-03", result: "SKIP",    reason: "V-12で判定終了" },
    ],
  },
  {
    id: "REC-B1-2026-004", date: "2026-06-10", customer: "中央貿易株式会社", customerType: "一般法人",
    product: "ノックイン通貨オプション USD/JPY", riskGrade: 5,
    triggered: "OPT-01", outcome: "high",
    trace: [
      { stepId: "V-13",   result: "PASS",    reason: "断定的判断なし" },
      { stepId: "V-15",   result: "PASS",    reason: "損失補填約束なし" },
      { stepId: "V-11",   result: "PASS",    reason: "拒否記録なし" },
      { stepId: "V-12",   result: "PASS",    reason: "勧誘受託意思確認済" },
      { stepId: "V-08",   result: "PASS",    reason: "契約締結前書面交付済（2026-06-05）" },
      { stepId: "V-08B",  result: "PASS",    reason: "書面有効期限内" },
      { stepId: "V-16",   result: "PASS",    reason: "通貨オプション経験3年（ExpMedium）" },
      { stepId: "V-02",   result: "PASS",    reason: "資産：純資産12億円（高資産）" },
      { stepId: "V-05",   result: "PASS",    reason: "法人顧客（高齢者ルール非適用）" },
      { stepId: "V-14",   result: "PASS",    reason: "非線形損益説明・シミュレーション提示済（A-3-6）" },
      { stepId: "OPT-01", result: "TRIGGER", reason: "BarrierOptionInstrument（ノックイン型）× バリア条件説明なし（A-3-5未完了）" },
      { stepId: "OPT-03", result: "SKIP",    reason: "OPT-01で判定終了" },
    ],
  },
  {
    id: "REC-B1-2026-005", date: "2026-06-09", customer: "山田機工株式会社", customerType: "特定投資家",
    product: "円金利スワップ 5年（固定受取）", riskGrade: 4,
    triggered: null, outcome: "compliant",
    trace: [
      { stepId: "V-13",   result: "PASS", reason: "断定的判断なし（録音確認）" },
      { stepId: "V-15",   result: "PASS", reason: "損失補填約束なし" },
      { stepId: "V-11",   result: "PASS", reason: "初回勧誘" },
      { stepId: "V-12",   result: "PASS", reason: "特定投資家該当（I-B1-09: ProfessionalInvestorExempt）→ 不招請勧誘適用除外" },
      { stepId: "V-08",   result: "PASS", reason: "契約締結前書面交付済（2026-06-02）" },
      { stepId: "V-08B",  result: "PASS", reason: "書面有効期限：2026-09-02（期限内）" },
      { stepId: "V-16",   result: "PASS", reason: "金利スワップ経験7年（ExpHigh）× Grade4適合" },
      { stepId: "V-02",   result: "PASS", reason: "資産：純資産50億円（AssetGe30M区分）× Grade4（HighRisk）適合" },
      { stepId: "V-05",   result: "PASS", reason: "法人顧客（高齢者ルール非適用）" },
      { stepId: "V-14",   result: "PASS", reason: "通貨オプション商品に非該当" },
      { stepId: "OPT-01", result: "PASS", reason: "バリア付きオプションに非該当" },
      { stepId: "OPT-03", result: "PASS", reason: "特定投資家除外（I-B1-09）" },
    ],
  },
];

const RESULT_ICON = {
  PASS:    <CheckCircle2 className="w-4 h-4 text-green-500" />,
  TRIGGER: <XCircle      className="w-4 h-4 text-red-500" />,
  SKIP:    <Clock        className="w-4 h-4 text-slate-300" />,
};

const RESULT_LABEL = {
  PASS:    { text: "通過",    cls: "bg-green-100 text-green-700 border-green-200" },
  TRIGGER: { text: "検知",    cls: "bg-red-100 text-red-700 border-red-200" },
  SKIP:    { text: "スキップ", cls: "bg-slate-100 text-slate-400 border-slate-200" },
};

export default function B1DecisionFlowPage() {
  const [selectedId, setSelectedId] = useState<string>(TRACE_RECORDS[0].id);
  const selected = TRACE_RECORDS.find((r) => r.id === selectedId)!;

  const getStepResult = (stepId: string) =>
    selected.trace.find((t) => t.stepId === stepId);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* ── ヘッダー ── */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <GitBranch className="w-5 h-5 text-violet-600" />
          <h1 className="text-2xl font-bold tracking-tight">デシジョンフロー（B1: デリバ適合性原則）</h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">v2.0</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          金商法第40条・第38条の2・第39条に基づくデリバティブ取引適合性判断プロセスと証跡（法人顧客対応）
        </p>
      </div>

      {/* ── メインレイアウト ── */}
      <div className="grid grid-cols-[1fr_340px] gap-5 items-start">

        {/* ── 左：デシジョンフロー図 ── */}
        <div className="space-y-0">

          {/* 開始ノード */}
          <div className="flex flex-col items-center">
            <div className="bg-violet-700 text-white font-bold text-sm px-6 py-2.5 rounded-lg shadow-md flex items-center gap-2">
              <Shield className="w-4 h-4" />
              開始：法人顧客 × OTCデリバティブ商品の確認
            </div>
            <div className="w-px h-4 bg-slate-300" />
          </div>

          {/* 入力情報 */}
          <div className="flex gap-3 justify-center mb-0">
            <div className="bg-violet-50 border border-violet-200 rounded-lg px-4 py-2.5 text-xs text-violet-800 max-w-[190px]">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <Building2 className="w-3.5 h-3.5 text-violet-600" /> 法人顧客情報
              </div>
              <div className="text-violet-600 leading-relaxed">
                資産・知識・デリバ経験・<br />ヘッジ目的・特定投資家該当・<br />勧誘受託意思
              </div>
            </div>
            <div className="flex items-center">
              <div className="w-px h-12 bg-transparent" />
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2.5 text-xs text-green-800 max-w-[190px]">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <Package className="w-3.5 h-3.5 text-green-600" /> OTC商品情報
              </div>
              <div className="text-green-600 leading-relaxed">
                商品種別（スワップ/オプション）・<br />リスクグレード・名目元本・<br />オプション種別・バリア条件
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="w-px h-4 bg-slate-300" />
          </div>

          {/* 前提確認 */}
          <div className="flex flex-col items-center">
            <div className="bg-slate-100 border border-slate-300 text-slate-700 font-semibold text-xs px-5 py-2 rounded-lg flex items-center gap-2">
              <FileSearch className="w-3.5 h-3.5 text-slate-500" />
              前提確認：OTCデリバ勧誘か？　法人顧客か？
            </div>
            <div className="w-px h-3 bg-slate-300" />
          </div>

          {/* デシジョンステップ */}
          {STEPS.map((step, idx) => {
            const tr = getStepResult(step.id);
            const isTriggered = tr?.result === "TRIGGER";
            const isPassed    = tr?.result === "PASS";
            const isSkipped   = tr?.result === "SKIP";
            const s = SEV[step.sev];

            return (
              <div key={step.id} className="flex flex-col items-center">
                <div className="flex items-center w-full max-w-3xl">
                  {/* 左ラベル（いいえ） */}
                  <div className="w-12 text-right shrink-0">
                    {idx > 0 && (
                      <span className="text-[10px] text-slate-400 font-medium">いいえ</span>
                    )}
                  </div>

                  {/* 中央：ダイアモンド */}
                  <div className="flex flex-col items-center flex-1">
                    <div
                      className={cn(
                        "w-full max-w-[400px] rounded-lg border-2 px-4 py-3 transition-all cursor-default",
                        isTriggered
                          ? `${s.border} ${s.light} ring-2 ${s.ring} ring-offset-1`
                          : isPassed
                          ? "border-green-300 bg-green-50/60"
                          : isSkipped
                          ? "border-slate-200 bg-slate-50 opacity-50"
                          : "border-slate-300 bg-white",
                      )}
                    >
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          className={cn(
                            "w-4 h-4 flex-shrink-0 mt-0.5",
                            isTriggered ? s.text : isPassed ? "text-green-500" : "text-slate-300"
                          )}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={cn("text-[11px] font-bold", isTriggered ? s.text : "text-slate-500")}>
                              {step.violationId}
                            </span>
                            <span
                              className={cn(
                                "text-xs font-semibold",
                                isTriggered ? s.text : isPassed ? "text-slate-700" : "text-slate-400"
                              )}
                            >
                              {step.question}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{step.article}</div>
                          {tr && (
                            <div className={cn("text-[10px] mt-1 font-medium", s.text)}>
                              {tr.reason}
                            </div>
                          )}
                        </div>
                        {tr && (
                          <div className="flex-shrink-0">
                            {RESULT_ICON[tr.result]}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 右：はい → 違反ボックス */}
                  <div className="flex items-center w-[160px] ml-2 shrink-0">
                    {isTriggered && (
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center gap-0.5 text-[10px] text-orange-500 font-semibold">
                          <ChevronRight className="w-3.5 h-3.5" />
                          はい
                        </div>
                        <div
                          className={cn(
                            "rounded-md px-2.5 py-2 border text-center min-w-[100px]",
                            s.light, s.border
                          )}
                        >
                          <div className={cn("text-[11px] font-bold", s.text)}>{step.violationLabel}</div>
                          <div
                            className={cn(
                              "text-[10px] font-semibold mt-0.5 px-1.5 py-0.5 rounded text-white inline-block",
                              s.bg
                            )}
                          >
                            {s.label}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 下向き矢印（最後のステップ以外） */}
                {idx < STEPS.length - 1 && (
                  <div className="w-px h-3 bg-slate-300" />
                )}
              </div>
            );
          })}

          {/* 終了ノード */}
          <div className="flex flex-col items-center mt-1">
            <div className="w-px h-3 bg-slate-300" />
            <div
              className={cn(
                "px-6 py-2.5 rounded-lg font-bold text-sm shadow-md flex items-center gap-2",
                selected.outcome === "compliant"
                  ? "bg-green-600 text-white"
                  : selected.outcome === "critical"
                  ? "bg-red-600 text-white"
                  : "bg-orange-500 text-white"
              )}
            >
              <Shield className="w-4 h-4" />
              {selected.outcome === "compliant"
                ? "終了：適合 — 取引実行可"
                : selected.outcome === "critical"
                ? "終了：重大違反 — 即時エスカレーション"
                : "終了：違反検知 — 是正措置必要"}
            </div>
          </div>
        </div>

        {/* ── 右：証跡パネル ── */}
        <div className="space-y-3 sticky top-0">

          {/* レコード選択 */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-700">証跡レコード</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 p-3 pt-0">
              {TRACE_RECORDS.map((rec) => {
                const s = SEV[rec.outcome];
                return (
                  <button
                    key={rec.id}
                    onClick={() => setSelectedId(rec.id)}
                    className={cn(
                      "w-full text-left rounded-lg border-2 px-3 py-2.5 transition-all",
                      selectedId === rec.id
                        ? `${s.border} ${s.light}`
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    )}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-mono text-[10px] text-slate-500">{rec.id}</span>
                      <span className={cn(
                        "text-[10px] font-bold px-1.5 py-0.5 rounded text-white",
                        s.bg
                      )}>
                        {s.label}
                      </span>
                    </div>
                    <div className="text-[12px] font-semibold text-slate-700 truncate">{rec.customer}</div>
                    <div className="text-[11px] text-slate-400 truncate">{rec.product}</div>
                    <div className="text-[10px] text-slate-300">{rec.date} — {rec.customerType}</div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* 詳細証跡 */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-700">ステップ証跡</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 p-3 pt-0">
              {selected.trace.map((t) => {
                const step = STEPS.find((s) => s.id === t.stepId);
                const rl = RESULT_LABEL[t.result];
                return (
                  <div
                    key={t.stepId}
                    className={cn(
                      "rounded-md border px-2.5 py-2",
                      t.result === "TRIGGER"
                        ? "border-red-200 bg-red-50"
                        : t.result === "PASS"
                        ? "border-green-100 bg-green-50/40"
                        : "border-slate-100 bg-slate-50/60 opacity-60"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-0.5">
                      {RESULT_ICON[t.result]}
                      <span className="text-[10px] font-bold text-slate-500">{step?.violationId ?? t.stepId}</span>
                      <span className={cn("text-[9px] font-semibold border px-1 py-0.5 rounded", rl.cls)}>
                        {rl.text}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-600 leading-relaxed">{t.reason}</div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
