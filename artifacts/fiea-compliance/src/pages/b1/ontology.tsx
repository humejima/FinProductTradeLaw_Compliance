import { useState, useEffect } from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import {
  Layers, ChevronRight, ChevronDown, GitBranch, Box,
  Database, ExternalLink, Info, Shield, Star, Building2,
  AlertTriangle, CheckCircle2, Loader2, RefreshCw, BadgeCheck,
} from "lucide-react";

type B1Stats = {
  source: "neo4j" | "memory";
  total: number;
  withViolations: number;
  professional: number;
  hedgePurpose: number;
  alertCount: number;
  warningCount: number;
  okCount: number;
  byRank: { A: number; B: number; C: number };
  fiboInstances: {
    CorporateCustomer: number;
    CorporateAccountHolder: number;
    ProfessionalInvestorAccountHolder: number;
    LowDerivativeExpAccountHolder: number;
  };
};

// ── M1共通クラス（FIBO根拠あり、v1.0継承） ──────────────────────────────────

const M1_CLASSES = [
  {
    id: "CustomerAccountHolder",
    label: "顧客口座保有者",
    fiboUri: "fibo-fbc-pas-caa:CustomerAccountHolder",
    module: "FBC / ClientsAndAccounts",
    usageType: "★ コア（FIBO直接使用）",
    usageColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
    definition: "金商法上の「顧客」に対応。適合性原則の判定対象となる口座保有者。",
    m1Usage: "全SWRLルールのドメイン（主語クラス）。V-M1-01〜V-M1-10の起点。",
    properties: [
      { name: "fsa:age", type: "xsd:integer", desc: "年齢（AgeLt30/Age30to75/Age75Plus）" },
      { name: "fsa:assetBand", type: "enum", desc: "資産帯（AssetLt3M〜AssetGe30M）" },
      { name: "fsa:knowledgeLevel", type: "enum", desc: "知識水準（KnowledgeNone〜KnowledgeHigh）" },
      { name: "fsa:riskToleranceBand", type: "enum", desc: "リスク許容度（RiskTolNone〜RiskTolHigh）" },
      { name: "fsa:investmentObjective", type: "enum", desc: "投資目的（ObjPreserve〜ObjSpeculative）" },
      { name: "fsa:liquidityNeed", type: "enum", desc: "流動性ニーズ（LiqNeedHigh/Medium/Low）" },
      { name: "fsa:investmentHorizon", type: "enum", desc: "投資期間（HorizonLt1Y/1to5Y/Ge5Y）" },
    ],
    children: ["ElderlyCustomerAccountHolder", "LowAssetAccountHolder", "LowDerivativeExpAccountHolder",
               "CapitalPreservationAccountHolder", "CorporateAccountHolder", "ProfessionalInvestorAccountHolder"],
  },
  {
    id: "FinancialInstrument",
    label: "金融商品",
    fiboUri: "fibo-fbc-fi-fi:FinancialInstrument",
    module: "FBC / FinancialInstruments",
    usageType: "★ コア（FIBO直接使用）",
    usageColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
    definition: "金商法上の「金融商品」に対応。株式・債券・デリバティブ・暗号資産等を包含する上位クラス。",
    m1Usage: "商品リスクグレード（Grade1〜Grade5）の付与先。V-M1-02・V-M1-06等で参照。",
    properties: [
      { name: "fsa:hasRiskGrade", type: "enum", desc: "リスクグレード（Grade1〜Grade5）" },
      { name: "fsa:hasComplexityLevel", type: "enum", desc: "複雑度（Simple/Moderate/Complex）" },
    ],
    children: ["Security", "DerivativeInstrument", "OTCDerivativeInstrument", "CryptoAssetInstrument",
               "HighRiskInstrument", "UltraHighRiskInstrument"],
  },
  {
    id: "SolicitationRecord",
    label: "勧誘記録",
    fiboUri: "fsa:SolicitationRecord",
    module: "FSA拡張（v1.0）",
    usageType: "☆ FSA拡張（FIBO基底）",
    usageColor: "text-blue-700 bg-blue-50 border-blue-200",
    definition: "個別の勧誘行為の記録。顧客・商品・書面交付・適合性評価を紐付けるハブクラス。",
    m1Usage: "V-M1-08（書面交付）・V-M1-09（説明義務）の主語。すべてのV-Rulesがこのクラスのインスタンスに違反を付与する。",
    properties: [
      { name: "fsa:disclosureDocDelivered", type: "xsd:boolean", desc: "契約締結前交付書面の交付有無" },
      { name: "fsa:disclosureDocExpiry", type: "xsd:date", desc: "書面有効期限" },
      { name: "fsa:solicitationDate", type: "xsd:date", desc: "勧誘実施日" },
    ],
    children: ["CurrencyOptionSolicitationRecord"],
  },
  {
    id: "SuitabilityAssessment",
    label: "適合性評価",
    fiboUri: "fsa:SuitabilityAssessment",
    module: "FSA拡張（v1.0）",
    usageType: "☆ FSA拡張（FIBO基底）",
    usageColor: "text-blue-700 bg-blue-50 border-blue-200",
    definition: "顧客×商品の適合性評価レコード。V-Rulesが違反を付与し、I-Rulesが中間分類を付与する対象。",
    m1Usage: "fsa:SolicitationRecordShape（SHACL）で最低1つの関連付けが必須。",
    properties: [
      { name: "fsa:suitabilityDecision", type: "enum", desc: "判定結果（Suitable/ConditionalSuitable/Unsuitable）" },
    ],
    children: ["SuitabilityDecision"],
  },
  {
    id: "ExplanationRecord",
    label: "説明記録",
    fiboUri: "fsa:ExplanationRecord",
    module: "FSA拡張（v1.0）",
    usageType: "☆ FSA拡張（FIBO基底）",
    usageColor: "text-blue-700 bg-blue-50 border-blue-200",
    definition: "勧誘時の説明内容記録。説明水準・理解度確認・シミュレーション提供等を管理。",
    m1Usage: "V-M1-09（低知識×複雑商品×不十分説明）の根拠クラス。",
    properties: [
      { name: "fsa:explanationLevel", type: "enum", desc: "説明水準（Standard/Enhanced/Insufficient）" },
      { name: "fsa:customerComprehensionConfirmed", type: "xsd:boolean", desc: "顧客理解確認の有無" },
      { name: "fsa:simulationProvided", type: "xsd:boolean", desc: "シミュレーション提供の有無" },
    ],
    children: ["CurrencyOptionExplanationRecord"],
  },
  {
    id: "ElderlyCustomerAccountHolder",
    label: "高齢顧客",
    fiboUri: "fsa:ElderlyCustomerAccountHolder",
    module: "FSA拡張（v1.0）",
    usageType: "☆ FSA拡張（FIBO基底）",
    usageColor: "text-blue-700 bg-blue-50 border-blue-200",
    definition: "I-M1-01が推論するクラス。Age75Plus条件でCustomerAccountHolderから分類される。",
    m1Usage: "V-M1-04（高齢者×複雑商品）・V-M1-05（複合最重大）のトリガー条件。",
    properties: [],
    children: [],
  },
];

