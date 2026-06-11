import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ChevronRight, CheckCircle2, XCircle,
  AlertTriangle, Clock, Shield, FileSearch, GitBranch, Handshake, Scale,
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
  { id: "V-M4-01", question: "関連当事者との取引が事前申告・登録されているか",     violationId: "V-M4-01", violationLabel: "関連当事者取引未申告",   sev: "critical", article: "第36条の2第1項" },
  { id: "V-M4-02", question: "COI管理手順に沿って取引が承認されているか",         violationId: "V-M4-02", violationLabel: "COI管理手順違反",        sev: "critical", article: "第36条の2第2項" },
  { id: "V-M4-03", question: "親会社・子会社等との取引が顧客に開示されているか",   violationId: "V-M4-03", violationLabel: "グループ取引開示違反",   sev: "high",     article: "第36条の2第1項" },
  { id: "V-M4-04", question: "情報障壁（チャイニーズウォール）が適切に維持されているか", violationId: "V-M4-04", violationLabel: "情報障壁違反",    sev: "critical", article: "府令第70条の2"  },
  { id: "V-M4-05", question: "役員・従業員の個人的利益相反が報告されているか",     violationId: "V-M4-05", violationLabel: "個人COI未報告",          sev: "high",     article: "第36条の2第2項" },
  { id: "V-M4-06", question: "利益相反取引が顧客の最善利益に基づいているか",       violationId: "V-M4-06", violationLabel: "最善利益義務違反",       sev: "critical", article: "第36条の2第1項" },
  { id: "V-M4-07", question: "利益相反管理方針が顧客に交付されているか",           violationId: "V-M4-07", violationLabel: "管理方針未開示",          sev: "high",     article: "府令第70条"     },
  { id: "V-M4-08", question: "利益相反取引の記録が3年以上保存されているか",        violationId: "V-M4-08", violationLabel: "取引記録保存違反",        sev: "medium",   article: "第36条の2第3項" },
];

interface TraceResult { stepId: string; result: "PASS" | "TRIGGER" | "SKIP"; reason: string; }
interface TraceRecord {
  id: string; date: string; party: string; transactionType: string;
  amount: string; triggered: string | null; outcome: SevKey; trace: TraceResult[];
}

