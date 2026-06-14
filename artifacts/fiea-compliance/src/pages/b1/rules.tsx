import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Shield, Brain, ChevronDown, ChevronRight, Share2 } from "lucide-react";

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-200",
  High:     "bg-orange-100 text-orange-700 border-orange-200",
  Medium:   "bg-yellow-100 text-yellow-700 border-yellow-200",
  Low:      "bg-slate-100 text-slate-500 border-slate-200",
};
const SEV_JP: Record<string, string> = {
  Critical: "重大", High: "高", Medium: "中", Low: "低",
};

interface Rule {
  id: string; name: string; nameEn: string; sev: string;
  basis: string; description: string; swrl: string; tag: "NEW" | "MOD" | "INH";
}
interface IRule {
  id: string; name: string; trigger: string; result: string; sev: string; tag: "NEW" | "INH";
}

const V_RULES: Rule[] = [
  {
    id: "V-M1-01", name: "経験不整合",           nameEn: "ExperienceMismatch",
    sev: "High", basis: "金商法第40条", tag: "INH",
    description: "デリバティブ未経験 × 超高リスク商品（Grade5）への勧誘を検知する。M1共通ルール：B1でも継承適用。",
    swrl: `CustomerAccountHolder(?c) ∧ derivativeExperience(?c, :ExpNone) ∧
hasSolicitationRecord(?c, ?s) ∧ solicitsInstrument(?s, ?p) ∧
UltraHighRiskInstrument(?p)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V01-EXPERIENCE-MISMATCH")`,
  },
  {
    id: "V-M1-02", name: "高リスク×低資産",       nameEn: "HighRiskLowAsset",
    sev: "High", basis: "金商法第40条", tag: "INH",
    description: "低資産顧客（AssetLt3M）への高リスク商品（Grade4以上）勧誘を検知する。M1共通ルール：B1でも継承適用。",
    swrl: `LowAssetAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧
solicitsInstrument(?s, ?p) ∧ HighRiskInstrument(?p)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V02-HIGHRISK-LOWASSET")`,
  },
  {
    id: "V-M1-05", name: "複合最重大（高齢×低資産×最高リスク）", nameEn: "CompoundCritical",
    sev: "Critical", basis: "金商法第40条+内閣府令117条", tag: "INH",
    description: "高齢×低資産×最高リスク（Grade5）の三要素複合違反。即時エスカレーション。M1共通ルール：B1でも継承適用。",
    swrl: `ElderlyCustomerAccountHolderAH(?c) ∧ LowAssetAccountHolderAH(?c) ∧
hasSolicitationRecord(?c, ?s) ∧ solicitsInstrument(?s, ?p) ∧
UltraHighRiskInstrument(?p)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V05-COMPOUND-CRITICAL")`,
  },
  {
    id: "V-M1-08", name: "書面未交付",             nameEn: "DisclosureDocMissing",
    sev: "High", basis: "金商法第37条の3", tag: "MOD",
    description: "契約締結前交付書面（第37条の3書面）が交付されていない勧誘記録を検知する。v1.0修正：書面中心に変更。B1ではV-B1-08Bとして有効期限切れ検知に拡張。",
    swrl: `SolicitationRecord(?s) ∧ hasAssessment(?s, ?a) ∧ SuitabilityAssessment(?a) ∧
not(disclosureDocDelivered(?s, true))
→ DisclosureObligation(?s) ∧ violationCode(?s, "V08-NO-PREDISCLOSURE-DOC")`,
  },
  {
    id: "V-M1-09", name: "説明不足（低知識×複雑）", nameEn: "ExplanationInsufficient",
    sev: "Medium", basis: "金商法第40条の2+内閣府令117条", tag: "MOD",
    description: "低知識顧客×複雑商品×理解度確認なしの組み合わせを検知する。v1.0修正：理解度確認を追加。B1では通貨OPT向けV-B1-14/OPT-01/02として拡張。",
    swrl: `CustomerAccountHolder(?c) ∧ knowledgeLevel(?c, :KnowledgeLow) ∧
hasSolicitationRecord(?c, ?s) ∧ solicitsInstrument(?s, ?p) ∧
ComplexFinancialInstrument(?p) ∧ hasExplanationRecord(?s, ?e) ∧
not(customerComprehensionConfirmed(?e, true))
→ EnhancedExplanationRequired(?s) ∧ violationCode(?s, "V09-COMPREHENSION-UNCONFIRMED")`,
  },
  {
    id: "V-B1-08B", name: "書面有効期限切れ",      nameEn: "DisclosureDocExpired",
    sev: "High", basis: "金商法第37条の3", tag: "NEW",
    description: "交付書面の有効期限が勧誘日より前に切れている場合を検知する。V-M1-08の有効期限管理拡張。",
    swrl: `SolicitationRecord(?s) ∧ disclosureDocExpiry(?s, ?exp) ∧
solicitationDate(?s, ?sd) ∧ swrlb:greaterThan(?sd, ?exp)
→ DisclosureObligation(?s) ∧ violationCode(?s, "V08B-DISCLOSURE-EXPIRED")`,
  },
  {
    id: "V-B1-11", name: "再勧誘禁止違反",         nameEn: "ReSolicitationViolation",
    sev: "High", basis: "金商法第38条の2第2号", tag: "NEW",
    description: "顧客が勧誘を断った後（solicitationRejected=true）、同顧客へ再勧誘した記録を検知する。",
    swrl: `CustomerAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s1) ∧
hasSolicitationRecord(?c, ?s2) ∧ solicitationRejected(?s1, true) ∧
solicitationDate(?s1, ?d1) ∧ solicitationDate(?s2, ?d2) ∧
swrlb:greaterThan(?d2, ?d1)
→ SuitabilityViolation(?s2) ∧ violationCode(?s2, "V11-RE-SOLICITATION")`,
  },
  {
    id: "V-B1-12", name: "不招請勧誘",             nameEn: "UnsolicitedSolicitationViolation",
    sev: "High", basis: "金商法第38条の2第1号", tag: "NEW",
    description: "OTCデリバティブへの勧誘受託意思確認なし（かつ法人ヘッジ/特定投資家除外非該当）を検知する。",
    swrl: `CustomerAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧
solicitsInstrument(?s, ?p) ∧ OTCDerivativeInstrument(?p) ∧
not(hasSolicitationConsent(?s, true)) ∧
not(CorporateHedgeExemptCandidate(?c)) ∧ not(ProfessionalInvestorExempt(?c))
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V12-UNSOLICITED-OTC")`,
  },
  {
    id: "V-B1-13", name: "断定的判断提供禁止違反",  nameEn: "AssertiveJudgmentProvided",
    sev: "Critical", basis: "金商法第38条第2号", tag: "NEW",
    description: "将来の利益について断定的判断を提供した勧誘記録を検知する。Critical＝即時エスカレーション。",
    swrl: `SolicitationRecord(?s) ∧ hasAssertiveJudgment(?s, true)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V13-ASSERTIVE-JUDGMENT") ∧
   violationSeverity(?s, :SeverityCritical) ∧ ComplianceAlert(?s)`,
  },
  {
    id: "V-B1-14", name: "通貨オプション非線形損益未説明", nameEn: "CurrencyOptionNonLinearExplanationMissing",
    sev: "High", basis: "金商法第37条の3+第40条の2", tag: "NEW",
    description: "通貨オプション勧誘でシミュレーション（非線形損益説明）が提示されていない場合を検知する。",
    swrl: `CustomerAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧
solicitsInstrument(?s, ?p) ∧ CurrencyOption(?p) ∧
hasExplanationRecord(?s, ?e) ∧ not(simulationProvided(?e, true))
→ ExplanationDeficiency(?s) ∧ violationCode(?s, "V14-OPTION-NONLINEAR-UNEXPLAINED")`,
  },
  {
    id: "V-B1-15", name: "損失補填・特別利益提供禁止違反", nameEn: "LossCompensationViolation",
    sev: "Critical", basis: "金商法第39条", tag: "NEW",
    description: "損失補填または特別利益提供の約束をした勧誘記録を検知する。Critical＝即時エスカレーション。",
    swrl: `SolicitationRecord(?s) ∧ hasLossCompensationPromise(?s, true)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V15-LOSS-COMPENSATION") ∧
   violationSeverity(?s, :SeverityCritical) ∧ ComplianceAlert(?s)`,
  },
  {
    id: "V-B1-16", name: "デリバティブ無経験×高リスクOTC", nameEn: "DerivativeNoExperience",
    sev: "High", basis: "金商法第40条", tag: "NEW",
    description: "デリバティブ取引経験なし（ExpNone）×店頭デリバティブ×Grade4以上の組み合わせを検知する。",
    swrl: `CustomerAccountHolder(?c) ∧ derivativeExperience(?c, :ExpNone) ∧
hasSolicitationRecord(?c, ?s) ∧ solicitsInstrument(?s, ?p) ∧
OTCDerivativeInstrument(?p) ∧ hasRiskGrade(?p, ?g) ∧ swrlb:greaterThan(?g, 3)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V16-DERIV-NO-EXPERIENCE")`,
  },
  {
    id: "V-B1-OPT-01", name: "バリア条件説明不足",  nameEn: "CurrencyOptionBarrierUnexplained",
    sev: "High", basis: "金商法第37条の3+第40条の2", tag: "NEW",
    description: "バリア付き通貨オプション（ノックイン/ノックアウト）でバリア条件説明が未実施の場合を検知する。",
    swrl: `CustomerAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧
solicitsInstrument(?s, ?p) ∧ BarrierOptionInstrument(?p) ∧
hasExplanationRecord(?s, ?e) ∧ not(barrierConditionExplained(?e, true))
→ ExplanationDeficiency(?s) ∧ violationCode(?s, "VOPT01-BARRIER-UNEXPLAINED")`,
  },
  {
    id: "V-B1-OPT-02", name: "プレミアム説明不足",  nameEn: "CurrencyOptionPremiumUnexplained",
    sev: "Medium", basis: "金商法第37条の3", tag: "NEW",
    description: "通貨オプション勧誘でプレミアム（オプション料）の説明が未実施の場合を検知する。",
    swrl: `CurrencyOptionSolicitationRecord(?s) ∧ hasExplanationRecord(?s, ?e) ∧
CurrencyOptionExplanationRecord(?e) ∧ not(premiumExplained(?e, true))
→ ExplanationDeficiency(?s) ∧ violationCode(?s, "VOPT02-PREMIUM-UNEXPLAINED")`,
  },
  {
    id: "V-B1-OPT-03", name: "実需なし通貨オプション勧誘", nameEn: "CurrencyOptionNoActualHedge",
    sev: "High", basis: "金商法第40条", tag: "NEW",
    description: "法人顧客で実需確認なし（hasActualHedgeNeed=false）×通貨オプション勧誘を検知する。特定投資家除外あり。",
    swrl: `CorporateAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧
solicitsInstrument(?s, ?p) ∧ CurrencyOption(?p) ∧
not(hasActualHedgeNeed(?c, true)) ∧ not(ProfessionalInvestorExempt(?c))
→ SuitabilityViolation(?s) ∧ violationCode(?s, "VOPT03-NO-HEDGE-NEED")`,
  },
];

