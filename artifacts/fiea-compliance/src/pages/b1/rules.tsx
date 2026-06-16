import { useState, useMemo } from "react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Shield, Brain, Search, X, SlidersHorizontal, FileDown, Loader2,
  Activity, Info, ChevronRight, Share2, Code,
} from "lucide-react";

const SEV_CLS: Record<string, string> = {
  Critical: "bg-red-100 text-red-700 border-red-300",
  High:     "bg-orange-100 text-orange-700 border-orange-300",
  Medium:   "bg-amber-100 text-amber-700 border-amber-300",
  Low:      "bg-slate-100 text-slate-500 border-slate-300",
};
const SEV_JP: Record<string, string> = {
  Critical: "重大", High: "高", Medium: "中", Low: "低",
};
const TAG_CLS: Record<string, string> = {
  NEW: "bg-violet-100 text-violet-700 border-violet-200",
  MOD: "bg-blue-100 text-blue-700 border-blue-200",
  INH: "bg-slate-100 text-slate-500 border-slate-200",
};
const TAG_LABEL: Record<string, string> = { NEW: "B1新規", MOD: "M1修正", INH: "M1継承" };

interface VRule {
  id: string; name: string; nameEn: string; sev: string;
  basis: string; description: string; swrl: string; tag: "NEW" | "MOD" | "INH";
  ruleType: "V-Rule"; fireCount?: number;
}
interface IRule {
  id: string; name: string; trigger: string; result: string;
  sev: string; tag: "NEW" | "INH";
  ruleType: "I-Rule"; basis?: string; fireCount?: number;
}
type AnyRule = VRule | IRule;