// ── B1専用クラス（v2.0新規/拡張） ────────────────────────────────────────────

const B1_CLASSES = [
  {
    id: "CorporateAccountHolder",
    label: "法人顧客",
    fiboUri: "fsa:CorporateAccountHolder",
    parent: "fibo-fbc-pas-caa:CustomerAccountHolder",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "法人格確認済みの法人顧客。取引権限確認・機関意思決定確認対象。チェックシート項番3対応。",
    b1Usage: "V-B1-11/12/16・I-B1-08/09の主要ドメイン。法人ヘッジ目的確認（isHedgePurpose）・特定投資家（isProfessionalInvestor）の保持者。",
    properties: [
      { name: "fsa:hasCorporateAuthority", type: "xsd:boolean", desc: "取引権限確認済み（代表取締役/授権者）" },
      { name: "fsa:hasBoardResolution", type: "xsd:boolean", desc: "取締役会決議の有無" },
      { name: "fsa:isProfessionalInvestor", type: "xsd:boolean", desc: "特定投資家該当性（第45条）" },
      { name: "fsa:derivativeExperience", type: "enum", desc: "デリバ経験（ExpNone/Low/Medium/High）" },
      { name: "fsa:hasCreditLineApproved", type: "xsd:boolean", desc: "与信枠承認済み" },
      { name: "fsa:hasActualHedgeNeed", type: "xsd:boolean", desc: "実需確認済み（外貨建債務等）" },
      { name: "fsa:foreignExchangeExperience", type: "enum", desc: "外貨取引経験（FXExpNone/Low/High）" },
    ],
    children: ["CorporateHedgerAccountHolder", "ProfessionalInvestorAccountHolder"],
    checklist: "項番3-1〜3-5",
  },
  {
    id: "ProfessionalInvestorAccountHolder",
    label: "特定投資家",
    fiboUri: "fsa:ProfessionalInvestorAccountHolder",
    parent: "fsa:CorporateAccountHolder",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "金商法第45条の特定投資家。適合性原則・説明義務・不招請勧誘禁止等の一部が適用除外となる。",
    b1Usage: "I-B1-09 ProfessionalInvestorExemptが推論されると、V-B1-12/16等の主要V-Rulesのトリガー条件が無効化される。",
    properties: [
      { name: "fsa:isProfessionalInvestor", type: "xsd:boolean", desc: "true — I-B1-09推論の根拠" },
    ],
    children: ["QualifiedInstitutionalInvestor"],
    checklist: "項番3-5",
  },
  {
    id: "QualifiedInstitutionalInvestor",
    label: "適格機関投資家",
    fiboUri: "fsa:QualifiedInstitutionalInvestor",
    parent: "fsa:ProfessionalInvestorAccountHolder",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "最広範な適用除外対象。銀行・保険会社・年金基金・投資法人等が該当。",
    b1Usage: "ProfessionalInvestorExemptより広い除外範囲。すべての勧誘規制が適用除外。",
    properties: [],
    children: [],
    checklist: "項番3-5",
  },
  {
    id: "CorporateHedgerAccountHolder",
    label: "法人ヘッジ目的顧客",
    fiboUri: "fsa:CorporateHedgerAccountHolder",
    parent: "fsa:CorporateAccountHolder",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "外貨建債務等の実需を持ち、ヘッジ目的でOTCデリバを取引する法人顧客。不招請勧誘禁止の適用除外候補。",
    b1Usage: "I-B1-08 CorporateHedgeExemptCandidateが推論されると、V-B1-12（不招請勧誘）がスキップされる（施行令16条の4）。",
    properties: [
      { name: "fsa:isHedgePurpose", type: "xsd:boolean", desc: "ヘッジ目的 — I-B1-08推論の根拠" },
      { name: "fsa:hasActualHedgeNeed", type: "xsd:boolean", desc: "実需確認済み — V-B1-OPT-03判定根拠" },
    ],
    children: [],
    checklist: "項番4-5・4-6",
  },
  {
    id: "OTCDerivativeInstrument",
    label: "店頭デリバティブ（OTC）",
    fiboUri: "fsa:OTCDerivativeInstrument",
    parent: "fibo-fbc-fi-fi:FinancialInstrument",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "金利スワップ・通貨スワップ・通貨オプション等のOTC店頭デリバティブ4類型の共通親クラス。Grade4〜5が標準。",
    b1Usage: "V-B1-12（不招請勧誘 — OTCデリバ対象）・V-B1-16（デリバ無経験×Grade4+）のドメイン商品クラス。",
    properties: [
      { name: "fsa:hasRiskGrade", type: "enum", desc: "リスクグレード（通常Grade4〜Grade5）" },
      { name: "fsa:hasNotionalAmount", type: "xsd:decimal", desc: "想定元本（万円）" },
    ],
    children: ["InterestRateSwap", "ForeignExchangeSwap", "CurrencyOption", "StructuredOTCInstrument"],
    checklist: "項番1-5",
  },
  {
    id: "InterestRateSwap",
    label: "金利スワップ",
    fiboUri: "fibo-der-drc-swp:InterestRateSwap",
    parent: "fsa:OTCDerivativeInstrument",
    module: "FIBO DER（既存FIBOクラス）",
    usageType: "★ コア（FIBO直接使用）",
    usageColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
    definition: "固定金利と変動金利を交換するスワップ契約。Grade4（最大損失率〜50%）。",
    b1Usage: "サンプルデータ：円金利スワップ5年（固定受取）。V-B1-16のチェック対象（Grade4商品）。",
    properties: [],
    children: [],
    checklist: "項番1-5",
  },
  {
    id: "ForeignExchangeSwap",
    label: "通貨スワップ",
    fiboUri: "fibo-der-drc-fx:ForeignExchangeSwap",
    parent: "fsa:OTCDerivativeInstrument",
    module: "FIBO DER（既存FIBOクラス）",
    usageType: "★ コア（FIBO直接使用）",
    usageColor: "text-emerald-700 bg-emerald-50 border-emerald-200",
    definition: "異なる通貨の元本・利息を交換するスワップ契約。Grade4（最大損失率〜50%）。",
    b1Usage: "サンプルデータ：USD/JPY通貨スワップ3年。V-B1-16のチェック対象（Grade4商品）。",
    properties: [],
    children: [],
    checklist: "項番1-5",
  },
  {
    id: "CurrencyOption",
    label: "通貨オプション",
    fiboUri: "fsa:CurrencyOption",
    parent: "fsa:OTCDerivativeInstrument",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "コール/プットオプション。Grade5（最大損失率100%超・UltraHigh）。FIBOでは詳細クラス未定義のためfsa拡張。",
    b1Usage: "V-B1-14（非線形損益説明）・V-B1-OPT-03（実需確認）の対象。別紙A（通貨オプション追加確認シート）全項目が適用される。",
    properties: [
      { name: "fsa:currencyPair", type: "xsd:string", desc: "通貨ペア（例: USD/JPY）" },
      { name: "fsa:optionType", type: "enum", desc: "種別（Call/Put/Barrier）" },
      { name: "fsa:strikePrice", type: "xsd:decimal", desc: "行使価格" },
      { name: "fsa:premiumAmount", type: "xsd:decimal", desc: "プレミアム（円）" },
      { name: "fsa:maturityDate", type: "xsd:date", desc: "満期日" },
    ],
    children: ["BarrierOptionInstrument"],
    checklist: "別紙A 全項目",
  },
  {
    id: "BarrierOptionInstrument",
    label: "バリア付き通貨オプション",
    fiboUri: "fsa:BarrierOptionInstrument",
    parent: "fsa:CurrencyOption",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "ノックイン・ノックアウト等のバリア条件付き通貨オプション。最も複雑なGrade5商品。",
    b1Usage: "V-B1-OPT-01（バリア条件説明不足）の対象商品クラス。SHACLのsparqlバリデーション対象。",
    properties: [],
    children: [],
    checklist: "別紙A A-3-5",
  },
  {
    id: "StructuredOTCInstrument",
    label: "仕組みデリバティブ",
    fiboUri: "fsa:StructuredOTCInstrument",
    parent: "fsa:OTCDerivativeInstrument",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "複合条件付きのOTC店頭デリバティブ。Grade5（最高リスク）。",
    b1Usage: "低知識×複雑商品でV-M1-09（説明義務強化）が適用される。",
    properties: [],
    children: [],
    checklist: "項番1-5",
  },
  {
    id: "CurrencyOptionSolicitationRecord",
    label: "通貨オプション勧誘記録",
    fiboUri: "fsa:CurrencyOptionSolicitationRecord",
    parent: "fsa:SolicitationRecord",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "通貨オプション固有の勧誘記録。別紙Aの追加確認項目（勧誘受託意思・書面交付・専用説明記録）を保持。",
    b1Usage: "V-B1-OPT-02（プレミアム説明不足）の主語クラス。SHACLのfsa:CurrencyOptionSolicitationShapeで必須プロパティが定義される。",
    properties: [
      { name: "fsa:hasSolicitationConsent", type: "xsd:boolean", desc: "勧誘受託意思確認（項番6-1）" },
      { name: "fsa:isHedgePurpose", type: "xsd:boolean", desc: "ヘッジ目的確認（項番4-5）" },
      { name: "fsa:solicitationRejected", type: "xsd:boolean", desc: "顧客による拒否フラグ（V-B1-11用）" },
      { name: "fsa:hasAssertiveJudgment", type: "xsd:boolean", desc: "断定的判断提供フラグ（V-B1-13用）" },
      { name: "fsa:hasLossCompensationPromise", type: "xsd:boolean", desc: "損失補填約束フラグ（V-B1-15用）" },
    ],
    children: [],
    checklist: "別紙A 全体",
  },
  {
    id: "CurrencyOptionExplanationRecord",
    label: "通貨オプション説明記録",
    fiboUri: "fsa:CurrencyOptionExplanationRecord",
    parent: "fsa:ExplanationRecord",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "通貨オプション固有の説明記録。非線形損益・プレミアム・バリア条件・シミュレーション等の説明状況を管理。",
    b1Usage: "V-B1-14・V-B1-OPT-01/02のすべてがこのクラスのプロパティを参照してルールを判定する。",
    properties: [
      { name: "fsa:premiumExplained", type: "xsd:boolean", desc: "プレミアム説明済み（別紙A A-3-4）" },
      { name: "fsa:barrierConditionExplained", type: "xsd:boolean", desc: "バリア条件説明済み（別紙A A-3-5）" },
      { name: "fsa:fxSimulationProvided", type: "xsd:boolean", desc: "FXシミュレーション提供済み（別紙A A-3-6）" },
      { name: "fsa:earlyTerminationExplained", type: "xsd:boolean", desc: "早期終了説明済み（別紙A A-3-7）" },
    ],
    children: [],
    checklist: "別紙A A-3-2〜A-3-7",
  },
  {
    id: "SuitabilityDecision",
    label: "適合性判定",
    fiboUri: "fsa:SuitabilityDecision",
    parent: "fsa:SuitabilityAssessment",
    module: "FSA拡張（v2.0 NEW）",
    usageType: "○ B1新規（fsa拡張）",
    usageColor: "text-violet-700 bg-violet-50 border-violet-200",
    definition: "総合的な適合性判定結果クラス。顧客ランク・判定結果（適合/条件付き/不適合）・例外承認・承認者記録を保持。チェックシート項番7対応。",
    b1Usage: "V-B1-JUDGE-01（適合）・V-B1-JUDGE-02（条件付き適合）が推論によって生成するクラスのインスタンス。",
    properties: [
      { name: "fsa:suitabilityDecision", type: "enum", desc: "判定結果（Suitable/ConditionalSuitable/Unsuitable）" },
      { name: "fsa:customerRank", type: "enum", desc: "顧客ランク（RankA/B/C）" },
      { name: "fsa:exceptionApprovalRequired", type: "xsd:boolean", desc: "例外承認要否（条件付き適合時）" },
      { name: "fsa:exceptionApprover", type: "xsd:string", desc: "例外承認者（管理職名）" },
      { name: "fsa:approvalDate", type: "xsd:date", desc: "承認日" },
    ],
    children: [],
    checklist: "項番7-1〜7-7",
  },
];