const I_RULES: IRule[] = [
  { id: "I-M1-01", name: "ElderlyAccountHolder",          trigger: "CustomerAccountHolder ∧ Age75Plus",                  result: "ElderlyCustomerAccountHolderAH",   sev: "High",   tag: "INH" },
  { id: "I-M1-02", name: "LowAssetAccountHolder",         trigger: "CustomerAccountHolder ∧ AssetLt3M",                  result: "LowAssetAccountHolderAH",          sev: "High",   tag: "INH" },
  { id: "I-M1-03", name: "LowDerivativeExpAccountHolder", trigger: "CustomerAccountHolder ∧ ExpNone ∧ CatDerivative",    result: "LowDerivativeExpAccountHolderAH",  sev: "High",   tag: "INH" },
  { id: "I-M1-05", name: "HighRiskInstrument",            trigger: "FinancialInstrument ∧ Grade4",                       result: "HighRiskInstrument",               sev: "High",   tag: "INH" },
  { id: "I-M1-06", name: "UltraHighRiskInstrument",       trigger: "FinancialInstrument ∧ Grade5",                       result: "UltraHighRiskInstrument",          sev: "High",   tag: "INH" },
  { id: "I-B1-07", name: "SolicitationConsentMissing",    trigger: "SolicitationRecord ∧ hasSolicitationConsent=false",  result: "SolicitationConsentMissingSR",     sev: "High",   tag: "NEW" },
  { id: "I-B1-08", name: "CorporateHedgeExemptCandidate", trigger: "CorporateAccountHolder ∧ isHedgePurpose=true",       result: "CorporateHedgeExemptCandidateAH",  sev: "Medium", tag: "NEW" },
  { id: "I-B1-09", name: "ProfessionalInvestorExempt",    trigger: "CustomerAccountHolder ∧ isProfessionalInvestor=true", result: "ProfessionalInvestorExemptAH",    sev: "Low",    tag: "NEW" },
];