const V_RULES: VRule[] = [
  {
    id: "V-M1-01", name: "経験不整合", nameEn: "ExperienceMismatch",
    sev: "High", basis: "金商法第40条", tag: "INH", ruleType: "V-Rule",
    description: "デリバティブ未経験 × 超高リスク商品（Grade5）への勧誘を検知する。M1共通ルール：B1でも継承適用。",
    swrl: `CustomerAccountHolder(?c) ∧ derivativeExperience(?c, :ExpNone) ∧
hasSolicitationRecord(?c, ?s) ∧ solicitsInstrument(?s, ?p) ∧
UltraHighRiskInstrument(?p)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V01-EXPERIENCE-MISMATCH")`,
  },
  {
    id: "V-M1-02", name: "高リスク×低資産", nameEn: "HighRiskLowAsset",
    sev: "High", basis: "金商法第40条", tag: "INH", ruleType: "V-Rule",
    description: "低資産顧客（AssetLt3M）への高リスク商品（Grade4以上）勧誘を検知する。M1共通ルール：B1でも継承適用。",
    swrl: `LowAssetAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧
solicitsInstrument(?s, ?p) ∧ HighRiskInstrument(?p)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V02-HIGHRISK-LOWASSET")`,
  },
  {
    id: "V-M1-05", name: "複合最重大（高齢×低資産×最高リスク）", nameEn: "CompoundCritical",
    sev: "Critical", basis: "金商法第40条+内閣府令117条", tag: "INH", ruleType: "V-Rule",
    description: "高齢×低資産×最高リスク（Grade5）の三要素複合違反。即時エスカレーション。M1共通ルール：B1でも継承適用。",
    swrl: `ElderlyCustomerAccountHolderAH(?c) ∧ LowAssetAccountHolderAH(?c) ∧
hasSolicitationRecord(?c, ?s) ∧ solicitsInstrument(?s, ?p) ∧
UltraHighRiskInstrument(?p)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V05-COMPOUND-CRITICAL")`,
  },
  {
    id: "V-M1-08", name: "書面未交付", nameEn: "DisclosureDocMissing",
    sev: "High", basis: "金商法第37条の3", tag: "MOD", ruleType: "V-Rule",
    description: "契約締結前交付書面（第37条の3書面）が交付されていない勧誘記録を検知する。v1.0修正：書面中心に変更。B1ではV-B1-08Bとして有効期限切れ検知に拡張。",
    swrl: `SolicitationRecord(?s) ∧ hasAssessment(?s, ?a) ∧ SuitabilityAssessment(?a) ∧
not(disclosureDocDelivered(?s, true))
→ DisclosureObligation(?s) ∧ violationCode(?s, "V08-NO-PREDISCLOSURE-DOC")`,
  },
  {
    id: "V-M1-09", name: "説明不足（低知識×複雑）", nameEn: "ExplanationInsufficient",
    sev: "Medium", basis: "金商法第40条の2+内閣府令117条", tag: "MOD", ruleType: "V-Rule",
    description: "低知識顧客×複雑商品×理解度確認なしの組み合わせを検知する。v1.0修正：理解度確認を追加。B1では通貨OPT向けV-B1-14/OPT-01/02として拡張。",
    swrl: `CustomerAccountHolder(?c) ∧ knowledgeLevel(?c, :KnowledgeLow) ∧
hasSolicitationRecord(?c, ?s) ∧ solicitsInstrument(?s, ?p) ∧
ComplexFinancialInstrument(?p) ∧ hasExplanationRecord(?s, ?e) ∧
not(customerComprehensionConfirmed(?e, true))
→ EnhancedExplanationRequired(?s) ∧ violationCode(?s, "V09-COMPREHENSION-UNCONFIRMED")`,
  },
  {
    id: "V-B1-08B", name: "書面有効期限切れ", nameEn: "DisclosureDocExpired",
    sev: "High", basis: "金商法第37条の3", tag: "NEW", ruleType: "V-Rule",
    description: "交付書面の有効期限が勧誘日より前に切れている場合を検知する。V-M1-08の有効期限管理拡張。",
    swrl: `SolicitationRecord(?s) ∧ disclosureDocExpiry(?s, ?exp) ∧
solicitationDate(?s, ?sd) ∧ swrlb:greaterThan(?sd, ?exp)
→ DisclosureObligation(?s) ∧ violationCode(?s, "V08B-DISCLOSURE-EXPIRED")`,
  },
  {
    id: "V-B1-11", name: "再勧誘禁止違反", nameEn: "ReSolicitationViolation",
    sev: "High", basis: "金商法第38条の2第2号", tag: "NEW", ruleType: "V-Rule",
    description: "顧客が勧誘を断った後（solicitationRejected=true）、同顧客へ再勧誘した記録を検知する。",
    swrl: `CustomerAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s1) ∧
hasSolicitationRecord(?c, ?s2) ∧ solicitationRejected(?s1, true) ∧
solicitationDate(?s1, ?d1) ∧ solicitationDate(?s2, ?d2) ∧
swrlb:greaterThan(?d2, ?d1)
→ SuitabilityViolation(?s2) ∧ violationCode(?s2, "V11-RE-SOLICITATION")`,
  },
  {
    id: "V-B1-12", name: "不招請勧誘", nameEn: "UnsolicitedSolicitationViolation",
    sev: "High", basis: "金商法第38条の2第1号", tag: "NEW", ruleType: "V-Rule",
    description: "OTCデリバティブへの勧誘受託意思確認なし（かつ法人ヘッジ/特定投資家除外非該当）を検知する。",
    swrl: `CustomerAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧
solicitsInstrument(?s, ?p) ∧ OTCDerivativeInstrument(?p) ∧
not(hasSolicitationConsent(?s, true)) ∧
not(CorporateHedgeExemptCandidate(?c)) ∧ not(ProfessionalInvestorExempt(?c))
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V12-UNSOLICITED-OTC")`,
  },
  {
    id: "V-B1-13", name: "断定的判断提供禁止違反", nameEn: "AssertiveJudgmentProvided",
    sev: "Critical", basis: "金商法第38条第2号", tag: "NEW", ruleType: "V-Rule",
    description: "将来の利益について断定的判断を提供した勧誘記録を検知する。Critical＝即時エスカレーション。",
    swrl: `SolicitationRecord(?s) ∧ hasAssertiveJudgment(?s, true)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V13-ASSERTIVE-JUDGMENT") ∧
   violationSeverity(?s, :SeverityCritical) ∧ ComplianceAlert(?s)`,
  },
  {
    id: "V-B1-14", name: "通貨オプション非線形損益未説明", nameEn: "CurrencyOptionNonLinearExplanationMissing",
    sev: "High", basis: "金商法第37条の3+第40条の2", tag: "NEW", ruleType: "V-Rule",
    description: "通貨オプション勧誘でシミュレーション（非線形損益説明）が提示されていない場合を検知する。",
    swrl: `CustomerAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧
solicitsInstrument(?s, ?p) ∧ CurrencyOption(?p) ∧
hasExplanationRecord(?s, ?e) ∧ not(simulationProvided(?e, true))
→ ExplanationDeficiency(?s) ∧ violationCode(?s, "V14-OPTION-NONLINEAR-UNEXPLAINED")`,
  },
  {
    id: "V-B1-15", name: "損失補填・特別利益提供禁止違反", nameEn: "LossCompensationViolation",
    sev: "Critical", basis: "金商法第39条", tag: "NEW", ruleType: "V-Rule",
    description: "損失補填または特別利益提供の約束をした勧誘記録を検知する。Critical＝即時エスカレーション。",
    swrl: `SolicitationRecord(?s) ∧ hasLossCompensationPromise(?s, true)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V15-LOSS-COMPENSATION") ∧
   violationSeverity(?s, :SeverityCritical) ∧ ComplianceAlert(?s)`,
  },
  {
    id: "V-B1-16", name: "デリバティブ無経験×高リスクOTC", nameEn: "DerivativeNoExperience",
    sev: "High", basis: "金商法第40条", tag: "NEW", ruleType: "V-Rule",
    description: "デリバティブ取引経験なし（ExpNone）×店頭デリバティブ×Grade4以上の組み合わせを検知する。",
    swrl: `CustomerAccountHolder(?c) ∧ derivativeExperience(?c, :ExpNone) ∧
hasSolicitationRecord(?c, ?s) ∧ solicitsInstrument(?s, ?p) ∧
OTCDerivativeInstrument(?p) ∧ hasRiskGrade(?p, ?g) ∧ swrlb:greaterThan(?g, 3)
→ SuitabilityViolation(?s) ∧ violationCode(?s, "V16-DERIV-NO-EXPERIENCE")`,
  },
  {
    id: "V-B1-OPT-01", name: "バリア条件説明不足", nameEn: "CurrencyOptionBarrierUnexplained",
    sev: "High", basis: "金商法第37条の3+第40条の2", tag: "NEW", ruleType: "V-Rule",
    description: "バリア付き通貨オプション（ノックイン/ノックアウト）でバリア条件説明が未実施の場合を検知する。",
    swrl: `CustomerAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧
solicitsInstrument(?s, ?p) ∧ BarrierOptionInstrument(?p) ∧
hasExplanationRecord(?s, ?e) ∧ not(barrierConditionExplained(?e, true))
→ ExplanationDeficiency(?s) ∧ violationCode(?s, "VOPT01-BARRIER-UNEXPLAINED")`,
  },
  {
    id: "V-B1-OPT-02", name: "プレミアム説明不足", nameEn: "CurrencyOptionPremiumUnexplained",
    sev: "Medium", basis: "金商法第37条の3", tag: "NEW", ruleType: "V-Rule",
    description: "通貨オプション勧誘でプレミアム（オプション料）の説明が未実施の場合を検知する。",
    swrl: `CurrencyOptionSolicitationRecord(?s) ∧ hasExplanationRecord(?s, ?e) ∧
CurrencyOptionExplanationRecord(?e) ∧ not(premiumExplained(?e, true))
→ ExplanationDeficiency(?s) ∧ violationCode(?s, "VOPT02-PREMIUM-UNEXPLAINED")`,
  },
  {
    id: "V-B1-OPT-03", name: "実需なし通貨オプション勧誘", nameEn: "CurrencyOptionNoActualHedge",
    sev: "High", basis: "金商法第40条", tag: "NEW", ruleType: "V-Rule",
    description: "法人顧客で実需確認なし（hasActualHedgeNeed=false）×通貨オプション勧誘を検知する。特定投資家除外あり。",
    swrl: `CorporateAccountHolder(?c) ∧ hasSolicitationRecord(?c, ?s) ∧
solicitsInstrument(?s, ?p) ∧ CurrencyOption(?p) ∧
not(hasActualHedgeNeed(?c, true)) ∧ not(ProfessionalInvestorExempt(?c))
→ SuitabilityViolation(?s) ∧ violationCode(?s, "VOPT03-NO-HEDGE-NEED")`,
  },
];

