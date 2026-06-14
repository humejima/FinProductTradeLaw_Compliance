import { useState } from "react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { Zap, ChevronRight, Copy, CheckCircle2, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const GENERATED_RULES = [
  {
    id: "I-B1-07",
    title: "勧誘受託意思確認書未取得 → SolicitationConsentMissing（High）",
    article: "第38条の2第2号",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-03",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "I-Rule",
    typeCls: "bg-indigo-100 text-indigo-700 border-indigo-200",
    swrl: `CorporateDerivativeTransaction(?t) ^
hasCustomer(?t, ?c) ^
NOT hasSolicitationConsentRecord(?t, ?r)
→
SolicitationConsentMissing(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-003（東海物産 × USD/JPY通貨スワップ）: 勧誘受託意思確認書なし → I-B1-07 発火 ✓",
  },
  {
    id: "I-B1-08",
    title: "法人ヘッジ目的 → CorporateHedgeExemptCandidate（除外候補）",
    article: "第38条の2第2号（ただし書）",
    severity: "Low",
    severityCls: "bg-slate-100 text-slate-600 border-slate-200",
    source: "Req-B1-01",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "I-Rule",
    typeCls: "bg-indigo-100 text-indigo-700 border-indigo-200",
    swrl: `CorporateCustomer(?c) ^
hasHedgePurposeRecord(?c, ?hr) ^
HedgePurposeRecord(?hr) ^
hedgePurposeVerified(?hr, true) ^
hasBusinessHedgeNeed(?c, true)
→
CorporateHedgeExemptCandidate(?c)`,
    testCase: "corp-B1-012（製造業 × 外貨建債務ヘッジ）: ヘッジ目的証跡あり → I-B1-08 発火 → 不招請勧誘除外 ✓",
  },
  {
    id: "I-B1-09",
    title: "特定投資家該当 → ProfessionalInvestorExempt（V-Rule除外）",
    article: "第45条",
    severity: "Low",
    severityCls: "bg-slate-100 text-slate-600 border-slate-200",
    source: "Req-B1-07",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "I-Rule",
    typeCls: "bg-indigo-100 text-indigo-700 border-indigo-200",
    swrl: `CorporateCustomer(?c) ^
isProfessionalInvestor(?c, true) ^
professionalInvestorCategory(?c, ?cat) ^
swrlb:memberOf(?cat, {:QIICategory, :PolicyClass31})
→
ProfessionalInvestorExempt(?c)`,
    testCase: "corp-B1-005（銀行）: isProfessionalInvestor=true → I-B1-09 発火 → V-B1-12・V-B1-16スキップ ✓",
  },
  {
    id: "V-B1-11",
    title: "再勧誘禁止違反 → SolicitationRefusalViolation（High）",
    article: "第38条の2第1号",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-03",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `CorporateDerivativeTransaction(?t) ^
hasCustomer(?t, ?c) ^
hasSolicitationRefusalRecord(?c, ?rr) ^
SolicitationRefusalRecord(?rr) ^
refusalRecorded(?rr, true) ^
solicitationAfterRefusal(?t, true)
→
SolicitationRefusalViolation(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-002（東海物産）: 拒否記録あり→再勧誘検知 → V-B1-11 発火 ✓",
  },
  {
    id: "V-B1-12",
    title: "不招請勧誘 → UnsolicitedSolicitationViolation（High）",
    article: "第38条の2第2号",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-03",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `SolicitationConsentMissing(?vio_i) ^
isTriggeredBy(?vio_i, ?t) ^
NOT CorporateHedgeExemptCandidate(?c) ^
hasCustomer(?t, ?c) ^
NOT ProfessionalInvestorExempt(?c)
→
UnsolicitedSolicitationViolation(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-003（東海物産）: I-B1-07発火×ヘッジ除外なし×プロ除外なし → V-B1-12 発火 ✓",
  },
  {
    id: "V-B1-13",
    title: "断定的判断提供 → DeterministicJudgmentViolation（Critical）",
    article: "第38条第2号",
    severity: "Critical",
    severityCls: "bg-red-100 text-red-700 border-red-200",
    source: "Req-B1-04",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `CorporateDerivativeTransaction(?t) ^
hasSolicitationRecord(?t, ?sr) ^
SolicitationRecord(?sr) ^
containsDeterministicJudgment(?sr, true)
→
DeterministicJudgmentViolation(?vio) ^
hasViolationSeverity(?vio, :Critical) ^
requiresImmediateEscalation(?vio, true) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-001（東洋貿易）: 「必ず円高」発言検知 → V-B1-13（Critical）即時エスカレ ✓",
  },
  {
    id: "V-B1-15",
    title: "損失補填約束 → LossCompensationViolation（Critical）",
    article: "第39条",
    severity: "Critical",
    severityCls: "bg-red-100 text-red-700 border-red-200",
    source: "Req-B1-05",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `CorporateDerivativeTransaction(?t) ^
hasLossCompensationPromise(?t, true)
→
LossCompensationViolation(?vio) ^
hasViolationSeverity(?vio, :Critical) ^
requiresImmediateEscalation(?vio, true) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-004（山田機工）: 損失補填約束検知 → V-B1-15（Critical）即時エスカレ ✓",
  },
  {
    id: "V-B1-16",
    title: "デリバ無経験×高リスクOTC → ExperienceMismatchViolation（High）",
    article: "第40条",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-02",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `CorporateDerivativeTransaction(?t) ^
hasCustomer(?t, ?c) ^
derivativeExperience(?c, :ExperienceNone) ^
hasInstrument(?t, ?p) ^
OTCDerivativeProduct(?p) ^
productRiskGrade(?p, ?g) ^
swrlb:greaterThan(?g, 3) ^
NOT ProfessionalInvestorExempt(?c)
→
ExperienceMismatchViolation(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-003（東海物産）: 経験なし×Grade4 → V-B1-16（High）✓",
  },
  {
    id: "V-B1-OPT-01",
    title: "バリア条件未説明 → BarrierConditionExplanationDeficiency（High）",
    article: "第40条の2",
    severity: "High",
    severityCls: "bg-orange-100 text-orange-700 border-orange-200",
    source: "Req-B1-06",
    status: "確定済",
    statusCls: "bg-green-100 text-green-700 border-green-200",
    type: "V-Rule",
    typeCls: "bg-amber-100 text-amber-700 border-amber-200",
    swrl: `CurrencyOptionTransaction(?t) ^
hasCurrencyOptionExplanationRecord(?t, ?er) ^
CurrencyOptionExplanationRecord(?er) ^
barrierConditionExplained(?er, false) ^
hasBarrierFeature(?t, true)
→
BarrierConditionExplanationDeficiency(?vio) ^
hasViolationSeverity(?vio, :High) ^
isTriggeredBy(?vio, ?t)`,
    testCase: "txn-B1-006（中央貿易 × ノックイン通貨OPT）: バリア条件説明なし → V-B1-OPT-01（High）✓",
  },
];

export default function B1SwrlWorkbench() {
  const [active, setActive] = useState("I-B1-07");
  const [copied, setCopied] = useState<string | null>(null);

  const rule = GENERATED_RULES.find((r) => r.id === active)!;

  const handleCopy = () => {
    navigator.clipboard.writeText(rule.swrl);
    setCopied(rule.id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-5 h-5 text-amber-500" />
          <h1 className="text-lg font-bold text-slate-800">SWRLルール生成（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 法令要件からSWRLルール（I/V-Rules）を自動生成・管理（{GENERATED_RULES.length}ルール）
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "I-Rules（中間推論）", value: GENERATED_RULES.filter((r) => r.type === "I-Rule").length, color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-100" },
          { label: "V-Rules（違反検知）", value: GENERATED_RULES.filter((r) => r.type === "V-Rule").length, color: "text-amber-700",  bg: "bg-amber-50 border-amber-100"   },
          { label: "Critical違反ルール", value: GENERATED_RULES.filter((r) => r.severity === "Critical").length, color: "text-red-700", bg: "bg-red-50 border-red-100" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[12px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[280px_1fr] gap-4">
        {/* ルール選択リスト */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-slate-600 uppercase tracking-wide">ルール一覧</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {GENERATED_RULES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setActive(r.id)}
                  className={cn(
                    "w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors",
                    active === r.id && "bg-violet-50 border-r-2 border-violet-500"
                  )}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded border", r.typeCls)}>{r.type}</span>
                    <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded border", r.severityCls)}>{r.severity}</span>
                  </div>
                  <div className="text-[11.5px] font-bold text-slate-700 font-mono">{r.id}</div>
                  <div className="text-[10px] text-slate-400 truncate">{r.article}</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 詳細パネル */}
        {rule && (
          <Card>
            <CardHeader className="pb-2 border-b border-slate-100 bg-slate-50">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded border", rule.typeCls)}>{rule.type}</span>
                    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded border", rule.severityCls)}>{rule.severity}</span>
                    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded border", rule.statusCls)}>{rule.status}</span>
                  </div>
                  <CardTitle className="text-sm font-bold text-slate-800">{rule.id} — {rule.title}</CardTitle>
                  <div className="text-[11px] text-slate-500 mt-0.5">{rule.article} ／ 出典: {rule.source}</div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {/* SWRL */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">SWRLルール本体</div>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-600 border border-slate-200 px-2 py-0.5 rounded hover:bg-slate-50 transition-colors"
                  >
                    {copied === rule.id ? <CheckCircle2 className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    {copied === rule.id ? "コピー済" : "コピー"}
                  </button>
                </div>
                <pre className="bg-slate-900 text-green-300 rounded-lg px-4 py-4 text-[11.5px] font-mono leading-relaxed overflow-x-auto whitespace-pre">
                  {rule.swrl}
                </pre>
              </div>

              {/* テストケース */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                <div className="text-[10px] font-semibold text-blue-700 uppercase tracking-wider mb-1">テストケース</div>
                <div className="text-[12px] text-blue-900 font-mono">{rule.testCase}</div>
              </div>

              <div className="flex gap-2">
                <Link href="/b1/rules">
                  <span className="text-[11px] text-violet-600 hover:underline cursor-pointer flex items-center gap-1">
                    I/V一覧で確認 <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
                <span className="text-slate-300">|</span>
                <Link href="/b1/matrix">
                  <span className="text-[11px] text-amber-600 hover:underline cursor-pointer flex items-center gap-1">
                    マトリクス <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