const TAG_CLS: Record<string, string> = {
  NEW: "bg-violet-100 text-violet-700 border-violet-200",
  MOD: "bg-blue-100 text-blue-700 border-blue-200",
  INH: "bg-slate-100 text-slate-500 border-slate-200",
};
const TAG_LABEL: Record<string, string> = { NEW: "B1新規", MOD: "M1修正", INH: "M1継承" };

function RuleCard({ rule, showScope }: { rule: Rule; showScope?: boolean }) {
  const [open, setOpen] = useState(false);
  const isM1 = rule.tag === "INH" || rule.tag === "MOD";
  return (
    <div className={cn(
      "border rounded-lg overflow-hidden",
      open ? "border-violet-200" : isM1 ? "border-blue-200 bg-blue-50/20" : "border-slate-200"
    )}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors"
      >
        <span className="font-mono text-[11px] text-violet-700 w-[130px] shrink-0">{rule.id}</span>
        <span className="font-semibold text-sm text-slate-800 flex-1">{rule.name}</span>
        {isM1 && showScope && (
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded border bg-blue-100 text-blue-700 border-blue-200 flex items-center gap-1 shrink-0">
            <Share2 className="w-2.5 h-2.5" /> M1共通
          </span>
        )}
        <span className={cn("text-[10px] border px-1.5 py-0.5 rounded font-semibold shrink-0", SEV_CLS[rule.sev])}>{SEV_JP[rule.sev]}</span>
        <span className={cn("text-[10px] border px-1.5 py-0.5 rounded font-semibold ml-1 shrink-0", TAG_CLS[rule.tag])}>{TAG_LABEL[rule.tag]}</span>
        {open ? <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />}
      </button>
      {open && (
        <div className="border-t border-slate-100 px-4 py-3 bg-slate-50/50 space-y-3">
          <div className="text-xs text-slate-600">{rule.description}</div>
          <div className="text-[11px] text-slate-500 font-medium">根拠: <span className="text-slate-700">{rule.basis}</span></div>
          <div>
            <div className="text-[10px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">SWRLルール</div>
            <pre className="text-[10px] font-mono bg-slate-900 text-green-300 rounded-md p-3 overflow-x-auto leading-relaxed whitespace-pre-wrap">
              {rule.swrl}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

type VTab = "all" | "b1" | "m1";
type RuleTab = "v" | "i";

export default function B1Rules() {
  const [ruleTab, setRuleTab] = useState<RuleTab>("v");
  const [vFilter, setVFilter] = useState<VTab>("all");
  const [iFilter, setIFilter] = useState<VTab>("all");

  const m1VRules = V_RULES.filter((r) => r.tag === "INH" || r.tag === "MOD");
  const b1VRules = V_RULES.filter((r) => r.tag === "NEW");
  const m1IRules = I_RULES.filter((r) => r.tag === "INH");
  const b1IRules = I_RULES.filter((r) => r.tag === "NEW");

  const displayedV = vFilter === "all" ? V_RULES : vFilter === "m1" ? m1VRules : b1VRules;
  const displayedI = iFilter === "all" ? I_RULES : iFilter === "m1" ? m1IRules : b1IRules;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Shield className="w-5 h-5 text-violet-600" />
          <h1 className="text-2xl font-bold tracking-tight">B1 SWRLルール一覧</h1>
          <Badge variant="outline" className="font-mono text-xs text-slate-400">v2.0</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          デリバティブ適合性原則 SWRL知識モデル — V-Rules（違反検出）+ I-Rules（中間推論）＋M1共通ルール
        </p>
      </div>

      {/* サマリ */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "V-Rules 合計",   value: V_RULES.length,   cls: "text-violet-700", bg: "bg-violet-50" },
          { label: "M1継承/修正",    value: m1VRules.length,  cls: "text-blue-700",   bg: "bg-blue-50"   },
          { label: "B1新規",         value: b1VRules.length,  cls: "text-amber-700",  bg: "bg-amber-50"  },
          { label: "I-Rules 合計",   value: I_RULES.length,   cls: "text-indigo-700", bg: "bg-indigo-50" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-lg border border-slate-100 px-4 py-3", s.bg)}>
            <div className={cn("text-2xl font-bold", s.cls)}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* メインタブ */}
      <div className="flex gap-2">
        {[
          { key: "v" as const, label: "V-Rules（違反検出）", icon: <Shield className="w-4 h-4" /> },
          { key: "i" as const, label: "I-Rules（中間推論）", icon: <Brain  className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setRuleTab(t.key)}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border transition-all",
              ruleTab === t.key
                ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* V-Rules */}
      {ruleTab === "v" && (
        <div className="space-y-3">
          <div className="flex gap-1.5">
            {([
              { key: "all", label: `全て（${V_RULES.length}）` },
              { key: "m1",  label: `M1共通（${m1VRules.length}）` },
              { key: "b1",  label: `B1専用（${b1VRules.length}）` },
            ] as const).map((f) => (
              <button key={f.key} onClick={() => setVFilter(f.key)} className={cn(
                "text-[10.5px] font-semibold px-3 py-1 rounded border transition-colors flex items-center gap-1",
                vFilter === f.key
                  ? f.key === "m1" ? "bg-blue-600 text-white border-blue-600"
                    : f.key === "b1" ? "bg-amber-600 text-white border-amber-600"
                    : "bg-violet-600 text-white border-violet-600"
                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
              )}>
                {f.key === "m1" && <Share2 className="w-3 h-3" />}
                {f.label}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {displayedV.map((r) => <RuleCard key={r.id} rule={r} showScope />)}
          </div>
        </div>
      )}

      {/* I-Rules */}
      {ruleTab === "i" && (
        <div className="space-y-3">
          <div className="flex gap-1.5">
            {([
              { key: "all", label: `全て（${I_RULES.length}）` },
              { key: "m1",  label: `M1共通（${m1IRules.length}）` },
              { key: "b1",  label: `B1専用（${b1IRules.length}）` },
            ] as const).map((f) => (
              <button key={f.key} onClick={() => setIFilter(f.key)} className={cn(
                "text-[10.5px] font-semibold px-3 py-1 rounded border transition-colors flex items-center gap-1",
                iFilter === f.key
                  ? f.key === "m1" ? "bg-blue-600 text-white border-blue-600"
                    : f.key === "b1" ? "bg-amber-600 text-white border-amber-600"
                    : "bg-violet-600 text-white border-violet-600"
                  : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
              )}>
                {f.key === "m1" && <Share2 className="w-3 h-3" />}
                {f.label}
              </button>
            ))}
          </div>
          <Card>
            <CardContent className="p-0">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-500 w-[120px]">規則ID</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-500 w-[240px]">クラス名</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-500">トリガー条件</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-slate-500 w-[200px]">推論結果クラス</th>
                    <th className="text-center px-4 py-2.5 font-semibold text-slate-500 w-[60px]">重篤度</th>
                    <th className="text-center px-4 py-2.5 font-semibold text-slate-500 w-[70px]">区分</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedI.map((r, i) => (
                    <tr key={r.id} className={cn(
                      "border-b border-slate-50",
                      i % 2 === 0 ? "bg-white" : "bg-slate-50/30",
                      (r.tag === "INH") && "bg-blue-50/30"
                    )}>
                      <td className="px-4 py-3 font-mono text-[10px] text-indigo-700">{r.id}</td>
                      <td className="px-4 py-3 font-medium text-slate-700">
                        <div className="flex items-center gap-1.5">
                          {r.name}
                          {r.tag === "INH" && <Share2 className="w-3 h-3 text-blue-400" title="M1共通" />}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-500 font-mono text-[10px]">{r.trigger}</td>
                      <td className="px-4 py-3 font-mono text-[10px] text-slate-600">{r.result}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn("text-[10px] border px-1.5 py-0.5 rounded font-semibold", SEV_CLS[r.sev])}>
                          {SEV_JP[r.sev]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn("text-[10px] border px-1.5 py-0.5 rounded font-semibold", TAG_CLS[r.tag])}>
                          {TAG_LABEL[r.tag]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
