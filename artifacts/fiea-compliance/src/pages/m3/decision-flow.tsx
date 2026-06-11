import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ChevronRight, CheckCircle2, XCircle,
  AlertTriangle, Clock, Shield, FileSearch, GitBranch, Megaphone, Layout,
} from "lucide-react";

const SEV = {
  critical: { label: "クリティカル", bg: "bg-red-600",    border: "border-red-500",    text: "text-red-700",    light: "bg-red-50",    ring: "ring-red-400"    },
  high:     { label: "ハイ",         bg: "bg-orange-500", border: "border-orange-400", text: "text-orange-700", light: "bg-orange-50", ring: "ring-orange-400" },
  medium:   { label: "ミディアム",   bg: "bg-yellow-400", border: "border-yellow-400", text: "text-yellow-700", light: "bg-yellow-50", ring: "ring-yellow-400" },
  compliant:{ label: "適合",         bg: "bg-green-600",  border: "border-green-500",  text: "text-green-700",  light: "bg-green-50",  ring: "ring-green-400"  },
} as const;
type SevKey = keyof typeof SEV;

interface Step {
  id: string; question: string; violationId: string; violationLabel: string; sev: SevKey; article: string;
}

const STEPS: Step[] = [
  { id: "V-M3-01", question: "広告に虚偽・誇大な表示がないか",             violationId: "V-M3-01", violationLabel: "虚偽・誇大広告",       sev: "critical", article: "第37条第1項" },
  { id: "V-M3-02", question: "リスク（元本割れ等）が適切に記載されているか", violationId: "V-M3-02", violationLabel: "リスク未記載",         sev: "critical", article: "第37条第1項" },
  { id: "V-M3-03", question: "手数料・費用が明瞭に記載されているか",         violationId: "V-M3-03", violationLabel: "手数料未記載",         sev: "high",     article: "第37条第2項" },
  { id: "V-M3-04", question: "他社比較表示が事実に基づいているか",           violationId: "V-M3-04", violationLabel: "比較広告違反",         sev: "high",     article: "第37条第1項" },
  { id: "V-M3-05", question: "広告配信前に社内審査・承認が完了しているか",   violationId: "V-M3-05", violationLabel: "事前審査未了",         sev: "critical", article: "府令第72条"  },
  { id: "V-M3-06", question: "承認された媒体・フォーマットで配信されているか", violationId: "V-M3-06", violationLabel: "媒体承認違反",        sev: "high",     article: "府令第73条"  },
  { id: "V-M3-07", question: "免責事項・注意喚起が適切に記載されているか",   violationId: "V-M3-07", violationLabel: "免責事項欠如",         sev: "medium",   article: "第37条第2項" },
  { id: "V-M3-08", question: "過去実績の表示基準に違反していないか",         violationId: "V-M3-08", violationLabel: "実績表示違反",         sev: "high",     article: "第37条第1項" },
];

interface TraceResult { stepId: string; result: "PASS" | "TRIGGER" | "SKIP"; reason: string; }
interface TraceRecord {
  id: string; date: string; media: string; product: string;
  format: string; triggered: string | null; outcome: SevKey; trace: TraceResult[];
}

