import { useState } from "react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Code2, Scale } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Req {
  id: string;
  article: string;
  articleColor: string;
  title: string;
  description: string;
  iRuleIds: string[];
  vRuleIds: string[];
  condition: string;
  fibo: string;
}

const REQUIREMENTS: Req[] = [
  {
    id: "Req-B1-01",
    article: "第40条（適合性原則）",
    articleColor: "bg-blue-100 text-blue-700 border-blue-200",
    title: "法人顧客の適合性評価（Iルール中間分類）",
    description:
      "全OTCデリバ取引勧誘について、Iルール4要件（ヘッジ目的・プロ投資家・リスクグレード・取引経験）を評価し、適格性の前提区分を確定する。I-B1-08でヘッジ目的除外、I-B1-09でプロ投資家除外を判定する。",
    iRuleIds: ["I-B1-07", "I-B1-08", "I-B1-09"],
    vRuleIds: ["V-B1-16", "V-B1-JUDGE-01", "V-B1-JUDGE-02", "V-B1-JUDGE-03"],
    condition:
      "CorporateDerivativeTransaction(?t) ∧ hasCustomer(?t, ?c) ∧ CorporateCustomer(?c) → IルールによるPreClassification評価",
    fibo: "fsa:CorporateDerivativeTransaction / fsa:CorporateSuitabilityProfile / fsa:HedgePurposeRecord / fsa:ProfessionalInvestorStatus",
  },
  {
    id: "Req-B1-02",
    article: "第40条（適合性原則）",
    articleColor: "bg-blue-100 text-blue-700 border-blue-200",
    title: "デリバ経験×リスクグレードの整合性確認",
    description:
      "OTCデリバ取引のリスクグレード（Grade1〜5）と、法人顧客のデリバ取引経験区分（低・中・高）の整合性を確認する。デリバ無経験×Grade4/5商品は原則不適合（V-B1-16）。通貨オプション×実需なしも不適合（V-B1-OPT-03）。",
    iRuleIds: ["I-B1-08"],
    vRuleIds: ["V-B1-16", "V-B1-OPT-03"],
    condition:
      "derivativeExperience(?c, :ExperienceNone) ∧ productRiskGrade(?p, ?g) ∧ swrlb:greaterThan(?g, 3) → V-B1-16（High）",
    fibo: "fsa:DerivativeExperienceRecord / fsa:OTCDerivativeProduct / fsa:RiskGrade / fsa:HedgePurposeVerification",
  },
  {
    id: "Req-B1-03",
    article: "第38条の2（不招請勧誘禁止・再勧誘禁止）",
    articleColor: "bg-orange-100 text-orange-700 border-orange-200",
    title: "勧誘受託意思確認と不招請勧誘・再勧誘管理",
    description:
      "OTCデリバ勧誘開始前に、法人顧客の勧誘受託意思確認書（SolicitationConsentRecord）を取得することが必要（I-B1-07）。未取得での勧誘開始は不招請勧誘（V-B1-12）。顧客が拒否した後の再勧誘は再勧誘禁止違反（V-B1-11）。",
    iRuleIds: ["I-B1-07"],
    vRuleIds: ["V-B1-11", "V-B1-12"],
    condition:
      "CorporateDerivativeTransaction(?t) ∧ NOT hasSolicitationConsentRecord(?t, ?r) → I-B1-07（SolicitationConsentMissing） → V-B1-12（High）",
    fibo: "fsa:SolicitationConsentRecord / fsa:CorporateDerivativeTransaction / fsa:SolicitationRefusalRecord",
  },
  {
    id: "Req-B1-04",
    article: "第38条第2号（禁止行為：断定的判断提供）",
    articleColor: "bg-red-100 text-red-700 border-red-200",
    title: "断定的判断提供の禁止（Critical違反）",
    description:
      "勧誘記録に不確実な事項に関する断定的判断の提供が検知された場合、V-B1-13（Critical）を即時トリガー。「必ず○○になる」「確実に利益が出る」等の発言・記録が対象。エスカレーション必須。",
    iRuleIds: [],
    vRuleIds: ["V-B1-13"],
    condition:
      "SolicitationRecord(?sr) ∧ containsDeterministicJudgment(?sr, true) → V-B1-13（Critical）/ 即時エスカレーション",
    fibo: "fsa:SolicitationRecord / fsa:DeterministicJudgmentProvision / fsa:ComplianceViolation",
  },
  {
    id: "Req-B1-05",
    article: "第39条（損失補填等の禁止）",
    articleColor: "bg-red-100 text-red-700 border-red-200",
    title: "損失補填・特別利益提供の禁止（Critical違反）",
    description:
      "顧客に対する損失補填の約束・提供、特別利益の提供約束・提供が検知された場合、V-B1-15（Critical）を即時トリガー。口頭・書面・電子媒体を問わず検知対象。エスカレーション必須。",
    iRuleIds: [],
    vRuleIds: ["V-B1-15"],
    condition:
      "CorporateDerivativeTransaction(?t) ∧ hasLossCompensationPromise(?t, true) → V-B1-15（Critical）/ 即時エスカレーション",
    fibo: "fsa:LossCompensationAgreement / fsa:SpecialProfitProvision / fsa:ComplianceViolation",
  },
  {
    id: "Req-B1-06",
    article: "第40条の2（説明義務）+ 第37条の3（書面交付）",
    articleColor: "bg-violet-100 text-violet-700 border-violet-200",
    title: "通貨オプション追加説明義務・書面管理",
    description:
      "通貨オプション取引については、非線形損益説明（V-B1-14）・バリア条件説明（V-B1-OPT-01）・プレミアム説明（V-B1-OPT-02）の追加記録が必要。契約締結前書面の有効期限管理（V-B1-08B）も必須。",
    iRuleIds: [],
    vRuleIds: ["V-B1-14", "V-B1-OPT-01", "V-B1-OPT-02", "V-B1-08B"],
    condition:
      "CurrencyOptionTransaction(?t) ∧ NOT hasCurrencyOptionExplanationRecord(?t, ?r) → 各説明記録の欠如に応じてV-B1-14/OPT-01/02が発火",
    fibo: "fsa:CurrencyOptionTransaction / fsa:CurrencyOptionExplanationRecord / fsa:NonLinearPayoffExplanation / fsa:BarrierConditionRecord / fsa:PremiumExplanationRecord",
  },
  {
    id: "Req-B1-07",
    article: "第45条（特定投資家適用除外）",
    articleColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
    title: "特定投資家の適用除外管理",
    description:
      "特定投資家（I-B1-09：ProfessionalInvestorExempt）に該当する法人顧客を相手方とする場合、適合性原則（第40条）・不招請勧誘禁止（第38条の2第1号）等の主要V-Rulesが適用除外となる。除外要件の事前確認が必要。",
    iRuleIds: ["I-B1-09"],
    vRuleIds: ["V-B1-JUDGE-01"],
    condition:
      "CorporateCustomer(?c) ∧ isProfessionalInvestor(?c, true) → I-B1-09（ProfessionalInvestorExempt）→ V-B1-12・V-B1-16スキップ",
    fibo: "fsa:ProfessionalInvestorStatus / fsa:QualifiedInstitutionalInvestor / fsa:SuitabilityExemption",
  },
];

