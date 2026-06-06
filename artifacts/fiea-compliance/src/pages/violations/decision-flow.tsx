import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  User, Package, ChevronRight, CheckCircle2, XCircle,
  AlertTriangle, Clock, Shield, FileSearch, GitBranch,
} from "lucide-react";

/* ── 判定レベル定義 ───────────────────────────────────────────────── */
const SEV = {
  critical: { label: "クリティカル", bg: "bg-red-600",    border: "border-red-500",   text: "text-red-700",   light: "bg-red-50",   ring: "ring-red-400" },
  high:     { label: "ハイ",         bg: "bg-orange-500", border: "border-orange-400", text: "text-orange-700", light: "bg-orange-50", ring: "ring-orange-400" },
  medium:   { label: "ミディアム",   bg: "bg-yellow-400", border: "border-yellow-400", text: "text-yellow-700", light: "bg-yellow-50", ring: "ring-yellow-400" },
  compliant:{ label: "適合",         bg: "bg-green-600",  border: "border-green-500",  text: "text-green-700", light: "bg-green-50",  ring: "ring-green-400" },
} as const;
type SevKey = keyof typeof SEV;

/* ── デシジョンステップ ────────────────────────────────────────────── */
interface Step {
  id: string;
  question: string;
  violationId: string;
  violationLabel: string;
  sev: SevKey;
  article: string;
}
const STEPS: Step[] = [
  { id: "V-08", question: "説明記録なし",                         violationId: "V-08", violationLabel: "説明義務違反",       sev: "critical", article: "金商法第37条の3" },
  { id: "V-01", question: "デリバティブ未経験 × 超高リスク",      violationId: "V-01", violationLabel: "勧誘ブロック",       sev: "critical", article: "金商法第40条" },
  { id: "V-02", question: "低資産 × 高リスク",                    violationId: "V-02", violationLabel: "上席承認",           sev: "high",     article: "金商法第40条" },
  { id: "V-03", question: "元本保全重視 × 高リスク",              violationId: "V-03", violationLabel: "再確認",             sev: "medium",   article: "金商法第40条" },
  { id: "V-04", question: "75歳以上 × 複雑商品",                  violationId: "V-04", violationLabel: "高齢者プロトコル",   sev: "high",     article: "内閣府令第117条" },
  { id: "V-05", question: "75歳以上 × 低資産 × 超高リスク",       violationId: "V-05", violationLabel: "即時エスカレーション",sev: "critical", article: "内閣府令第117条" },
  { id: "V-06", question: "リスク許容度を超過",                   violationId: "V-06", violationLabel: "不適合",             sev: "high",     article: "金商法第40条" },
  { id: "V-07", question: "高流動性ニーズ × 低流動性商品",         violationId: "V-07", violationLabel: "再確認",             sev: "medium",   article: "金商法第40条" },
  { id: "V-09", question: "低知識 × 複雑商品 × 標準説明のみ",     violationId: "V-09", violationLabel: "要説明強化",         sev: "medium",   article: "金商法第37条の3" },
  { id: "V-10", question: "暗号資産未経験 × 低資産 × 暗号資産",   violationId: "V-10", violationLabel: "勧誘ブロック",       sev: "critical", article: "金商法第40条の2" },
];

/* ── サンプル証跡レコード ─────────────────────────────────────────── */
interface TraceResult { stepId: string; result: "PASS" | "TRIGGER" | "SKIP"; reason: string; }
interface TraceRecord {
  id: string; date: string; customer: string; age: number;
  product: string; riskGrade: number;
  triggered: string | null;
  outcome: SevKey;
  trace: TraceResult[];
}