const I_RULES: IRule[] = [
  { id: "I-M1-01", name: "ElderlyAccountHolder", basis: "内閣府令117条", ruleType: "I-Rule",
    trigger: "CustomerAccountHolder(?c) ∧ age(?c, ?a) ∧ swrlb:greaterThanOrEqual(?a, 75)",
    result: "ElderlyCustomerAccountHolderAH(?c)", sev: "High", tag: "INH" },
  { id: "I-M1-02", name: "LowAssetAccountHolder", basis: "金商法第40条", ruleType: "I-Rule",
    trigger: "CustomerAccountHolder(?c) ∧ financialAssetBand(?c, :AssetLt3M)",
    result: "LowAssetAccountHolderAH(?c)", sev: "High", tag: "INH" },
  { id: "I-M1-03", name: "LowDerivativeExpAccountHolder", basis: "金商法第40条", ruleType: "I-Rule",
    trigger: "CustomerAccountHolder(?c) ∧ derivativeExperience(?c, :ExpNone) ∧ investmentCategory(?c, :CatDerivative)",
    result: "LowDerivativeExpAccountHolderAH(?c)", sev: "High", tag: "INH" },
  { id: "I-M1-05", name: "HighRiskInstrument", basis: "金商法第40条", ruleType: "I-Rule",
    trigger: "FinancialInstrument(?p) ∧ productRiskGrade(?p, 4)",
    result: "HighRiskInstrument(?p)", sev: "High", tag: "INH" },
  { id: "I-M1-06", name: "UltraHighRiskInstrument", basis: "金商法第40条", ruleType: "I-Rule",
    trigger: "FinancialInstrument(?p) ∧ productRiskGrade(?p, 5)",
    result: "UltraHighRiskInstrument(?p)", sev: "High", tag: "INH" },
  { id: "I-B1-07", name: "SolicitationConsentMissing", basis: "金商法第38条の2", ruleType: "I-Rule",
    trigger: "SolicitationRecord(?s) ∧ not(hasSolicitationConsent(?s, true))",
    result: "SolicitationConsentMissingSR(?s)", sev: "High", tag: "NEW" },
  { id: "I-B1-08", name: "CorporateHedgeExemptCandidate", basis: "金商法第38条の2", ruleType: "I-Rule",
    trigger: "CorporateAccountHolder(?c) ∧ isHedgePurpose(?c, true)",
    result: "CorporateHedgeExemptCandidateAH(?c)", sev: "Medium", tag: "NEW" },
  { id: "I-B1-09", name: "ProfessionalInvestorExempt", basis: "金商法第45条", ruleType: "I-Rule",
    trigger: "CustomerAccountHolder(?c) ∧ isProfessionalInvestor(?c, true)",
    result: "ProfessionalInvestorExemptAH(?c)", sev: "Low", tag: "NEW" },
];

