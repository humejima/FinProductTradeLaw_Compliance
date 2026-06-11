import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  User, Package, ChevronRight, CheckCircle2, XCircle,
  AlertTriangle, Clock, Shield, FileSearch, GitBranch, FileText,
} from "lucide-react";

const SEV = {
  critical: { label: "クリティカル", bg: "bg-red-600",    border: "border-red-500",    text: "text-red-700",    light: "bg-red-50",    ring: "ring-red-400"    },
  high:     { label: "ハイ",         bg: "bg-orange-500", border: "border-orange-400", text: "text-orange-700", light: "bg-orange-50", ring: "ring-orange-400" },
  medium:   { label: "ミディアム",   bg: "bg-yellow-400", border: "border-yellow-400", text: "text-yellow-700", light: "bg-yellow-50", ring: "ring-yellow-400" },
  compliant:{ label: "適合",         bg: "bg-green-600",  border: "border-green-500",  text: "text-green-700",  light: "bg-green-50",  ring: "ring-green-400"  },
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
  { id: "V-M2-01", question: "取引開始前書面が交付されているか",           violationId: "V-M2-01", violationLabel: "取引開始前書面未交付",   sev: "critical", article: "第37条の3第1項"   },
  { id: "V-M2-02", question: "契約前書面が有効期限内に交付されているか",   violationId: "V-M2-02", violationLabel: "契約前書面未交付/期限切れ", sev: "critical", article: "第37条の3第1項" },
  { id: "V-M2-03", question: "書面に必須記載項目がすべて含まれているか",   violationId: "V-M2-03", violationLabel: "必須記載項目欠如",         sev: "high",     article: "第37条の3第1項"   },
  { id: "V-M2-04", question: "電子交付に顧客同意と技術要件が満たされているか", violationId: "V-M2-04", violationLabel: "電子交付手続違反",      sev: "high",     article: "第37条の3第2項"   },
  { id: "V-M2-05", question: "顧客が商品内容・リスクを実質的に理解しているか", violationId: "V-M2-05", violationLabel: "実質的説明義務違反",    sev: "critical", article: "第37条の3第2項"   },
  { id: "V-M2-06", question: "強化説明が必要な顧客に適切な説明が行われたか",   violationId: "V-M2-06", violationLabel: "強化説明不足",         sev: "high",     article: "府令第117条"      },
  { id: "V-M2-07", question: "75歳以上の高齢者に高齢者強化説明が実施されたか", violationId: "V-M2-07", violationLabel: "高齢者強化説明不足",    sev: "critical", article: "府令第117条"      },
  { id: "V-M2-08", question: "確認書の取得が完了しているか",               violationId: "V-M2-08", violationLabel: "確認書未取得",           sev: "high",     article: "第37条の3第1項"   },
];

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
    id: "EXP-2026-001", date: "2026-06-09", customer: "山本 誠", age: 72,
    product: "外国為替証拠金取引（FX）", riskGrade: 5,
    triggered: "V-M2-07", outcome: "critical",
    trace: [
      { stepId: "V-M2-01", result: "PASS",    reason: "取引開始前書面交付済み（2026-06-01 電子交付）" },
      { stepId: "V-M2-02", result: "PASS",    reason: "契約前書面交付日：2026-06-09（当日）" },
      { stepId: "V-M2-03", result: "PASS",    reason: "必須9項目すべて記載確認済み" },
      { stepId: "V-M2-04", result: "PASS",    reason: "電子交付同意取得済み・PDF形式確認済み" },
      { stepId: "V-M2-05", result: "PASS",    reason: "口頭確認記録あり（担当：田中）" },
      { stepId: "V-M2-06", result: "PASS",    reason: "強化説明対象外（リスク許容度：中）" },
      { stepId: "V-M2-07", result: "TRIGGER", reason: "年齢：72歳（70歳以上）× 高齢者強化説明記録なし" },
      { stepId: "V-M2-08", result: "SKIP",    reason: "V-M2-07で判定終了" },
    ],
  },
  {
    id: "EXP-2026-002", date: "2026-06-09", customer: "田中 美咲", age: 45,
    product: "仕組み債（EB債）", riskGrade: 4,
    triggered: "V-M2-05", outcome: "critical",
    trace: [
      { stepId: "V-M2-01", result: "PASS",    reason: "取引開始前書面交付済み（2026-05-20）" },
      { stepId: "V-M2-02", result: "PASS",    reason: "契約前書面交付日：2026-06-09（当日）" },
      { stepId: "V-M2-03", result: "PASS",    reason: "必須記載項目確認済み" },
      { stepId: "V-M2-04", result: "PASS",    reason: "書面手交（電子交付なし）" },
      { stepId: "V-M2-05", result: "TRIGGER", reason: "EB債特有リスク（早期償還条項・ノックイン条項）の説明記録なし" },
      { stepId: "V-M2-06", result: "SKIP",    reason: "V-M2-05で判定終了" },
      { stepId: "V-M2-07", result: "SKIP",    reason: "V-M2-05で判定終了" },
      { stepId: "V-M2-08", result: "SKIP",    reason: "V-M2-05で判定終了" },
    ],
  },
  {
    id: "EXP-2026-003", date: "2026-06-08", customer: "佐藤 健太", age: 38,
    product: "国内株式インデックスファンド", riskGrade: 2,
    triggered: null, outcome: "compliant",
    trace: [
      { stepId: "V-M2-01", result: "PASS", reason: "取引開始前書面交付済み（2025-04-10）" },
      { stepId: "V-M2-02", result: "PASS", reason: "契約前書面交付済み（2026-06-08 書面手交）" },
      { stepId: "V-M2-03", result: "PASS", reason: "全必須項目記載確認済み" },
      { stepId: "V-M2-04", result: "PASS", reason: "書面手交（電子交付なし）" },
      { stepId: "V-M2-05", result: "PASS", reason: "インデックスファンド：構造が単純・説明記録あり" },
      { stepId: "V-M2-06", result: "PASS", reason: "強化説明対象外（経験：10年 / リスク許容度：中）" },
      { stepId: "V-M2-07", result: "PASS", reason: "年齢：38歳（高齢者保護対象外）" },
      { stepId: "V-M2-08", result: "PASS", reason: "確認書取得済み（2026-06-08）" },
    ],
  },
  {
    id: "EXP-2026-004", date: "2026-06-07", customer: "鈴木 隆", age: 61,
    product: "新興国債券ファンド", riskGrade: 3,
    triggered: "V-M2-03", outcome: "high",
    trace: [
      { stepId: "V-M2-01", result: "PASS",    reason: "取引開始前書面交付済み（2026-03-15）" },
      { stepId: "V-M2-02", result: "PASS",    reason: "契約前書面交付済み（2026-06-07）" },
      { stepId: "V-M2-03", result: "TRIGGER", reason: "「為替リスクの説明」の記載が欠如（必須項目9項目中8項目のみ）" },
      { stepId: "V-M2-04", result: "SKIP",    reason: "V-M2-03で判定終了" },
      { stepId: "V-M2-05", result: "SKIP",    reason: "V-M2-03で判定終了" },
      { stepId: "V-M2-06", result: "SKIP",    reason: "V-M2-03で判定終了" },
      { stepId: "V-M2-07", result: "SKIP",    reason: "V-M2-03で判定終了" },
      { stepId: "V-M2-08", result: "SKIP",    reason: "V-M2-03で判定終了" },
    ],
  },
  {
    id: "EXP-2026-005", date: "2026-06-06", customer: "高橋 良子", age: 52,
    product: "外国株式ラップ口座", riskGrade: 3,
    triggered: "V-M2-06", outcome: "high",
    trace: [
      { stepId: "V-M2-01", result: "PASS",    reason: "取引開始前書面交付済み（2026-02-01）" },
      { stepId: "V-M2-02", result: "PASS",    reason: "契約前書面交付済み（2026-06-06）" },
      { stepId: "V-M2-03", result: "PASS",    reason: "全必須項目記載確認済み" },
      { stepId: "V-M2-04", result: "PASS",    reason: "電子交付同意取得済み" },
      { stepId: "V-M2-05", result: "PASS",    reason: "説明記録あり（担当：佐藤）" },
      { stepId: "V-M2-06", result: "TRIGGER", reason: "知識レベル：初級 × 仕組み複雑性：高 → 強化説明が必要だが実施記録なし" },
      { stepId: "V-M2-07", result: "SKIP",    reason: "V-M2-06で判定終了" },
      { stepId: "V-M2-08", result: "SKIP",    reason: "V-M2-06で判定終了" },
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

export default function M2DecisionFlowPage() {
  const [selectedId, setSelectedId] = useState<string>(TRACE_RECORDS[0].id);
  const selected = TRACE_RECORDS.find((r) => r.id === selectedId)!;
  const getStepResult = (stepId: string) => selected.trace.find((t) => t.stepId === stepId);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <GitBranch className="w-5 h-5 text-violet-600" />
          <h1 className="text-2xl font-bold tracking-tight">デシジョンフロー（M2）</h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">説明義務判断プロセス</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          金融商品取引法第37条の3（契約締結前書面）・第40条の2（説明義務）に基づく書面交付・説明義務判断プロセスと証跡
        </p>
      </div>

      <div className="grid grid-cols-[1fr_340px] gap-5 items-start">
        <div className="space-y-0">
          <div className="flex flex-col items-center">
            <div className="bg-violet-700 text-white font-bold text-sm px-6 py-2.5 rounded-lg shadow-md flex items-center gap-2">
              <Shield className="w-4 h-4" />
              開始：説明記録・書面交付の確認
            </div>
            <div className="w-px h-4 bg-slate-300" />
          </div>

          <div className="flex gap-3 justify-center mb-0">
            <div className="bg-violet-50 border border-violet-200 rounded-lg px-4 py-2.5 text-xs text-violet-800 max-w-[180px]">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <User className="w-3.5 h-3.5 text-violet-600" /> 顧客情報
              </div>
              <div className="text-violet-600 leading-relaxed">年齢・知識レベル・<br/>投資経験・リスク許容度・<br/>説明履歴</div>
            </div>
            <div className="flex items-center"><div className="w-px h-12 bg-transparent" /></div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-xs text-blue-800 max-w-[180px]">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <Package className="w-3.5 h-3.5 text-blue-600" /> 商品・書面情報
              </div>
              <div className="text-blue-600 leading-relaxed">商品種別・複雑性・<br/>書面交付日・交付方法・<br/>記載項目</div>
            </div>
          </div>

          <div className="flex justify-center"><div className="w-px h-4 bg-slate-300" /></div>

          <div className="flex flex-col items-center">
            <div className="bg-slate-100 border border-slate-300 text-slate-700 font-semibold text-xs px-5 py-2 rounded-lg flex items-center gap-2">
              <FileSearch className="w-3.5 h-3.5 text-slate-500" />
              前提確認：金融商品取引に該当するか？　特定投資家か？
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
              上記なし → 書面・説明義務 適合（Compliant）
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
                      {k === "critical" && "書面未交付・実質的説明義務違反。取引停止・即時対応が必要。"}
                      {k === "high"     && "書面不備・強化説明不足。補正・エスカレーションが必要。"}
                      {k === "medium"   && "説明の一部不足。追記・確認強化が必要。"}
                      {k === "compliant"&& "書面・説明義務のすべてを充足。適合と判断。"}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-[10px] text-slate-400 border-t border-slate-200 pt-2">
                本フローは、金融商品取引法第37条の3（契約締結前の書面交付）および第40条の2（顧客への説明義務）に基づく判断プロセスの一例です。
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-3 sticky top-4">
          <Card className="border-slate-200">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <FileText className="w-4 h-4 text-violet-500" />
                書面・説明記録ビューア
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
                    <div className="font-semibold text-slate-700">{rec.customer}（{rec.age}歳）</div>
                    <div className="text-slate-500 truncate">{rec.product}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{rec.date}</div>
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
                <span className="font-semibold text-slate-700">{selected.customer}</span>{" "}/ {selected.product}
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