const TRACE_RECORDS: TraceRecord[] = [
  {
    id: "REC-2026-001", date: "2026-06-04", customer: "山田 太郎", age: 78,
    product: "外国為替証拠金取引（FX）", riskGrade: 5,
    triggered: "V-01", outcome: "critical",
    trace: [
      { stepId: "V-08", result: "PASS",    reason: "説明記録あり（2026-06-04 担当者：田中）" },
      { stepId: "V-01", result: "TRIGGER", reason: "デリバティブ取引経験：なし ／ リスクグレード：5（超高）" },
      { stepId: "V-02", result: "SKIP",    reason: "V-01で判定終了" },
      { stepId: "V-03", result: "SKIP",    reason: "V-01で判定終了" },
      { stepId: "V-04", result: "SKIP",    reason: "V-01で判定終了" },
      { stepId: "V-05", result: "SKIP",    reason: "V-01で判定終了" },
      { stepId: "V-06", result: "SKIP",    reason: "V-01で判定終了" },
      { stepId: "V-07", result: "SKIP",    reason: "V-01で判定終了" },
      { stepId: "V-09", result: "SKIP",    reason: "V-01で判定終了" },
      { stepId: "V-10", result: "SKIP",    reason: "V-01で判定終了" },
    ],
  },
  {
    id: "REC-2026-002", date: "2026-06-04", customer: "鈴木 花子", age: 76,
    product: "仕組み債（EB債）", riskGrade: 4,
    triggered: "V-04", outcome: "high",
    trace: [
      { stepId: "V-08", result: "PASS",    reason: "説明記録あり（2026-06-04）" },
      { stepId: "V-01", result: "PASS",    reason: "株式CFD経験あり（5年）" },
      { stepId: "V-02", result: "PASS",    reason: "資産：3,200万円（低資産に非該当）" },
      { stepId: "V-03", result: "PASS",    reason: "投資目的：バランス型" },
      { stepId: "V-04", result: "TRIGGER", reason: "年齢：76歳（75歳以上）× 複雑商品（仕組み債）" },
      { stepId: "V-05", result: "SKIP",    reason: "V-04で判定終了" },
      { stepId: "V-06", result: "SKIP",    reason: "V-04で判定終了" },
      { stepId: "V-07", result: "SKIP",    reason: "V-04で判定終了" },
      { stepId: "V-09", result: "SKIP",    reason: "V-04で判定終了" },
      { stepId: "V-10", result: "SKIP",    reason: "V-04で判定終了" },
    ],
  },
  {
    id: "REC-2026-003", date: "2026-06-03", customer: "佐藤 健一", age: 42,
    product: "国内株式インデックスファンド", riskGrade: 2,
    triggered: null, outcome: "compliant",
    trace: [
      { stepId: "V-08", result: "PASS", reason: "説明記録あり（2026-06-03）" },
      { stepId: "V-01", result: "PASS", reason: "デリバティブ未使用商品、リスクグレード：2" },
      { stepId: "V-02", result: "PASS", reason: "資産：8,500万円 × リスクグレード：2（非高リスク）" },
      { stepId: "V-03", result: "PASS", reason: "投資目的：成長型" },
      { stepId: "V-04", result: "PASS", reason: "年齢：42歳" },
      { stepId: "V-05", result: "PASS", reason: "年齢：42歳" },
      { stepId: "V-06", result: "PASS", reason: "リスク許容度：3（レベル2の商品に適合）" },
      { stepId: "V-07", result: "PASS", reason: "流動性ニーズ：低 × 商品流動性：高" },
      { stepId: "V-09", result: "PASS", reason: "投資経験：15年（複雑性に適合）" },
      { stepId: "V-10", result: "PASS", reason: "暗号資産商品に非該当" },
    ],
  },
  {
    id: "REC-2026-004", date: "2026-06-03", customer: "高橋 美咲", age: 35,
    product: "暗号資産ファンド", riskGrade: 5,
    triggered: "V-10", outcome: "critical",
    trace: [
      { stepId: "V-08", result: "PASS",    reason: "説明記録あり（2026-06-03）" },
      { stepId: "V-01", result: "PASS",    reason: "暗号資産はデリバティブ区分外" },
      { stepId: "V-02", result: "PASS",    reason: "資産：500万円（低資産）× リスクグレード：5だがV-02の高リスク閾値外" },
      { stepId: "V-03", result: "PASS",    reason: "投資目的：成長型（元本保全重視に非該当）" },
      { stepId: "V-04", result: "PASS",    reason: "年齢：35歳" },
      { stepId: "V-05", result: "PASS",    reason: "年齢：35歳" },
      { stepId: "V-06", result: "PASS",    reason: "リスク許容度：4" },
      { stepId: "V-07", result: "PASS",    reason: "流動性ニーズ：低" },
      { stepId: "V-09", result: "PASS",    reason: "暗号資産経験：なしだが説明強化済み" },
      { stepId: "V-10", result: "TRIGGER", reason: "暗号資産取引経験：なし × 資産：500万円（低資産）× 商品種別：暗号資産ファンド" },
    ],
  },
  {
    id: "REC-2026-005", date: "2026-06-02", customer: "渡辺 隆", age: 55,
    product: "新興国債券ファンド", riskGrade: 3,
    triggered: "V-09", outcome: "medium",
    trace: [
      { stepId: "V-08", result: "PASS",    reason: "説明記録あり（2026-06-02）" },
      { stepId: "V-01", result: "PASS",    reason: "リスクグレード：3" },
      { stepId: "V-02", result: "PASS",    reason: "資産：1,200万円 × リスクグレード：3" },
      { stepId: "V-03", result: "PASS",    reason: "投資目的：バランス型" },
      { stepId: "V-04", result: "PASS",    reason: "年齢：55歳" },
      { stepId: "V-05", result: "PASS",    reason: "年齢：55歳" },
      { stepId: "V-06", result: "PASS",    reason: "リスク許容度：3（商品グレードに適合）" },
      { stepId: "V-07", result: "PASS",    reason: "流動性ニーズ：中 × 商品流動性：中" },
      { stepId: "V-09", result: "TRIGGER", reason: "投資知識レベル：低 × 商品複雑性：高（新興国債券）× 説明：標準のみ" },
      { stepId: "V-10", result: "SKIP",    reason: "V-09で判定終了" },
    ],
  },
];