const ALL_RULES: AnyRule[] = [...V_RULES, ...I_RULES];
const SEVERITIES = ["Critical", "High", "Medium", "Low"] as const;

// ── PDF出力 ────────────────────────────────────────────────────────────────────

function buildB1PdfHtml(rules: AnyRule[]): string {
  const now = new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
  const iRules = rules.filter((r) => r.ruleType === "I-Rule") as IRule[];
  const vRules = rules.filter((r) => r.ruleType === "V-Rule") as VRule[];
  const SEV_COLOR: Record<string, string> = {
    Critical: "#dc2626", High: "#ea580c", Medium: "#ca8a04", Low: "#16a34a",
  };
  const escHtml = (s: string) =>
    String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const renderVRule = (rule: VRule, idx: number) => {
    const parts = rule.swrl.split(/\n→ /);
    const body = parts[0] ?? rule.swrl;
    const head = parts[1] ?? "";
    return `
    <div class="rule-card ${idx > 0 ? "page-break-avoid" : ""}">
      <div class="rule-header">
        <div class="rule-id-block">
          <span class="rule-id">${escHtml(rule.id)}</span>
          <span class="badge-severity" style="background:${SEV_COLOR[rule.sev] ?? "#6b7280"}22;color:${SEV_COLOR[rule.sev] ?? "#6b7280"};border:1px solid ${SEV_COLOR[rule.sev] ?? "#6b7280"}44">${SEV_JP[rule.sev] ?? rule.sev}</span>
          <span class="badge-tag tag-${rule.tag.toLowerCase()}">${TAG_LABEL[rule.tag]}</span>
        </div>
        <span class="rule-type">V-Rule</span>
      </div>
      <div class="rule-name">${escHtml(rule.name)}</div>
      <div class="rule-desc">${escHtml(rule.description)}</div>
      ${rule.basis ? `<div class="legal-basis">📋 ${escHtml(rule.basis)}</div>` : ""}
      <div class="swrl-block">
        <div class="swrl-section">
          <div class="swrl-label"># Body (IF 条件)</div>
          <pre class="swrl-code body">${escHtml(body)}</pre>
        </div>
        <div class="swrl-arrow">→</div>
        <div class="swrl-section">
          <div class="swrl-label"># Head (THEN 結論)</div>
          <pre class="swrl-code head">${escHtml(head)}</pre>
        </div>
      </div>
    </div>`;
  };

  const renderIRule = (rule: IRule, idx: number) => `
    <div class="rule-card ${idx > 0 ? "page-break-avoid" : ""}">
      <div class="rule-header">
        <div class="rule-id-block">
          <span class="rule-id irule-id">${escHtml(rule.id)}</span>
          <span class="badge-infer">推論</span>
          <span class="badge-tag tag-${rule.tag.toLowerCase()}">${TAG_LABEL[rule.tag]}</span>
        </div>
        <span class="rule-type">I-Rule</span>
      </div>
      <div class="rule-name">${escHtml(rule.name)}</div>
      ${rule.basis ? `<div class="legal-basis">📋 ${escHtml(rule.basis)}</div>` : ""}
      <div class="swrl-block">
        <div class="swrl-section">
          <div class="swrl-label"># Body (IF 条件)</div>
          <pre class="swrl-code body">${escHtml(rule.trigger)}</pre>
        </div>
        <div class="swrl-arrow">→</div>
        <div class="swrl-section">
          <div class="swrl-label"># Head (THEN 推論結果)</div>
          <pre class="swrl-code head">${escHtml(rule.result)}</pre>
        </div>
      </div>
    </div>`;

  const section = (title: string, color: string, content: string, count: number) => `
    <div class="section-header" style="border-left:4px solid ${color}">
      <span class="section-title">${title}</span>
      <span class="section-count">${count} 件</span>
    </div>${content}`;

  return `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"/>
<title>B1 SWRLルール一覧</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif;font-size:10pt;color:#1e293b;background:#fff;padding:0}
.cover{padding:60px 50px 40px;border-bottom:3px solid #7c3aed;margin-bottom:32px}
.cover-badge{display:inline-block;background:#ede9fe;color:#7c3aed;font-size:7.5pt;font-weight:700;padding:2px 10px;border-radius:20px;letter-spacing:.05em;margin-bottom:12px}
.cover-title{font-size:22pt;font-weight:900;color:#1e293b;margin-bottom:8px}
.cover-meta{font-size:9pt;color:#64748b;display:flex;gap:24px;flex-wrap:wrap}
.section-header{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#f8fafc;margin:28px 0 12px;page-break-after:avoid}
.section-title{font-size:12pt;font-weight:800}
.section-count{font-size:9pt;color:#64748b;background:#e2e8f0;padding:2px 8px;border-radius:10px}
.rule-card{border:1px solid #e2e8f0;border-radius:6px;margin-bottom:14px;overflow:hidden;page-break-inside:avoid}
.rule-header{background:#f1f5f9;padding:8px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e2e8f0}
.rule-id-block{display:flex;align-items:center;gap:8px}
.rule-id{font-family:monospace;font-size:11pt;font-weight:900;color:#7c3aed}
.irule-id{color:#3b82f6}
.rule-type{font-size:8pt;color:#64748b;background:#e2e8f0;padding:2px 6px;border-radius:4px}
.badge-severity{font-size:8pt;font-weight:700;padding:2px 7px;border-radius:4px}
.badge-infer{font-size:8pt;font-weight:700;padding:2px 7px;border-radius:4px;background:#dbeafe;color:#1d4ed8;border:1px solid #bfdbfe}
.badge-tag{font-size:7.5pt;font-weight:700;padding:2px 6px;border-radius:4px}
.tag-new{background:#ede9fe;color:#7c3aed;border:1px solid #c4b5fd}
.tag-mod{background:#dbeafe;color:#1d4ed8;border:1px solid #bfdbfe}
.tag-inh{background:#f1f5f9;color:#64748b;border:1px solid #e2e8f0}
.rule-name{padding:8px 14px 2px;font-size:10.5pt;font-weight:700}
.rule-desc{padding:3px 14px 8px;font-size:9pt;color:#475569;line-height:1.5}
.legal-basis{padding:4px 14px 6px;font-size:8.5pt;color:#334155;background:#f0fdf4;border-top:1px solid #dcfce7}
.swrl-block{padding:10px 14px;background:#f8fafc;border-top:1px solid #e2e8f0;display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:start}
.swrl-label{font-size:7.5pt;color:#94a3b8;margin-bottom:4px;font-family:monospace}
.swrl-code{font-family:"Courier New",monospace;font-size:7.5pt;line-height:1.6;white-space:pre-wrap;word-break:break-all;border-left:2px solid #94a3b8;padding-left:8px}
.swrl-code.body{border-color:#34d399;color:#064e3b}
.swrl-code.head{border-color:#60a5fa;color:#1e3a5f}
.swrl-arrow{font-size:16pt;font-weight:900;color:#94a3b8;padding-top:18px;text-align:center;align-self:center}
@page{size:A4;margin:15mm 12mm}
@media print{.rule-card{page-break-inside:avoid}.section-header{page-break-after:avoid}}
</style></head><body>
<div class="cover">
  <div class="cover-badge">金融商品取引法 B1 OTCデリバ適合性原則 v2.0</div>
  <div class="cover-title">B1 SWRLルール 全件一覧</div>
  <div class="cover-meta">
    <span><b>出力日時：</b>${escHtml(now)}</span>
    <span><b>総ルール数：</b>${rules.length}件（I-Rules:${iRules.length} / V-Rules:${vRules.length}）</span>
    <span><b>対象条文：</b>金商法第38条・38条の2・39条・40条・40条の2・45条</span>
  </div>
</div>
${section("I-Rules — 中間クラス推論ルール", "#3b82f6", iRules.map((r, i) => renderIRule(r, i)).join(""), iRules.length)}
${section("V-Rules — 適合性違反検出ルール", "#7c3aed", vRules.map((r, i) => renderVRule(r, i)).join(""), vRules.length)}
</body></html>`;
}