const TRACE_RECORDS: TraceRecord[] = [
  {
    id: "ADV-2026-001", date: "2026-06-09", media: "Web バナー広告", product: "FX証拠金取引",
    format: "300×250px HTML5", triggered: "V-M3-02", outcome: "critical",
    trace: [
      { stepId: "V-M3-01", result: "PASS",    reason: "「確実に利益が出る」等の表示なし" },
      { stepId: "V-M3-02", result: "TRIGGER", reason: "元本割れリスクの記載が一切なし（FX取引の損失リスク必須記載）" },
      { stepId: "V-M3-03", result: "SKIP",    reason: "V-M3-02で判定終了" },
      { stepId: "V-M3-04", result: "SKIP",    reason: "V-M3-02で判定終了" },
      { stepId: "V-M3-05", result: "SKIP",    reason: "V-M3-02で判定終了" },
      { stepId: "V-M3-06", result: "SKIP",    reason: "V-M3-02で判定終了" },
      { stepId: "V-M3-07", result: "SKIP",    reason: "V-M3-02で判定終了" },
      { stepId: "V-M3-08", result: "SKIP",    reason: "V-M3-02で判定終了" },
    ],
  },
  {
    id: "ADV-2026-002", date: "2026-06-08", media: "SNS（Instagram）", product: "国内株式ファンド",
    format: "1080×1080px 画像", triggered: "V-M3-05", outcome: "critical",
    trace: [
      { stepId: "V-M3-01", result: "PASS",    reason: "誇大表現なし" },
      { stepId: "V-M3-02", result: "PASS",    reason: "リスク記載あり（小文字）" },
      { stepId: "V-M3-03", result: "PASS",    reason: "信託報酬：年0.3%の記載あり" },
      { stepId: "V-M3-04", result: "PASS",    reason: "他社比較表示なし" },
      { stepId: "V-M3-05", result: "TRIGGER", reason: "広告審査承認日：なし（審査担当者未設定のまま配信）" },
      { stepId: "V-M3-06", result: "SKIP",    reason: "V-M3-05で判定終了" },
      { stepId: "V-M3-07", result: "SKIP",    reason: "V-M3-05で判定終了" },
      { stepId: "V-M3-08", result: "SKIP",    reason: "V-M3-05で判定終了" },
    ],
  },
  {
    id: "ADV-2026-003", date: "2026-06-07", media: "新聞折込チラシ", product: "外国債券ファンド",
    format: "A4両面", triggered: null, outcome: "compliant",
    trace: [
      { stepId: "V-M3-01", result: "PASS", reason: "誇大表現なし・事実ベースの記載のみ" },
      { stepId: "V-M3-02", result: "PASS", reason: "外国為替リスク・デフォルトリスクの記載あり" },
      { stepId: "V-M3-03", result: "PASS", reason: "購入時手数料・信託報酬すべて明記" },
      { stepId: "V-M3-04", result: "PASS", reason: "比較広告なし" },
      { stepId: "V-M3-05", result: "PASS", reason: "審査承認済み（2026-06-05 法務・コンプライアンス部）" },
      { stepId: "V-M3-06", result: "PASS", reason: "新聞折込チラシ：承認済み媒体" },
      { stepId: "V-M3-07", result: "PASS", reason: "免責事項・注意喚起文を下段に記載" },
      { stepId: "V-M3-08", result: "PASS", reason: "実績表示なし" },
    ],
  },
  {
    id: "ADV-2026-004", date: "2026-06-06", media: "TV CM（30秒）", product: "投資信託（バランス型）",
    format: "映像・音声", triggered: "V-M3-08", outcome: "high",
    trace: [
      { stepId: "V-M3-01", result: "PASS",    reason: "誇大表現なし" },
      { stepId: "V-M3-02", result: "PASS",    reason: "リスク注記あり（ナレーション）" },
      { stepId: "V-M3-03", result: "PASS",    reason: "手数料詳細はQRコードで補足" },
      { stepId: "V-M3-04", result: "PASS",    reason: "比較広告なし" },
      { stepId: "V-M3-05", result: "PASS",    reason: "審査完了（2026-06-01）" },
      { stepId: "V-M3-06", result: "PASS",    reason: "TV CM：承認済み媒体" },
      { stepId: "V-M3-07", result: "PASS",    reason: "免責テロップあり" },
      { stepId: "V-M3-08", result: "TRIGGER", reason: "「昨年リターン+15%」の表示が府令基準（同一期間・費用控除後）を満たしていない" },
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

export default function M3DecisionFlowPage() {
  const [selectedId, setSelectedId] = useState<string>(TRACE_RECORDS[0].id);
  const selected = TRACE_RECORDS.find((r) => r.id === selectedId)!;
  const getStepResult = (stepId: string) => selected.trace.find((t) => t.stepId === stepId);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <GitBranch className="w-5 h-5 text-amber-600" />
          <h1 className="text-2xl font-bold tracking-tight">デシジョンフロー（M3）</h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">広告規制判断プロセス</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          金融商品取引法第37条・第37条の2（広告規制）に基づく広告審査・配信適合判断プロセスと証跡
        </p>
      </div>

      <div className="grid grid-cols-[1fr_340px] gap-5 items-start">
        <div className="space-y-0">
          <div className="flex flex-col items-center">
            <div className="bg-amber-700 text-white font-bold text-sm px-6 py-2.5 rounded-lg shadow-md flex items-center gap-2">
              <Shield className="w-4 h-4" />
              開始：広告素材・媒体情報の確認
            </div>
            <div className="w-px h-4 bg-slate-300" />
          </div>

          <div className="flex gap-3 justify-center mb-0">
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 text-xs text-amber-800 max-w-[180px]">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <Megaphone className="w-3.5 h-3.5 text-amber-600" /> 広告情報
              </div>
              <div className="text-amber-600 leading-relaxed">媒体種別・フォーマット・<br/>配信日・審査状況</div>
            </div>
            <div className="flex items-center"><div className="w-px h-12 bg-transparent" /></div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-xs text-blue-800 max-w-[180px]">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <Layout className="w-3.5 h-3.5 text-blue-600" /> 記載内容
              </div>
              <div className="text-blue-600 leading-relaxed">表示内容・リスク記載・<br/>手数料・実績表示・<br/>免責事項</div>
            </div>
          </div>

          <div className="flex justify-center"><div className="w-px h-4 bg-slate-300" /></div>

          <div className="flex flex-col items-center">
            <div className="bg-slate-100 border border-slate-300 text-slate-700 font-semibold text-xs px-5 py-2 rounded-lg flex items-center gap-2">
              <FileSearch className="w-3.5 h-3.5 text-slate-500" />
              前提確認：金融商品取引の広告に該当するか？
            </div>
            <div className="w-px h-3 bg-slate-300" />
          </div>

          {STEPS.map((step, idx) => {
            const tr = getStepResult(step.id);
            const isTriggered = tr?.result === "TRIGGER";
            const isPassed    = tr?.result === "PASS";
            const isSkipped   = tr?.result === "SKIP";
            const s = SEV[step.sev];
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div className="flex items-center w-full max-w-3xl">
                  <div className="w-12 text-right shrink-0">
                    {idx > 0 && <span className="text-[10px] text-slate-400 font-medium">いいえ</span>}
                  </div>
                  <div className="flex-1 flex justify-center px-2">
                    <div className={cn(
                      "flex items-center gap-2 border-2 rounded-md px-4 py-2 text-xs font-medium whitespace-nowrap transition-all",
                      isTriggered ? `${s.light} ${s.border} ring-2 ${s.ring} ${s.text}`
                        : isPassed  ? "bg-white border-green-300 text-slate-700"
                        : isSkipped ? "bg-slate-50 border-slate-200 text-slate-400"
                        : "bg-white border-slate-300 text-slate-600"
                    )}>
                      <span className="text-slate-400 text-[10px] shrink-0">◇</span>
                      <span className={cn(isSkipped && "opacity-50")}>{step.question}</span>
                    </div>
                  </div>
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
                    ) : <div className="flex-1" />}
                  </div>
                </div>
                {idx < STEPS.length - 1 && <div className="w-px h-3 bg-slate-300" />}
              </div>
            );
          })}

          <div className="flex flex-col items-center mt-0">
            <div className="flex items-center">
              <div className="w-12 text-right shrink-0"><span className="text-[10px] text-slate-400 font-medium">いいえ</span></div>
              <div className="flex-1 flex justify-center px-2"><div className="w-px h-3 bg-slate-300" /></div>
              <div className="w-52 shrink-0" />
            </div>
            <div className={cn(
              "border-2 rounded-lg px-8 py-3 font-bold text-sm flex items-center gap-2 shadow transition-all",
              selected.outcome === "compliant"
                ? "bg-green-600 border-green-500 text-white ring-2 ring-green-400 ring-offset-1"
                : "bg-green-50 border-green-300 text-green-700 opacity-50"
            )}>
              <CheckCircle2 className="w-5 h-5" />
              上記なし → 広告規制 適合（Compliant）
            </div>
          </div>

          <Card className="mt-5 bg-slate-50 border-slate-200">
            <CardContent className="px-5 py-3">
              <div className="text-[11px] font-semibold text-slate-500 mb-2">判定結果（優先度）</div>
              <div className="grid grid-cols-4 gap-2">
                {(["critical","high","medium","compliant"] as SevKey[]).map((k) => (
                  <div key={k} className={cn("rounded px-2 py-1.5 border text-[10px]", SEV[k].light, SEV[k].border)}>
                    <div className={cn("font-bold text-[11px] mb-0.5", SEV[k].text)}>{SEV[k].label}</div>
                    <div className="text-slate-500 leading-snug">
                      {k === "critical" && "虚偽広告・事前審査未了。配信停止・即時対応が必要。"}
                      {k === "high"     && "記載不備・比較違反。修正・再審査が必要。"}
                      {k === "medium"   && "免責事項不足等。補記・確認強化が必要。"}
                      {k === "compliant"&& "すべての広告規制要件を充足。適合と判断。"}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-[10px] text-slate-400 border-t border-slate-200 pt-2">
                本フローは、金融商品取引法第37条（広告等の規制）・第37条の2（広告審査体制の整備）に基づく判断プロセスの一例です。
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-3 sticky top-4">
          <Card className="border-slate-200">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-500" />
                広告審査証跡ビューア
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {TRACE_RECORDS.map((rec) => {
                const s = SEV[rec.outcome];
                const isActive = rec.id === selectedId;
                return (
                  <button key={rec.id} onClick={() => setSelectedId(rec.id)}
                    className={cn(
                      "w-full text-left rounded-lg border p-2.5 transition-all text-xs",
                      isActive ? `${s.light} ${s.border} ring-1 ${s.ring}` : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    )}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-[10px] text-slate-500">{rec.id}</span>
                      <Badge variant="outline" className={cn("text-[9px] font-bold border px-1.5", s.light, s.border, s.text)}>
                        {rec.triggered ?? "適合"}
                      </Badge>
                    </div>
                    <div className="font-semibold text-slate-700">{rec.media}</div>
                    <div className="text-slate-500 truncate">{rec.product}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{rec.date} · {rec.format}</div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-semibold text-slate-600">判断ステップ詳細</CardTitle>
                <Badge variant="outline" className={cn("text-[10px] font-bold border", SEV[selected.outcome].light, SEV[selected.outcome].border, SEV[selected.outcome].text)}>
                  {SEV[selected.outcome].label}
                </Badge>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                <span className="font-semibold text-slate-700">{selected.media}</span>{" "}/ {selected.product}
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="space-y-1.5">
                {selected.trace.map((tr) => {
                  const step = STEPS.find((s) => s.id === tr.stepId)!;
                  const rl = RESULT_LABEL[tr.result];
                  return (
                    <div key={tr.stepId} className={cn(
                      "rounded-md border px-2.5 py-2 text-[10px]",
                      tr.result === "TRIGGER" ? "bg-red-50 border-red-200"
                        : tr.result === "PASS"  ? "bg-green-50/60 border-green-200"
                        : "bg-slate-50 border-slate-200 opacity-60"
                    )}>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        {RESULT_ICON[tr.result]}
                        <span className="font-mono font-bold text-slate-600">{tr.stepId}</span>
                        <span className={cn("ml-auto border rounded px-1 py-px font-bold text-[9px]", rl.cls)}>{rl.text}</span>
                      </div>
                      <div className="text-slate-500 font-medium text-[10px] mb-0.5">{step?.question}</div>
                      <div className={cn("leading-snug",
                        tr.result === "TRIGGER" ? "text-red-600 font-semibold"
                          : tr.result === "PASS" ? "text-green-700" : "text-slate-400"
                      )}>{tr.reason}</div>
                    </div>
                  );
                })}
              </div>
              <div className={cn("mt-3 rounded-lg border p-2.5 text-xs font-bold flex items-center gap-2",
                SEV[selected.outcome].light, SEV[selected.outcome].border, SEV[selected.outcome].text)}>
                {selected.outcome === "compliant" ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <AlertTriangle className="w-4 h-4" />}
                <div>
                  <div className="text-[10px] font-normal opacity-70 mb-0.5">最終判定</div>
                  {selected.triggered ? `${selected.triggered} 検知 — ${SEV[selected.outcome].label}` : "適合（Compliant） — 全ルール通過"}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