// ── Neo4j ノード定義（PDF 9節） ──────────────────────────────────────────────

const NEO4J_NODES = [
  { label: ":OTCDerivativeInstrument", props: "instrumentType, notionalAmount, riskGrade, complexityLevel",      owl: "fsa:OTCDerivativeInstrument",            isNew: true  },
  { label: ":CurrencyOption",          props: "currencyPair, optionType, strikePrice, premiumAmount, maturityDate, isBarrier", owl: "fsa:CurrencyOption",         isNew: true  },
  { label: ":CorporateCustomer",       props: "entityName, hasCorporateAuthority, hasBoardResolution, isProfessionalInvestor, hasActualHedgeNeed", owl: "fsa:CorporateAccountHolder", isNew: true  },
  { label: ":SolicitationRecord",      props: "solicitationDate, hasSolicitationConsent, isHedgePurpose, solicitationRejected, hasAssertiveJudgment, hasLossCompensationPromise", owl: "fsa:SolicitationRecord", isNew: false },
  { label: ":SuitabilityDecision",     props: "decision, customerRank, conditionalCondition, exceptionApprovalRequired, exceptionApprover, approvalDate", owl: "fsa:SuitabilityDecision", isNew: true  },
  { label: ":CurrencyOptionExplanationRecord", props: "premiumExplained, barrierConditionExplained, fxSimulationProvided, earlyTerminationExplained", owl: "fsa:CurrencyOptionExplanationRecord", isNew: true },
];