function exportPdf(rules: AnyRule[], setExporting: (v: boolean) => void) {
  setExporting(true);
  const html = buildB1PdfHtml(rules);
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) { alert("ポップアップがブロックされています。"); setExporting(false); return; }
  win.document.write(html);
  win.document.close();
  win.addEventListener("load", () => setTimeout(() => { win.print(); setExporting(false); }, 400));
  setTimeout(() => setExporting(false), 4000);
}

// ── プレビュー ─────────────────────────────────────────────────────────────────

function RulePreview({ rule }: { rule: AnyRule }) {
  const isV = rule.ruleType === "V-Rule";
  const body = isV
    ? (rule as VRule).swrl.split(/\n→ /)[0]
    : (rule as IRule).trigger;
  const head = isV
    ? ((rule as VRule).swrl.split(/\n→ /)[1] ?? "")
    : (rule as IRule).result;
  return (
    <div className="w-[500px] bg-white border border-slate-200 rounded-xl shadow-xl p-4 space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="font-mono text-sm font-bold text-violet-700">{rule.id}</span>
        <Badge variant="outline" className={cn("text-[9px]", isV ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-blue-50 text-blue-700 border-blue-200")}>
          {isV ? "V-Rule" : "I-Rule"}
        </Badge>
        {isV && (rule as VRule).sev && (
          <Badge variant="outline" className={cn("text-[9px]", SEV_CLS[(rule as VRule).sev])}>
            {SEV_JP[(rule as VRule).sev]}
          </Badge>
        )}
        <Badge variant="outline" className={cn("text-[9px]", TAG_CLS[rule.tag])}>
          {TAG_LABEL[rule.tag]}
        </Badge>
      </div>
      {isV && <p className="text-xs text-slate-600 leading-relaxed">{(rule as VRule).description}</p>}
      <div className="rounded-lg overflow-hidden border border-slate-100 text-[10px] font-mono">
        <div className="bg-emerald-50 px-3 py-1 text-emerald-700 font-semibold tracking-wide text-[9px] border-b border-emerald-100">
          IF (Body)
        </div>
        <pre className="px-3 py-2 text-emerald-800 whitespace-pre-wrap break-all leading-snug bg-emerald-50/40 max-h-28 overflow-hidden">
          {body}
        </pre>
        <div className="bg-blue-50 px-3 py-1 text-blue-700 font-semibold tracking-wide text-[9px] border-y border-blue-100">
          THEN (Head)
        </div>
        <pre className="px-3 py-2 text-blue-800 whitespace-pre-wrap break-all leading-snug bg-blue-50/40 max-h-16 overflow-hidden">
          {head}
        </pre>
      </div>
      {"basis" in rule && rule.basis && (
        <div className="flex items-start gap-1.5 text-[10px] text-slate-500 bg-slate-50 rounded px-2 py-1.5">
          <Shield className="w-3 h-3 mt-0.5 shrink-0 text-slate-400" />
          {rule.basis}
        </div>
      )}
    </div>
  );
}

// ── テーブル行 ─────────────────────────────────────────────────────────────────

function RuleRow({ rule, odd }: { rule: AnyRule; odd: boolean }) {
  const [showPreview, setShowPreview] = useState(false);
  const isV = rule.ruleType === "V-Rule";
  const isM1 = rule.tag === "INH" || rule.tag === "MOD";

  return (
    <tr className={cn(
      "group border-b border-border transition-colors hover:bg-primary/5",
      odd ? "bg-muted/20" : "bg-white",
      isM1 && "border-l-2 border-l-blue-200",
    )}>
      <td className="px-3 py-1.5 whitespace-nowrap">
        <div className="flex items-center gap-1.5">
          <span className={cn("font-mono text-[12px] font-bold", isV ? "text-violet-700" : "text-blue-700")}>{rule.id}</span>
          <Badge variant="outline" className={cn("text-[8px] font-semibold px-1 py-0",
            isV ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-blue-50 text-blue-600 border-blue-200",
          )}>
            {isV ? "V" : "I"}
          </Badge>
          {isM1 && <Share2 className="w-3 h-3 text-blue-400" title="M1共通" />}
        </div>
      </td>
      <td className="px-3 py-1.5 min-w-[200px]">
        <div className="font-medium text-[12px] text-foreground leading-tight">{rule.name}</div>
        {isV && (
          <div className="text-[10px] text-muted-foreground mt-0 line-clamp-1 max-w-[280px] leading-tight">
            {(rule as VRule).description}
          </div>
        )}
      </td>
      <td className="px-3 py-1.5 whitespace-nowrap">
        {isV && (rule as VRule).sev ? (
          <Badge variant="outline" className={cn("text-[9px] font-semibold px-1.5 py-0", SEV_CLS[(rule as VRule).sev])}>
            {SEV_JP[(rule as VRule).sev] ?? (rule as VRule).sev}
          </Badge>
        ) : (
          <span className="text-[10px] text-muted-foreground/50">—</span>
        )}
      </td>
      <td className="px-3 py-1.5 max-w-[160px]">
        <span className="text-[10px] text-slate-500 line-clamp-1 leading-snug">
          {"basis" in rule ? rule.basis ?? "—" : "—"}
        </span>
      </td>
      <td className="px-3 py-1.5 whitespace-nowrap">
        <Badge variant="outline" className={cn("text-[9px] font-semibold px-1.5 py-0", TAG_CLS[rule.tag])}>
          {TAG_LABEL[rule.tag]}
        </Badge>
      </td>
      <td className="px-3 py-1.5 whitespace-nowrap text-center">
        <div className="flex items-center justify-center gap-1">
          <Activity className="w-3 h-3 text-primary/60" />
          <span className="font-mono text-[12px] font-semibold text-foreground">{rule.fireCount ?? 0}</span>
        </div>
      </td>
      <td className="px-3 py-1.5 whitespace-nowrap">
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <button
              onMouseEnter={() => setShowPreview(true)}
              onMouseLeave={() => setShowPreview(false)}
              className="p-1 rounded border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="プレビュー"
            >
              <Info className="w-3 h-3" />
            </button>
            {showPreview && (
              <div className="absolute right-0 top-7 z-50">
                <RulePreview rule={rule} />
              </div>
            )}
          </div>
          <Link href="/b1/swrl-workbench">
            <div className="flex items-center gap-0.5 px-2 py-1 rounded bg-violet-600 text-white text-[11px] font-medium hover:bg-violet-700 transition-colors cursor-pointer">
              詳細 <ChevronRight className="w-3 h-3" />
            </div>
          </Link>
        </div>
      </td>
    </tr>
  );
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function B1Rules() {
  const [exporting,  setExporting]  = useState(false);
  const [activeTab,  setActiveTab]  = useState<"all" | "V-Rule" | "I-Rule">("all");
  const [query,      setQuery]      = useState("");
  const [severities, setSeverities] = useState<Set<string>>(new Set());

  const iCount = I_RULES.length;
  const vCount = V_RULES.length;

  function toggleSev(s: string) {
    setSeverities((prev) => {
      const n = new Set(prev); n.has(s) ? n.delete(s) : n.add(s); return n;
    });
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_RULES.filter((r) => {
      if (activeTab !== "all" && r.ruleType !== activeTab) return false;
      const searchFields = [r.id, r.name, "description" in r ? r.description : "", "basis" in r ? r.basis : ""].filter(Boolean);
      if (q && !searchFields.some((s) => s?.toLowerCase().includes(q))) return false;
      if (severities.size && r.ruleType === "V-Rule" && !severities.has((r as VRule).sev)) return false;
      return true;
    });
  }, [activeTab, query, severities]);

  const hasFilter = query || severities.size || activeTab !== "all";

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 flex items-center gap-2">
            <Code className="w-7 h-7 text-violet-600" /> B1 SWRLルール一覧
          </h1>
          <p className="text-muted-foreground text-sm">
            デリバ適合性原則 v2.0 — V-Rules（違反検出）と I-Rules（中間推論）＋ M1共通ルール継承・修正
          </p>
        </div>
        <button
          disabled={exporting}
          onClick={() => exportPdf(ALL_RULES, setExporting)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
        >
          {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
          {exporting ? "準備中..." : `PDF出力（${ALL_RULES.length}件）`}
        </button>
      </div>

      {/* サマリ */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "V-Rules 合計",  value: vCount,                                          cls: "text-violet-700 bg-violet-50 border-violet-100" },
          { label: "M1継承/修正",   value: V_RULES.filter((r) => r.tag !== "NEW").length,   cls: "text-blue-700 bg-blue-50 border-blue-100"     },
          { label: "B1新規",        value: V_RULES.filter((r) => r.tag === "NEW").length,   cls: "text-amber-700 bg-amber-50 border-amber-100"   },
          { label: "I-Rules 合計",  value: iCount,                                          cls: "text-indigo-700 bg-indigo-50 border-indigo-100" },
        ].map((s) => (
          <div key={s.label} className={cn("rounded-lg border px-4 py-3 shadow-sm", s.cls)}>
            <div className={cn("text-2xl font-bold")}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* フィルターパネル */}
      <div className="border border-border rounded-xl bg-card shadow-sm">
        <div className="p-3 border-b border-border bg-muted/20 flex flex-wrap items-center gap-3">
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            {([
              { id: "all",    label: "全件",               count: ALL_RULES.length },
              { id: "V-Rule", label: "V-Rules（違反検出）", count: vCount },
              { id: "I-Rule", label: "I-Rules（中間推論）", count: iCount },
            ] as const).map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5",
                  activeTab === t.id ? "bg-white shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
                <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full font-mono",
                  activeTab === t.id ? "bg-primary/10 text-primary" : "bg-muted-foreground/20 text-muted-foreground",
                )}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[180px] max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ID・ルール名・条文で検索..."
              className="w-full bg-background border border-border rounded-md pl-8 pr-8 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
            {query && (
              <button onClick={() => setQuery("")} className="absolute right-2.5 top-2">
                <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide">重要度</span>
            <div className="flex gap-1">
              {SEVERITIES.map((s) => (
                <button
                  key={s}
                  onClick={() => toggleSev(s)}
                  className={cn(
                    "px-2 py-1 rounded border text-[10px] font-semibold transition-all",
                    severities.has(s) ? SEV_CLS[s] + " ring-1 ring-current" : "bg-background border-border text-muted-foreground hover:bg-muted",
                  )}
                >
                  {SEV_JP[s]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-4 py-2 flex items-center gap-3 border-b border-border bg-muted/10 text-xs text-muted-foreground">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>
            <span className="font-semibold text-foreground">{filtered.length}</span> 件
            {hasFilter && ALL_RULES.length !== filtered.length && ` / 全${ALL_RULES.length}件`}
          </span>
          {hasFilter && (
            <button
              onClick={() => { setQuery(""); setSeverities(new Set()); setActiveTab("all"); }}
              className="ml-auto flex items-center gap-1 text-[11px] border border-border rounded px-2 py-0.5 bg-background hover:bg-muted transition-colors"
            >
              <X className="w-3 h-3" /> リセット
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border text-[10px] uppercase tracking-wide">
              <tr>
                <th className="px-3 py-2 whitespace-nowrap">ルールID / 種別</th>
                <th className="px-3 py-2">ルール名 / 概要</th>
                <th className="px-3 py-2 whitespace-nowrap">重要度</th>
                <th className="px-3 py-2">法的根拠</th>
                <th className="px-3 py-2 whitespace-nowrap">区分</th>
                <th className="px-3 py-2 text-center whitespace-nowrap">検知数</th>
                <th className="px-3 py-2 whitespace-nowrap">アクション</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rule, i) => (
                <RuleRow key={rule.id} rule={rule} odd={i % 2 === 1} />
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-14 text-center text-muted-foreground">
                    <Code className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">{hasFilter ? "条件に一致するルールがありません。" : "ルールデータがありません。"}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-border bg-muted/5 flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" className="text-[9px] bg-blue-50 text-blue-600 border-blue-200">I</Badge>
            <span>I-Rules：顧客/商品の中間クラスを推論するルール</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" className="text-[9px] bg-amber-50 text-amber-700 border-amber-200">V</Badge>
            <span>V-Rules：適合性違反（SuitabilityViolation）を検出するルール</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Share2 className="w-3 h-3 text-blue-400" />
            <span>M1共通アイコン付きはM1モジュールで定義された継承/修正ルール</span>
          </div>
          <div className="ml-auto flex items-center gap-1 text-[10px]">
            <Info className="w-3 h-3" /> 行末の <span className="font-semibold">ⓘ</span> でSWRLコードをプレビュー表示
          </div>
        </div>
      </div>
    </div>
  );
}