/* ── ユーティリティ ────────────────────────────────────────────────── */
const RESULT_ICON = {
  PASS:    <CheckCircle2 className="w-4 h-4 text-green-500" />,
  TRIGGER: <XCircle      className="w-4 h-4 text-red-500" />,
  SKIP:    <Clock        className="w-4 h-4 text-slate-300" />,
};

const RESULT_LABEL = {
  PASS:    { text: "通過",   cls: "bg-green-100 text-green-700 border-green-200" },
  TRIGGER: { text: "検知",   cls: "bg-red-100 text-red-700 border-red-200" },
  SKIP:    { text: "スキップ", cls: "bg-slate-100 text-slate-400 border-slate-200" },
};

/* ══════════════════════════════════════════════════════════════════ */
export default function DecisionFlowPage() {
  const [selectedId, setSelectedId] = useState<string>(TRACE_RECORDS[0].id);
  const selected = TRACE_RECORDS.find((r) => r.id === selectedId)!;

  const getStepResult = (stepId: string) =>
    selected.trace.find((t) => t.stepId === stepId);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* ── ヘッダー ── */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <GitBranch className="w-5 h-5 text-blue-600" />
          <h1 className="text-2xl font-bold tracking-tight">デシジョンフロー</h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">適合性判断プロセス</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          金融商品取引法第40条（適合性原則）および第37条の3（説明義務）に基づく判断プロセスと証跡
        </p>
      </div>

      {/* ── メインレイアウト：フロー図 + 証跡パネル ── */}
      <div className="grid grid-cols-[1fr_340px] gap-5 items-start">

        {/* ── 左：デシジョンフロー図 ── */}
        <div className="space-y-0">

          {/* 開始ノード */}
          <div className="flex flex-col items-center">
            <div className="bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-lg shadow-md flex items-center gap-2">
              <Shield className="w-4 h-4" />
              開始：顧客と商品の確認
            </div>
            <div className="w-px h-4 bg-slate-300" />
          </div>

          {/* 入力情報 */}
          <div className="flex gap-3 justify-center mb-0">
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-xs text-blue-800 max-w-[180px]">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <User className="w-3.5 h-3.5 text-blue-600" /> 顧客情報
              </div>
              <div className="text-blue-600 leading-relaxed">年齢・資産・知識・経験・<br/>目的・流動性ニーズ・<br/>リスク許容度</div>
            </div>
            <div className="flex items-center">
              <div className="w-px h-12 bg-transparent" />
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2.5 text-xs text-green-800 max-w-[180px]">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <Package className="w-3.5 h-3.5 text-green-600" /> 商品情報
              </div>
              <div className="text-green-600 leading-relaxed">リスクグレード・複雑性・<br/>流動性・商品種別</div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="w-px h-4 bg-slate-300" />
          </div>

          {/* 前提確認 */}
          <div className="flex flex-col items-center">
            <div className="bg-slate-100 border border-slate-300 text-slate-700 font-semibold text-xs px-5 py-2 rounded-lg flex items-center gap-2">
              <FileSearch className="w-3.5 h-3.5 text-slate-500" />
              前提確認：勧誘か？　説明記録があるか？
            </div>
            <div className="w-px h-3 bg-slate-300" />
          </div>

          {/* ── デシジョンステップ ── */}
          {STEPS.map((step, idx) => {
            const tr = getStepResult(step.id);
            const isTriggered = tr?.result === "TRIGGER";
            const isPassed    = tr?.result === "PASS";
            const isSkipped   = tr?.result === "SKIP";
            const s = SEV[step.sev];

            return (
              <div key={step.id} className="flex flex-col items-center">
                {/* 行：左の"いいえ"ラベル + ダイアモンド + 右の"はい"→違反ボックス */}
                <div className="flex items-center w-full max-w-3xl">
                  {/* 左ラベル（いいえ）*/}
                  <div className="w-12 text-right shrink-0">
                    {idx > 0 && (
                      <span className="text-[10px] text-slate-400 font-medium">いいえ</span>
                    )}
                  </div>

                  {/* 中央：ダイアモンド型判定ノード */}
                  <div className="flex-1 flex justify-center px-2">
                    <div
                      className={cn(
                        "relative border-2 rounded-md px-4 py-2.5 text-xs font-medium text-center transition-all",
                        isTriggered
                          ? `${s.light} ${s.border} ring-2 ${s.ring} ${s.text}`
                          : isPassed
                          ? "bg-white border-green-300 text-slate-700"
                          : isSkipped
                          ? "bg-slate-50 border-slate-200 text-slate-400"
                          : "bg-white border-slate-300 text-slate-600"
                      )}
                      style={{ clipPath: "polygon(12px 0%, calc(100% - 12px) 0%, 100% 50%, calc(100% - 12px) 100%, 12px 100%, 0% 50%)" }}
                    >
                      <span className={cn(isSkipped && "opacity-50")}>
                        {step.question}
                      </span>
                    </div>
                  </div>

                  {/* 右："はい"→違反ボックス */}
                  <div className="w-52 shrink-0 flex items-center gap-1.5">
                    {isTriggered || (!tr) ? (
                      <>
                        <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">はい</span>
                        <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                        <div className={cn(
                          "flex-1 rounded px-2 py-1.5 text-xs font-bold text-white shadow-sm",
                          s.bg,
                          isTriggered ? "ring-2 ring-offset-1 ring-current opacity-100" : "opacity-40"
                        )}>
                          <div className="font-mono text-[10px] opacity-80">{step.violationId}</div>
                          <div>{step.violationLabel}</div>
                        </div>
                      </>
                    ) : (
                      <div className="flex-1" />
                    )}
                  </div>
                </div>

                {/* 縦の接続線（最後のステップ以外）*/}
                {idx < STEPS.length - 1 && (
                  <div className="w-px h-3 bg-slate-300" />
                )}
              </div>
            );
          })}

          {/* 適合ノード */}
          <div className="flex flex-col items-center mt-0">
            <div className="flex items-center">
              <div className="w-12 text-right shrink-0">
                <span className="text-[10px] text-slate-400 font-medium">いいえ</span>
              </div>
              <div className="flex-1 flex justify-center px-2">
                <div className="w-px h-3 bg-slate-300" />
              </div>
              <div className="w-52 shrink-0" />
            </div>
            <div
              className={cn(
                "border-2 rounded-lg px-8 py-3 font-bold text-sm flex items-center gap-2 shadow transition-all",
                selected.outcome === "compliant"
                  ? "bg-green-600 border-green-500 text-white ring-2 ring-green-400 ring-offset-1"
                  : "bg-green-50 border-green-300 text-green-700 opacity-50"
              )}
            >
              <CheckCircle2 className="w-5 h-5" />
              上記なし → 適合（Compliant）
            </div>
          </div>

          {/* ── 凡例 ── */}
          <Card className="mt-5 bg-slate-50 border-slate-200">
            <CardContent className="px-5 py-3">
              <div className="text-[11px] font-semibold text-slate-500 mb-2">判定結果（優先度）</div>
              <div className="grid grid-cols-4 gap-2">
                {(["critical","high","medium","compliant"] as SevKey[]).map((k) => (
                  <div key={k} className={cn("rounded px-2 py-1.5 border text-[10px]", SEV[k].light, SEV[k].border)}>
                    <div className={cn("font-bold text-[11px] mb-0.5", SEV[k].text)}>{SEV[k].label}</div>
                    <div className="text-slate-500 leading-snug">
                      {k === "critical" && "重大な法令違反。勧誘の中止・即時対応が必要。"}
                      {k === "high"     && "高い違反リスク。承認・再確認・エスカレーション等の対応が必要。"}
                      {k === "medium"   && "説明の不足やリスクの不一致。説明強化や再確認が必要。"}
                      {k === "compliant"&& "いずれの違反にも該当せず、適合と判断。"}
                    </div>
                  </div>
                ))}
              </div>
              <div className={cn("mt-2 text-[10px] text-slate-400 border-t border-slate-200 pt-2")}>
                本フローは、金融商品取引法第40条（適合性原則）および第37条の3（契約締結前の情報提供等）に基づく判断プロセスの一例です。
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── 右：証跡パネル ── */}
        <div className="space-y-3 sticky top-4">
          <Card className="border-slate-200">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <FileSearch className="w-4 h-4 text-blue-500" />
                判断証跡ビューア
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {TRACE_RECORDS.map((rec) => {
                const s = SEV[rec.outcome];
                const isActive = rec.id === selectedId;
                return (
                  <button
                    key={rec.id}
                    onClick={() => setSelectedId(rec.id)}
                    className={cn(
                      "w-full text-left rounded-lg border p-2.5 transition-all text-xs",
                      isActive
                        ? `${s.light} ${s.border} ring-1 ${s.ring}`
                        : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-[10px] text-slate-500">{rec.id}</span>
                      <Badge
                        variant="outline"
                        className={cn("text-[9px] font-bold border px-1.5", s.light, s.border, s.text)}
                      >
                        {rec.triggered ?? "適合"}
                      </Badge>
                    </div>
                    <div className="font-semibold text-slate-700">{rec.customer}（{rec.age}歳）</div>
                    <div className="text-slate-500 truncate">{rec.product}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{rec.date}</div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* ── 選択レコードの詳細証跡 ── */}
          <Card className="border-slate-200">
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-semibold text-slate-600">判断ステップ詳細</CardTitle>
                <Badge
                  variant="outline"
                  className={cn("text-[10px] font-bold border", SEV[selected.outcome].light, SEV[selected.outcome].border, SEV[selected.outcome].text)}
                >
                  {SEV[selected.outcome].label}
                </Badge>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                <span className="font-semibold text-slate-700">{selected.customer}</span>
                {" "}/ {selected.product}
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="space-y-1.5">
                {selected.trace.map((tr) => {
                  const step = STEPS.find((s) => s.id === tr.stepId)!;
                  const rl = RESULT_LABEL[tr.result];
                  return (
                    <div
                      key={tr.stepId}
                      className={cn(
                        "rounded-md border px-2.5 py-2 text-[10px]",
                        tr.result === "TRIGGER"
                          ? "bg-red-50 border-red-200"
                          : tr.result === "PASS"
                          ? "bg-green-50/60 border-green-200"
                          : "bg-slate-50 border-slate-200 opacity-60"
                      )}
                    >
                      <div className="flex items-center gap-1.5 mb-0.5">
                        {RESULT_ICON[tr.result]}
                        <span className="font-mono font-bold text-slate-600">{tr.stepId}</span>
                        <span className={cn("ml-auto border rounded px-1 py-px font-bold text-[9px]", rl.cls)}>
                          {rl.text}
                        </span>
                      </div>
                      <div className="text-slate-500 font-medium text-[10px] mb-0.5">
                        {step?.question}
                      </div>
                      <div className={cn(
                        "leading-snug",
                        tr.result === "TRIGGER" ? "text-red-600 font-semibold" :
                        tr.result === "PASS"    ? "text-green-700" : "text-slate-400"
                      )}>
                        {tr.reason}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 最終判定 */}
              <div className={cn(
                "mt-3 rounded-lg border p-2.5 text-xs font-bold flex items-center gap-2",
                SEV[selected.outcome].light, SEV[selected.outcome].border, SEV[selected.outcome].text
              )}>
                {selected.outcome === "compliant"
                  ? <CheckCircle2 className="w-4 h-4 text-green-600" />
                  : <AlertTriangle className="w-4 h-4" />}
                <div>
                  <div className="text-[10px] font-normal opacity-70 mb-0.5">最終判定</div>
                  {selected.triggered
                    ? `${selected.triggered} 検知 — ${SEV[selected.outcome].label}`
                    : "適合（Compliant） — 全ルール通過"}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