const NEO4J_RELS = [
  { rel: ":SOLICITS_DERIVATIVE",           from: "SolicitationRecord",        to: "OTCDerivativeInstrument",          isNew: true  },
  { rel: ":HAS_SUITABILITY_DECISION",       from: "SolicitationRecord",        to: "SuitabilityDecision",              isNew: true  },
  { rel: ":HAS_CURRENCY_OPTION_EXPLANATION", from: "SolicitationRecord",       to: "CurrencyOptionExplanationRecord",  isNew: true  },
  { rel: ":CORPORATE_CUSTOMER_OF",          from: "CorporateCustomer",         to: "SolicitationRecord",               isNew: true  },
  { rel: ":EXEMPT_AS_HEDGE",               from: "SolicitationRecord",        to: "SolicitationRecord",               isNew: true  },
  { rel: ":CUSTOMER_OF",                   from: "CustomerAccountHolder",     to: "SolicitationRecord",               isNew: false },
];

// ── ClassCard ────────────────────────────────────────────────────────────────

function ClassCard({ cls, isB1 }: {
  cls: typeof M1_CLASSES[number] | typeof B1_CLASSES[number];
  isB1: boolean;
}) {
  const [open, setOpen] = useState(false);
  const b1cls = cls as typeof B1_CLASSES[number];

  return (
    <div className={cn(
      "border rounded-lg overflow-hidden shadow-sm",
      isB1 ? "border-violet-200" : "border-slate-200"
    )}>
      <button
        className={cn("w-full text-left px-4 py-3 flex items-center gap-3 hover:opacity-90 transition-opacity", isB1 ? "bg-violet-50" : "bg-white")}
        onClick={() => setOpen(!open)}
      >
        <Box className={cn("w-4 h-4 flex-shrink-0", isB1 ? "text-violet-500" : "text-blue-500")} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn("text-[12.5px] font-bold", isB1 ? "text-violet-800" : "text-slate-800")}>{cls.id}</span>
            <span className="text-[10px] text-slate-500">（{cls.label}）</span>
            <span className={cn("text-[9.5px] font-semibold px-1.5 py-0.5 rounded border", cls.usageColor)}>
              {cls.usageType}
            </span>
            {isB1 && (b1cls as any).checklist && (
              <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-200 font-semibold px-1.5 py-0.5 rounded">
                {(b1cls as any).checklist}
              </span>
            )}
          </div>
          <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">{cls.fiboUri}</div>
        </div>
        <div className="flex-shrink-0 flex items-center gap-2">
          <span className="text-[10px] text-slate-400">{cls.properties.length} props</span>
          {open ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
        </div>
      </button>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 space-y-3">
          {/* FIBOモジュール */}
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1">FIBOモジュール</div>
              <div className="text-[11px] font-mono text-slate-600 bg-slate-50 px-2 py-1 rounded border border-slate-200 inline-block">{cls.module}</div>
            </div>
            {(cls as any).parent && (
              <div className="flex-1">
                <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1">親クラス（subClassOf）</div>
                <div className="text-[11px] font-mono text-violet-600 bg-violet-50 px-2 py-1 rounded border border-violet-200 inline-block">{(cls as any).parent}</div>
              </div>
            )}
          </div>

          {/* 定義 */}
          <div>
            <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1">定義</div>
            <p className="text-[12px] text-slate-700">{cls.definition}</p>
          </div>

          {/* B1/M1での使われ方 */}
          <div className={cn("rounded px-3 py-2 border", isB1 ? "bg-violet-50 border-violet-200" : "bg-blue-50 border-blue-200")}>
            <div className={cn("text-[9.5px] font-semibold uppercase tracking-wider mb-1", isB1 ? "text-violet-600" : "text-blue-600")}>
              {isB1 ? "B1 SWRLでの使われ方" : "M1 SWRLでの使われ方"}
            </div>
            <p className="text-[12px]">{isB1 ? (b1cls as any).b1Usage : (cls as any).m1Usage}</p>
          </div>

          {/* プロパティ */}
          {cls.properties.length > 0 && (
            <div>
              <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">データプロパティ</div>
              <div className="border border-slate-200 rounded overflow-hidden">
                {cls.properties.map((p, i) => (
                  <div key={i} className="grid grid-cols-[180px_80px_1fr] border-b border-slate-100 last:border-b-0 min-h-[36px] items-center">
                    <div className="px-3 py-1.5 border-r border-slate-100 bg-slate-50">
                      <span className="text-[10px] font-mono text-violet-600">{p.name}</span>
                    </div>
                    <div className="px-2 py-1.5 border-r border-slate-100 bg-slate-50">
                      <span className="text-[9px] font-semibold text-slate-500">{p.type}</span>
                    </div>
                    <div className="px-3 py-1.5">
                      <span className="text-[11px] text-slate-600">{p.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 子クラス */}
          {cls.children.length > 0 && (
            <div>
              <div className="text-[9.5px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">子クラス</div>
              <div className="flex flex-wrap gap-1.5">
                {cls.children.map((c) => (
                  <span key={c} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded font-mono border border-slate-200">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── メインコンポーネント ───────────────────────────────────────────────────────

export default function B1Ontology() {
  const [activeTab, setActiveTab] = useState<"m1" | "b1" | "neo4j" | "instances">("b1");
  const [stats, setStats] = useState<B1Stats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await fetch("/api/b1/stats");
      if (res.ok) {
        const json = await res.json() as B1Stats;
        setStats(json);
      }
    } catch (_) {
      // silently ignore
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => { void fetchStats(); }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* ヘッダー */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Layers className="w-5 h-5 text-violet-600" />
          <h1 className="text-lg font-bold text-slate-800">オントロジービュー（B1）</h1>
          <span className="text-[10px] bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full border border-violet-200">v2.0</span>
        </div>
        <p className="text-xs text-slate-500">
          FIBO / FSA 拡張オントロジー — M1共通クラス（v1.0継承）+ B1専用クラス（v2.0新規） | OWL 2 DL + SWRL + SHACL
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "M1共通クラス",  value: M1_CLASSES.length,  sub: "FIBO/FSA継承クラス",     color: "text-blue-600",   bg: "bg-blue-50 border-blue-100"   },
          { label: "B1専用クラス",  value: B1_CLASSES.length,  sub: "v2.0新規定義クラス",      color: "text-violet-600", bg: "bg-violet-50 border-violet-100"},
          { label: "Neo4jノード",   value: NEO4J_NODES.length, sub: "v2.0追加ノード",          color: "text-emerald-600",bg: "bg-emerald-50 border-emerald-100"},
          { label: "Neo4j関係",    value: NEO4J_RELS.length,  sub: "v2.0追加リレーションシップ", color: "text-amber-600",  bg: "bg-amber-50 border-amber-100" },
        ].map((k) => (
          <div key={k.label} className={cn("border rounded-lg px-4 py-3 shadow-sm", k.bg)}>
            <div className={cn("text-2xl font-bold", k.color)}>{k.value}</div>
            <div className="text-[11px] font-medium text-slate-700 mt-0.5">{k.label}</div>
            <div className="text-[10px] text-slate-500">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* 凡例 */}
      <div className="bg-white border border-slate-200 rounded-lg px-4 py-2.5 flex items-center gap-6 shadow-sm">
        <span className="text-[10px] font-semibold text-slate-500">凡例：</span>
        {[
          { label: "★ コア（FIBO直接使用）",       cls: "text-emerald-700 bg-emerald-50 border-emerald-200" },
          { label: "☆ FSA拡張（v1.0 / M1共通）",  cls: "text-blue-700 bg-blue-50 border-blue-200" },
          { label: "○ B1新規（v2.0 / fsa拡張）",  cls: "text-violet-700 bg-violet-50 border-violet-200" },
        ].map((l) => (
          <span key={l.label} className={cn("text-[10px] font-semibold px-2 py-0.5 rounded border", l.cls)}>
            {l.label}
          </span>
        ))}
      </div>

      {/* タブ */}
      <div className="flex gap-1 border-b border-slate-200">
        {([
          { id: "b1",        label: "B1専用クラス（v2.0 NEW）",   badge: String(B1_CLASSES.length) },
          { id: "m1",        label: "M1共通クラス（v1.0継承）",   badge: String(M1_CLASSES.length) },
          { id: "neo4j",     label: "Neo4j実装マッピング",        badge: String(NEO4J_NODES.length) },
          { id: "instances", label: "実インスタンス（Neo4j）",     badge: stats ? String(stats.total) : "…" },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
              activeTab === t.id
                ? "border-violet-600 text-violet-700"
                : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            {t.id === "instances" && <Database className="w-3.5 h-3.5" />}
            {t.label}
            <span className={cn(
              "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
              activeTab === t.id
                ? t.id === "instances" ? "bg-emerald-100 text-emerald-700" : "bg-violet-100 text-violet-700"
                : "bg-slate-100 text-slate-500"
            )}>
              {t.badge}
            </span>
          </button>
        ))}
      </div>

      {/* B1専用クラス */}
      {activeTab === "b1" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Shield className="w-4 h-4 text-violet-600" />
            <span className="text-sm font-semibold text-violet-800">B1専用クラス — v2.0新規定義（fsa: namespace拡張）</span>
          </div>
          {B1_CLASSES.map((cls) => (
            <ClassCard key={cls.id} cls={cls} isB1={true} />
          ))}
        </div>
      )}

      {/* M1共通クラス */}
      {activeTab === "m1" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Star className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-800">M1共通クラス — v1.0継承（FIBO/FSA拡張）</span>
          </div>
          {M1_CLASSES.map((cls) => (
            <ClassCard key={cls.id} cls={cls} isB1={false} />
          ))}
        </div>
      )}

      {/* Neo4j実装マッピング */}
      {activeTab === "neo4j" && (
        <div className="space-y-5">
          {/* ノード定義 */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="bg-emerald-700 text-white px-4 py-2.5 flex items-center gap-2">
              <Database className="w-4 h-4 opacity-80" />
              <span className="text-[12.5px] font-semibold">Neo4jノード定義（v2.0追加）</span>
            </div>
            <div className="grid grid-cols-[1fr_2fr_1fr_60px] bg-slate-100 border-b border-slate-200 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
              <div className="px-4 py-2 border-r border-slate-200">ノードラベル</div>
              <div className="px-4 py-2 border-r border-slate-200">主要プロパティ</div>
              <div className="px-4 py-2 border-r border-slate-200">対応OWLクラス</div>
              <div className="px-4 py-2 text-center">区分</div>
            </div>
            {NEO4J_NODES.map((n, i) => (
              <div key={i} className="grid grid-cols-[1fr_2fr_1fr_60px] border-b border-slate-100 last:border-b-0 min-h-[44px] items-start hover:bg-slate-50">
                <div className="px-4 py-3 border-r border-slate-100">
                  <span className="text-[11px] font-mono font-bold text-emerald-700">{n.label}</span>
                </div>
                <div className="px-4 py-3 border-r border-slate-100">
                  <span className="text-[10.5px] text-slate-600 leading-relaxed">{n.props}</span>
                </div>
                <div className="px-4 py-3 border-r border-slate-100">
                  <span className="text-[10px] font-mono text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded">{n.owl}</span>
                </div>
                <div className="px-3 py-3 text-center">
                  <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded-full border",
                    n.isNew ? "bg-rose-50 text-rose-600 border-rose-200" : "bg-slate-50 text-slate-500 border-slate-200"
                  )}>
                    {n.isNew ? "NEW" : "継承"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* リレーションシップ定義 */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="bg-amber-700 text-white px-4 py-2.5 flex items-center gap-2">
              <GitBranch className="w-4 h-4 opacity-80" />
              <span className="text-[12.5px] font-semibold">Neo4jリレーションシップ定義（v2.0追加）</span>
            </div>
            <div className="grid grid-cols-[1fr_1fr_1fr_60px] bg-slate-100 border-b border-slate-200 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
              <div className="px-4 py-2 border-r border-slate-200">リレーションシップ</div>
              <div className="px-4 py-2 border-r border-slate-200">From</div>
              <div className="px-4 py-2 border-r border-slate-200">To</div>
              <div className="px-4 py-2 text-center">区分</div>
            </div>
            {NEO4J_RELS.map((r, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_1fr_60px] border-b border-slate-100 last:border-b-0 min-h-[44px] items-center hover:bg-slate-50">
                <div className="px-4 py-3 border-r border-slate-100">
                  <span className="text-[11px] font-mono font-bold text-amber-700">{r.rel}</span>
                </div>
                <div className="px-4 py-3 border-r border-slate-100">
                  <span className="text-[11px] font-mono text-emerald-700">{r.from}</span>
                </div>
                <div className="px-4 py-3 border-r border-slate-100">
                  <span className="text-[11px] font-mono text-emerald-700">{r.to}</span>
                </div>
                <div className="px-3 py-3 text-center">
                  <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded-full border",
                    r.isNew ? "bg-rose-50 text-rose-600 border-rose-200" : "bg-slate-50 text-slate-500 border-slate-200"
                  )}>
                    {r.isNew ? "NEW" : "継承"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* SHACL制約サマリー */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="bg-slate-700 text-white px-4 py-2.5 flex items-center gap-2">
              <Info className="w-4 h-4 opacity-80" />
              <span className="text-[12.5px] font-semibold">SHACLバリデーション制約（v2.0追加）</span>
            </div>
            <div className="divide-y divide-slate-100">
              {[
                {
                  shape: "fsa:SolicitationRecordShape",
                  target: "fsa:SolicitationRecord",
                  constraints: ["sh:path fsa:disclosureDocDelivered → minCount 1（契約締結前交付書面 — 項番5-1）",
                                "sh:path fsa:hasSolicitationConsent → minCount 1（勧誘受託意思確認 — 項番6-1）"],
                  isNew: false,
                },
                {
                  shape: "fsa:CurrencyOptionSolicitationShape",
                  target: "fsa:CurrencyOptionSolicitationRecord",
                  constraints: ["sh:path fsa:hasSolicitationConsent → minCount 1",
                                "sh:path fsa:disclosureDocDelivered → minCount 1",
                                "sh:path fsa:hasExplanationRecord → class CurrencyOptionExplanationRecord → minCount 1",
                                "sh:sparql: バリア付き商品でbarrierConditionExplained=trueでない場合エラー（別紙A A-3-5）"],
                  isNew: true,
                },
              ].map((s, i) => (
                <div key={i} className="px-5 py-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] font-mono font-bold text-slate-700">{s.shape}</span>
                    <span className="text-[9px] text-slate-500">→ targetClass: {s.target}</span>
                    <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded-full border ml-auto",
                      s.isNew ? "bg-rose-50 text-rose-600 border-rose-200" : "bg-slate-50 text-slate-500 border-slate-200"
                    )}>
                      {s.isNew ? "NEW" : "v1.0修正"}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {s.constraints.map((c, j) => (
                      <div key={j} className="text-[11px] text-slate-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-100 font-mono">
                        {c}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 実インスタンス（Neo4j） */}
      {activeTab === "instances" && (
        <div className="space-y-4">
          {/* データソースバナー */}
          <div className={cn(
            "flex items-center justify-between px-4 py-2.5 rounded-lg border",
            stats?.source === "neo4j"
              ? "bg-emerald-50 border-emerald-200"
              : "bg-amber-50 border-amber-200"
          )}>
            <div className="flex items-center gap-2">
              <Database className={cn("w-4 h-4", stats?.source === "neo4j" ? "text-emerald-600" : "text-amber-600")} />
              <span className={cn("text-[12px] font-semibold", stats?.source === "neo4j" ? "text-emerald-700" : "text-amber-700")}>
                {stats?.source === "neo4j" ? "Neo4j GraphDB — 実データ取得中" : "In-Memory — Neo4j未接続（フォールバック）"}
              </span>
              {stats && (
                <span className="text-[10px] text-slate-500">
                  法人顧客: {stats.total}件 | 違反あり: {stats.withViolations}件 | 特定投資家: {stats.professional}件
                </span>
              )}
            </div>
            <button
              onClick={() => void fetchStats()}
              className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-700 transition-colors"
            >
              <RefreshCw className={cn("w-3 h-3", statsLoading && "animate-spin")} />
              更新
            </button>
          </div>

          {/* FIBOクラス別インスタンス数 */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="bg-violet-700 text-white px-4 py-2.5 flex items-center gap-2">
              <Layers className="w-4 h-4 opacity-80" />
              <span className="text-[12.5px] font-semibold">FIBOクラス別インスタンス数（実データ）</span>
            </div>
            {statsLoading ? (
              <div className="flex items-center justify-center py-8 text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                <span className="text-sm">Neo4j取得中…</span>
              </div>
            ) : stats ? (
              <div className="divide-y divide-slate-100">
                {[
                  {
                    cls: "fsa:CorporateCustomer",
                    label: "法人顧客マスタ",
                    count: stats.fiboInstances.CorporateCustomer,
                    color: "text-violet-700 bg-violet-50 border-violet-200",
                    module: "B1 実データノード",
                  },
                  {
                    cls: "fsa:CorporateAccountHolder",
                    label: "法人顧客（共通クラス）",
                    count: stats.fiboInstances.CorporateAccountHolder,
                    color: "text-violet-700 bg-violet-50 border-violet-200",
                    module: "FSA拡張 v2.0",
                  },
                  {
                    cls: "fsa:ProfessionalInvestorAccountHolder",
                    label: "特定投資家（金商法45条）",
                    count: stats.fiboInstances.ProfessionalInvestorAccountHolder,
                    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
                    module: "FSA拡張 v2.0",
                  },
                  {
                    cls: "fsa:LowDerivativeExpAccountHolder",
                    label: "デリバ低経験顧客",
                    count: stats.fiboInstances.LowDerivativeExpAccountHolder,
                    color: "text-amber-700 bg-amber-50 border-amber-200",
                    module: "FSA拡張 v2.0",
                  },
                  {
                    cls: "fibo-fbc-pas-caa:CustomerAccountHolder",
                    label: "顧客口座保有者（M1共通）",
                    count: stats.fiboInstances.CorporateCustomer,
                    color: "text-blue-700 bg-blue-50 border-blue-200",
                    module: "FIBO FBC（継承）",
                  },
                ].map((row) => (
                  <div key={row.cls} className="grid grid-cols-[1fr_200px_80px] min-h-[44px] items-center">
                    <div className="px-4 py-2.5 border-r border-slate-100">
                      <div className="text-[11px] font-mono font-bold text-slate-700">{row.cls}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{row.label}</div>
                    </div>
                    <div className="px-4 py-2.5 border-r border-slate-100">
                      <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded-full border", row.color)}>
                        {row.module}
                      </span>
                    </div>
                    <div className="px-4 py-2.5 text-center">
                      <span className="text-lg font-bold text-violet-700">{row.count}</span>
                      <span className="text-[9px] text-slate-400 ml-1">件</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-4 py-6 text-center text-sm text-slate-400">データなし</div>
            )}
          </div>

          {/* ランク・ステータス分布 */}
          {stats && (
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
                <div className="bg-slate-700 text-white px-4 py-2 flex items-center gap-2">
                  <Star className="w-3.5 h-3.5 opacity-80" />
                  <span className="text-[12px] font-semibold">ランク分布</span>
                </div>
                <div className="p-4 grid grid-cols-3 gap-3">
                  {(["A", "B", "C"] as const).map((rank) => (
                    <div key={rank} className={cn("rounded-lg border-2 px-3 py-3 text-center",
                      rank === "A" ? "bg-emerald-50 border-emerald-200" : rank === "B" ? "bg-blue-50 border-blue-200" : "bg-amber-50 border-amber-200"
                    )}>
                      <div className={cn("text-2xl font-bold", rank === "A" ? "text-emerald-700" : rank === "B" ? "text-blue-700" : "text-amber-700")}>
                        {stats.byRank[rank]}
                      </div>
                      <div className={cn("text-[10px] font-semibold mt-0.5", rank === "A" ? "text-emerald-600" : rank === "B" ? "text-blue-600" : "text-amber-600")}>
                        ランク{rank}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
                <div className="bg-slate-700 text-white px-4 py-2 flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 opacity-80" />
                  <span className="text-[12px] font-semibold">コンプライアンスステータス</span>
                </div>
                <div className="p-4 grid grid-cols-3 gap-3">
                  {[
                    { label: "適合",   val: stats.okCount,      cls: "bg-emerald-50 border-emerald-200 text-emerald-700" },
                    { label: "要確認", val: stats.warningCount,  cls: "bg-amber-50 border-amber-200 text-amber-700" },
                    { label: "違反あり", val: stats.alertCount,  cls: "bg-red-50 border-red-200 text-red-700" },
                  ].map((s) => (
                    <div key={s.label} className={cn("rounded-lg border-2 px-3 py-3 text-center", s.cls)}>
                      <div className="text-2xl font-bold">{s.val}</div>
                      <div className="text-[10px] font-semibold mt-0.5">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 顧客リスト（Neo4jから取得） */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
            <div className="bg-emerald-700 text-white px-4 py-2.5 flex items-center gap-2 justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 opacity-80" />
                <span className="text-[12.5px] font-semibold">CorporateCustomer インスタンス一覧</span>
              </div>
              <Link href="/b1/customers">
                <span className="flex items-center gap-1 text-[10px] text-white/80 hover:text-white cursor-pointer">
                  法人顧客マスタへ <ExternalLink className="w-3 h-3" />
                </span>
              </Link>
            </div>
            <InstanceList />
          </div>
        </div>
      )}

      <p className="text-[10px] text-slate-400 text-right">
        根拠: 金商法 適合性原則 SWRL知識モデル デリバティブ取引対応版 v2.0 — Section 2・9・10
      </p>
    </div>
  );
}

// ── インスタンス一覧（API fetch） ─────────────────────────────────────────────

type CorpCustomerRow = {
  corporateId: string;
  companyName: string;
  industry: string;
  rank: string;
  derivativeExp: string;
  isProfessional: boolean;
  isHedgePurpose: boolean;
  violations: number;
  status: "ok" | "warning" | "alert";
  fiboClass: string;
  intermediateClasses: string[];
};

function InstanceList() {
  const [rows, setRows] = useState<CorpCustomerRow[]>([]);
  const [source, setSource] = useState<string>("…");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/b1/customers")
      .then((r) => r.json() as Promise<{ data: CorpCustomerRow[]; source: string }>)
      .then((j) => { setRows(j.data); setSource(j.source); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const STATUS_CFG = {
    ok:      { icon: CheckCircle2,  cls: "text-emerald-600" },
    warning: { icon: AlertTriangle, cls: "text-amber-600" },
    alert:   { icon: AlertTriangle, cls: "text-red-600" },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
        <span className="text-sm">Neo4j取得中…</span>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-[100px_1fr_60px_120px_80px_70px_70px_36px] bg-slate-100 border-b border-slate-200 text-[9.5px] font-semibold text-slate-500 uppercase tracking-wide">
        <div className="px-3 py-2 border-r border-slate-200">ID</div>
        <div className="px-3 py-2 border-r border-slate-200">法人名 / FIBOクラス</div>
        <div className="px-3 py-2 border-r border-slate-200 text-center">ランク</div>
        <div className="px-3 py-2 border-r border-slate-200">中間クラス</div>
        <div className="px-3 py-2 border-r border-slate-200 text-center">デリバ経験</div>
        <div className="px-3 py-2 border-r border-slate-200 text-center">違反</div>
        <div className="px-3 py-2 border-r border-slate-200 text-center">ステータス</div>
        <div className="px-3 py-2" />
      </div>
      {rows.map((c) => {
        const sc = STATUS_CFG[c.status];
        const StatusIcon = sc.icon;
        return (
          <Link key={c.corporateId} href={`/b1/customers/${c.corporateId}`}>
            <div className="grid grid-cols-[100px_1fr_60px_120px_80px_70px_70px_36px] border-b border-slate-100 last:border-b-0 hover:bg-emerald-50/40 transition-colors cursor-pointer items-center min-h-[44px]">
              <div className="px-3 py-2 border-r border-slate-100">
                <span className="text-[9.5px] font-mono text-slate-500">{c.corporateId}</span>
              </div>
              <div className="px-3 py-2 border-r border-slate-100">
                <div className="text-[11.5px] font-semibold text-slate-800">{c.companyName}</div>
                <div className="text-[9px] font-mono text-violet-600 mt-0.5">{c.fiboClass}</div>
              </div>
              <div className="px-3 py-2 border-r border-slate-100 flex justify-center">
                <span className={cn("w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold",
                  c.rank === "A" ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                  : c.rank === "B" ? "bg-blue-100 text-blue-700 border-blue-200"
                  : "bg-amber-100 text-amber-700 border-amber-200"
                )}>{c.rank}</span>
              </div>
              <div className="px-3 py-2 border-r border-slate-100 flex flex-wrap gap-1">
                {c.intermediateClasses.map((ic) => (
                  <span key={ic} className="text-[8.5px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full font-mono border border-slate-200">
                    {ic.replace("AccountHolder", "")}
                  </span>
                ))}
              </div>
              <div className="px-3 py-2 border-r border-slate-100 text-center">
                <span className={cn("text-[9px] font-semibold px-1.5 py-0.5 rounded-full",
                  c.derivativeExp === "ExpNone" ? "bg-red-50 text-red-600"
                  : c.derivativeExp === "ExpLow" ? "bg-amber-50 text-amber-600"
                  : c.derivativeExp === "ExpMedium" ? "bg-blue-50 text-blue-600"
                  : "bg-emerald-50 text-emerald-600"
                )}>
                  {c.derivativeExp.replace("Exp", "")}
                </span>
              </div>
              <div className="px-3 py-2 border-r border-slate-100 text-center">
                <span className={cn("text-sm font-bold", c.violations > 0 ? "text-red-600" : "text-emerald-600")}>
                  {c.violations}
                </span>
              </div>
              <div className="px-3 py-2 border-r border-slate-100 flex justify-center">
                <StatusIcon className={cn("w-4 h-4", sc.cls)} />
              </div>
              <div className="px-2 py-2 flex justify-center">
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </div>
            </div>
          </Link>
        );
      })}
      <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
        <span>{rows.length}件 — データソース: {source === "neo4j" ? "Neo4j GraphDB（実データ）" : "In-Memory"}</span>
        <span className="font-mono">fsa:CorporateCustomer subClassOf fibo-fbc-pas-caa:CustomerAccountHolder</span>
      </div>
    </>
  );
}