const TRACE_RECORDS: TraceRecord[] = [
  {
    id: "COI-2026-001", date: "2026-06-09", party: "△△証券（親会社）", transactionType: "有価証券仲介取引",
    amount: "5億円", triggered: "V-M4-02", outcome: "critical",
    trace: [
      { stepId: "V-M4-01", result: "PASS",    reason: "親会社登録済み（関連当事者リスト更新：2026-04-01）" },
      { stepId: "V-M4-02", result: "TRIGGER", reason: "5億円超取引の場合は取締役会承認が必要だが、部長承認のみで執行" },
      { stepId: "V-M4-03", result: "SKIP",    reason: "V-M4-02で判定終了" },
      { stepId: "V-M4-04", result: "SKIP",    reason: "V-M4-02で判定終了" },
      { stepId: "V-M4-05", result: "SKIP",    reason: "V-M4-02で判定終了" },
      { stepId: "V-M4-06", result: "SKIP",    reason: "V-M4-02で判定終了" },
      { stepId: "V-M4-07", result: "SKIP",    reason: "V-M4-02で判定終了" },
      { stepId: "V-M4-08", result: "SKIP",    reason: "V-M4-02で判定終了" },
    ],
  },
  {
    id: "COI-2026-002", date: "2026-06-08", party: "山田部長（役員）", transactionType: "自社株式取引",
    amount: "1,200万円", triggered: "V-M4-05", outcome: "high",
    trace: [
      { stepId: "V-M4-01", result: "PASS",    reason: "関連当事者（役員）として登録済み" },
      { stepId: "V-M4-02", result: "PASS",    reason: "COI委員会承認済み（2026-06-07）" },
      { stepId: "V-M4-03", result: "PASS",    reason: "自社株取引は顧客取引に非該当" },
      { stepId: "V-M4-04", result: "PASS",    reason: "MNPI管理：情報障壁確認済み" },
      { stepId: "V-M4-05", result: "TRIGGER", reason: "役員の個人的利益相反：COI申告書の提出が取引実行後7日超経過しても未提出" },
      { stepId: "V-M4-06", result: "SKIP",    reason: "V-M4-05で判定終了" },
      { stepId: "V-M4-07", result: "SKIP",    reason: "V-M4-05で判定終了" },
      { stepId: "V-M4-08", result: "SKIP",    reason: "V-M4-05で判定終了" },
    ],
  },
  {
    id: "COI-2026-003", date: "2026-06-07", party: "○○運用（子会社）", transactionType: "投資信託販売委託",
    amount: "委託手数料 500万円", triggered: null, outcome: "compliant",
    trace: [
      { stepId: "V-M4-01", result: "PASS", reason: "子会社として関連当事者リスト登録済み" },
      { stepId: "V-M4-02", result: "PASS", reason: "COI委員会承認済み（2026-06-05）" },
      { stepId: "V-M4-03", result: "PASS", reason: "顧客向けの重要情報の一部として利益相反の可能性を開示済み" },
      { stepId: "V-M4-04", result: "PASS", reason: "子会社との情報管理プロセス確認済み" },
      { stepId: "V-M4-05", result: "PASS", reason: "担当者のCOI申告完了（2026-06-06）" },
      { stepId: "V-M4-06", result: "PASS", reason: "販売手数料は市場水準・顧客最善利益審査通過" },
      { stepId: "V-M4-07", result: "PASS", reason: "利益相反管理方針は顧客交付書類に含まれている" },
      { stepId: "V-M4-08", result: "PASS", reason: "取引記録：2022年以降保存中（電子アーカイブ）" },
    ],
  },
  {
    id: "COI-2026-004", date: "2026-06-06", party: "□□銀行（提携先）", transactionType: "紹介料受領",
    amount: "月額 150万円", triggered: "V-M4-04", outcome: "critical",
    trace: [
      { stepId: "V-M4-01", result: "PASS",    reason: "主要提携先として登録済み" },
      { stepId: "V-M4-02", result: "PASS",    reason: "COI審査通過（2026-01-10）" },
      { stepId: "V-M4-03", result: "PASS",    reason: "紹介手数料の存在を顧客開示書類に記載済み" },
      { stepId: "V-M4-04", result: "TRIGGER", reason: "提携先営業担当者が当社の顧客ポートフォリオ情報に無制限アクセス可能な状態（情報障壁設定なし）" },
      { stepId: "V-M4-05", result: "SKIP",    reason: "V-M4-04で判定終了" },
      { stepId: "V-M4-06", result: "SKIP",    reason: "V-M4-04で判定終了" },
      { stepId: "V-M4-07", result: "SKIP",    reason: "V-M4-04で判定終了" },
      { stepId: "V-M4-08", result: "SKIP",    reason: "V-M4-04で判定終了" },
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

export default function M4DecisionFlowPage() {
  const [selectedId, setSelectedId] = useState<string>(TRACE_RECORDS[0].id);
  const selected = TRACE_RECORDS.find((r) => r.id === selectedId)!;
  const getStepResult = (stepId: string) => selected.trace.find((t) => t.stepId === stepId);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <GitBranch className="w-5 h-5 text-indigo-600" />
          <h1 className="text-2xl font-bold tracking-tight">デシジョンフロー（M4）</h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">利益相反管理判断プロセス</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          金融商品取引法第36条の2（利益相反管理体制の整備）に基づく関連当事者取引・COI判断プロセスと証跡
        </p>
      </div>

      <div className="grid grid-cols-[1fr_340px] gap-5 items-start">
        <div className="space-y-0">
          <div className="flex flex-col items-center">
            <div className="bg-indigo-700 text-white font-bold text-sm px-6 py-2.5 rounded-lg shadow-md flex items-center gap-2">
              <Shield className="w-4 h-4" />
              開始：取引当事者・COI関係の確認
            </div>
            <div className="w-px h-4 bg-slate-300" />
          </div>

          <div className="flex gap-3 justify-center mb-0">
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg px-4 py-2.5 text-xs text-indigo-800 max-w-[180px]">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <Handshake className="w-3.5 h-3.5 text-indigo-600" /> 取引情報
              </div>
              <div className="text-indigo-600 leading-relaxed">取引相手・種別・金額・<br/>承認状況・申告記録</div>
            </div>
            <div className="flex items-center"><div className="w-px h-12 bg-transparent" /></div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-xs text-blue-800 max-w-[180px]">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <Scale className="w-3.5 h-3.5 text-blue-600" /> 管理情報
              </div>
              <div className="text-blue-600 leading-relaxed">COI登録・情報障壁・<br/>開示状況・記録保存</div>
            </div>
          </div>

          <div className="flex justify-center"><div className="w-px h-4 bg-slate-300" /></div>

          <div className="flex flex-col items-center">
            <div className="bg-slate-100 border border-slate-300 text-slate-700 font-semibold text-xs px-5 py-2 rounded-lg flex items-center gap-2">
              <FileSearch className="w-3.5 h-3.5 text-slate-500" />
              前提確認：利益相反管理規程の対象取引か？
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
              上記なし → 利益相反管理 適合（Compliant）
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
                      {k === "critical" && "未申告取引・情報障壁違反。取引停止・即時エスカレーションが必要。"}
                      {k === "high"     && "承認手順違反・開示不備。是正・報告が必要。"}
                      {k === "medium"   && "記録保存不備等。補正・確認強化が必要。"}
                      {k === "compliant"&& "利益相反管理要件をすべて充足。適合と判断。"}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-[10px] text-slate-400 border-t border-slate-200 pt-2">
                本フローは、金融商品取引法第36条の2（利益相反管理体制の整備）に基づく判断プロセスの一例です。
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-3 sticky top-4">
          <Card className="border-slate-200">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Scale className="w-4 h-4 text-indigo-500" />
                COI判断証跡ビューア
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
                    <div className="font-semibold text-slate-700">{rec.party}</div>
                    <div className="text-slate-500 truncate">{rec.transactionType}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{rec.date} · {rec.amount}</div>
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
                <span className="font-semibold text-slate-700">{selected.party}</span>{" "}/ {selected.transactionType}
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