export default function B1Requirements() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Scale className="w-5 h-5 text-violet-600" />
          <h1 className="text-lg font-bold text-slate-800">法令要件とSWRLルールマッピング（B1）</h1>
        </div>
        <p className="text-xs text-slate-500">
          B1デリバ適合性原則 — 法令要件（Req-B1-01〜07）からI-Rules・V-Rulesへのマッピング
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "法令要件数",    value: REQUIREMENTS.length,                                             color: "text-violet-700", bg: "bg-violet-50 border-violet-100" },
          { label: "I-Rules",       value: [...new Set(REQUIREMENTS.flatMap((r) => r.iRuleIds))].length,   color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-100" },
          { label: "V-Rules",       value: [...new Set(REQUIREMENTS.flatMap((r) => r.vRuleIds))].length,   color: "text-amber-700",  bg: "bg-amber-50 border-amber-100"   },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[12px] font-medium text-slate-700 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* 要件カード */}
      <div className="space-y-3">
        {REQUIREMENTS.map((req) => {
          const open = active === req.id;
          return (
            <div key={req.id} className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              <button
                className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors"
                onClick={() => setActive(open ? null : req.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="text-[10px] font-mono font-bold text-slate-400">{req.id}</span>
                      <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded border", req.articleColor)}>{req.article}</span>
                    </div>
                    <div className="text-[13px] font-bold text-slate-800 mb-1">{req.title}</div>
                    <div className="flex gap-1 flex-wrap">
                      {req.iRuleIds.map((r) => (
                        <span key={r} className="text-[9.5px] font-mono font-bold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">{r}</span>
                      ))}
                      {req.vRuleIds.map((r) => (
                        <span key={r} className="text-[9.5px] font-mono font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">{r}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 text-right">
                    <div>
                      {req.iRuleIds.length > 0 && <div className="text-[10px] text-indigo-600 font-medium">I×{req.iRuleIds.length}</div>}
                      <div className="text-[10px] text-amber-600 font-medium">V×{req.vRuleIds.length}</div>
                    </div>
                    {open
                      ? <Code2 className="w-4 h-4 text-violet-400" />
                      : <ArrowRight className="w-4 h-4 text-slate-300" />}
                  </div>
                </div>
              </button>
              {open && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-3">
                  <p className="text-[12.5px] text-slate-700 leading-relaxed">{req.description}</p>
                  <div className="bg-slate-900 text-green-300 rounded-lg px-4 py-3">
                    <div className="text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">SWRL条件式</div>
                    <code className="text-[11.5px] leading-relaxed whitespace-pre-wrap font-mono">{req.condition}</code>
                  </div>
                  <div>
                    <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1">FIBOオントロジークラス</div>
                    <code className="text-[10.5px] text-violet-700 font-mono">{req.fibo}</code>
                  </div>
                  <div className="flex gap-2">
                    <Link href="/b1/swrl-workbench">
                      <span className="text-[11px] text-amber-600 hover:underline cursor-pointer flex items-center gap-1">
                        SWRLルール生成 <ArrowRight className="w-3 h-3" />
                      </span>
                    </Link>
                    <span className="text-slate-300">|</span>
                    <Link href="/b1/matrix">
                      <span className="text-[11px] text-violet-600 hover:underline cursor-pointer flex items-center gap-1">
                        マトリクス確認 <ArrowRight className="w-3 h-3" />
                      </span>
                    </Link>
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
