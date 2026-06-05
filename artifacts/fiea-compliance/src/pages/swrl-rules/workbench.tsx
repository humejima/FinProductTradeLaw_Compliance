import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  FileText, Cpu, Code2, CheckCircle2, Circle, ChevronDown, ChevronRight,
  Wand2, Pencil, Tag, GitBranch, FlaskConical, BookOpen, ArrowRight,
  CircleDot, Layers, History, PlayCircle, BookMarked, Zap, ShieldAlert,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

interface ArticleOption {
  id: string;
  number: string;
  title: string;
  text: string;
  highlights: { text: string; color: string }[];
  ner: { actor: string; input: string; action: string; modality: string; condition: string };
}

interface GeneratedRule {
  id: string;
  type: "I" | "V";
  title: string;
  severity?: string;
  when: string[];
  then: string[];
  fiboClasses: { label: string; value: string }[];
  swrlBody: string;
  confidence: number;
  source: string;
  validation: {
    swrlSyntax: boolean;
    owlDlSafe: boolean;
    classResolution: boolean;
    fiboAlignment: { passed: number; total: number };
    xai: boolean;
    sandboxResult: string;
    nextStep: string;
  };
  status: "draft" | "review" | "active";
}

// ── Articles ───────────────────────────────────────────────────────────────

const ARTICLES: ArticleOption[] = [
  {
    id: "art-40-1",
    number: "金商法 第40条第1号",
    title: "適合性原則（知識・経験・財産状況）",
    text: "金融商品取引業者等は、顧客の知識、経験、財産の状況及び金融商品取引契約を締結する目的に照らして不適当と認められる勧誘を行って、投資者の保護に欠けることのないよう、その業務を行わなければならない。",
    highlights: [
      { text: "顧客の知識、経験、財産の状況", color: "bg-yellow-200" },
      { text: "不適当と認められる勧誘", color: "bg-red-200" },
      { text: "投資者の保護", color: "bg-blue-200" },
    ],
    ner: { actor: "金融商品取引業者", input: "顧客属性（知識/経験/財産/目的）", action: "勧誘", modality: "義務", condition: "不適当な勧誘の禁止" },
  },
  {
    id: "art-40-2",
    number: "金商法 第40条第2号",
    title: "適合性原則（断定的判断の禁止）",
    text: "金融商品取引業者等は、顧客に対し、不確実な事項について断定的判断を提供し、又は確実であると誤解させるおそれのあることを告げる行為を行ってはならない。",
    highlights: [
      { text: "断定的判断を提供", color: "bg-red-200" },
      { text: "確実であると誤解させるおそれ", color: "bg-orange-200" },
    ],
    ner: { actor: "金融商品取引業者", input: "勧誘記録・告知内容", action: "情報提供", modality: "禁止", condition: "断定的判断・誤解誘発" },
  },
  {
    id: "art-37-3",
    number: "金商法 第37条の3",
    title: "書面交付義務",
    text: "金融商品取引業者等は、金融商品取引契約を締結しようとするときは、内閣府令で定めるところにより、あらかじめ、顧客に対し、書面を交付しなければならない。",
    highlights: [
      { text: "書面を交付しなければならない", color: "bg-yellow-200" },
      { text: "あらかじめ", color: "bg-blue-200" },
    ],
    ner: { actor: "金融商品取引業者", input: "契約締結情報", action: "書面交付", modality: "義務", condition: "事前交付（締結前）" },
  },
  {
    id: "cab-117",
    number: "内閣府令 第117条",
    title: "高齢顧客への配慮義務（70歳以上）",
    text: "金融商品取引業者等は、高齢顧客に対して金融商品取引契約の締結の勧誘を行う場合には、当該高齢顧客の知識、経験、財産の状況及び金融商品取引契約を締結する目的に照らして、当該顧客に適合した方法により行わなければならない。",
    highlights: [
      { text: "高齢顧客", color: "bg-purple-200" },
      { text: "適合した方法", color: "bg-yellow-200" },
    ],
    ner: { actor: "金融商品取引業者", input: "顧客年齢・属性", action: "勧誘", modality: "義務", condition: "70歳以上・高齢者配慮" },
  },
];

// ── Rule definitions ───────────────────────────────────────────────────────

const RULES_BY_ARTICLE: Record<string, GeneratedRule[]> = {
  "art-40-1": [
    {
      id: "I-M1-01", type: "I", title: "知識不足推論", severity: "",
      when: [
        "fsa:Customer(?c)",
        "fsa:hasKnowledgeLevel(?c, fsa:Low)",
      ],
      then: ["fsa:hasFlag(?c, fsa:InsufficientKnowledge)"],
      fiboClasses: [
        { label: "Customer", value: "fsa:Customer" },
        { label: "KnowledgeLevel", value: "fsa:KnowledgeLevel" },
        { label: "Flag", value: "fsa:InsufficientKnowledge" },
      ],
      swrlBody: `# I-01: 知識不足推論
# source: 金商法 第40条第1号 / Req-M1-01
# 顧客の知識レベルが Low の場合に InsufficientKnowledge フラグを付与する

fsa:Customer(?c)
  ∧ fsa:hasKnowledgeLevel(?c, fsa:Low)
→ fsa:hasFlag(?c, fsa:InsufficientKnowledge)`,
      confidence: 0.97, source: "Req-M1-01", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 3, total: 3 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "I-M1-02", type: "I", title: "経験不足推論", severity: "",
      when: [
        "fsa:Customer(?c)",
        "fsa:hasExperience(?c, ?e)",
        "swrlb:lessThan(?e, 2)",
      ],
      then: ["fsa:hasFlag(?c, fsa:InsufficientExperience)"],
      fiboClasses: [
        { label: "Customer", value: "fsa:Customer" },
        { label: "Experience", value: "fsa:Experience (年数)" },
        { label: "Flag", value: "fsa:InsufficientExperience" },
      ],
      swrlBody: `# I-02: 経験不足推論
# source: 金商法 第40条第1号 / Req-M1-01
# 投資経験年数が 2 年未満の場合に InsufficientExperience フラグを付与する

fsa:Customer(?c)
  ∧ fsa:hasExperience(?c, ?e)
  ∧ swrlb:lessThan(?e, 2)
→ fsa:hasFlag(?c, fsa:InsufficientExperience)`,
      confidence: 0.95, source: "Req-M1-01", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 3, total: 3 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "I-M1-03", type: "I", title: "資産不足フラグ", severity: "",
      when: [
        "fsa:Customer(?c)",
        "fsa:FinancialInstrument(?p)",
        "fsa:hasAnnualIncome(?c, ?income)",
        "fsa:hasMinimumInvestment(?p, ?minInv)",
        "swrlb:lessThan(?income, ?minInv)",
      ],
      then: ["fsa:hasFlag(?c, fsa:AssetInsufficient)"],
      fiboClasses: [
        { label: "Customer", value: "fsa:Customer" },
        { label: "FinancialInstrument", value: "fibo-fbc:Security" },
        { label: "Flag", value: "fsa:AssetInsufficient" },
      ],
      swrlBody: `# I-03: 資産不足フラグ
# source: 金商法 第40条第1号 / Req-M1-01
# 年収が商品最低投資額を下回る場合に AssetInsufficient フラグを付与する

fsa:Customer(?c)
  ∧ fsa:FinancialInstrument(?p)
  ∧ fsa:hasAnnualIncome(?c, ?income)
  ∧ fsa:hasMinimumInvestment(?p, ?minInv)
  ∧ swrlb:lessThan(?income, ?minInv)
→ fsa:hasFlag(?c, fsa:AssetInsufficient)`,
      confidence: 0.93, source: "Req-M1-01", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 3, total: 3 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "I-M1-05", type: "I", title: "投機リスク過大推論", severity: "",
      when: [
        "fsa:Customer(?c)",
        "fsa:FinancialInstrument(?p)",
        "fsa:hasRiskTolerance(?c, fsa:Conservative)",
        "fsa:hasRiskGrade(?p, ?rg)",
        "swrlb:greaterThan(?rg, 3)",
      ],
      then: ["fsa:hasFlag(?c, fsa:SpeculativeRiskExceeded)"],
      fiboClasses: [
        { label: "Customer", value: "fsa:Customer" },
        { label: "RiskTolerance", value: "fsa:Conservative" },
        { label: "RiskGrade", value: "fsa:RiskGrade" },
        { label: "Flag", value: "fsa:SpeculativeRiskExceeded" },
      ],
      swrlBody: `# I-05: 投機リスク過大推論
# source: 金商法 第40条第1号 / Req-M1-01
# 保全重視顧客がリスクグレード4以上の商品に勧誘されている場合にフラグを付与する

fsa:Customer(?c)
  ∧ fsa:FinancialInstrument(?p)
  ∧ fsa:hasRiskTolerance(?c, fsa:Conservative)
  ∧ fsa:hasRiskGrade(?p, ?rg)
  ∧ swrlb:greaterThan(?rg, 3)
→ fsa:hasFlag(?c, fsa:SpeculativeRiskExceeded)`,
      confidence: 0.91, source: "Req-M1-01", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 4, total: 4 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "I-M1-06", type: "I", title: "目的不適合推論", severity: "",
      when: [
        "fsa:Customer(?c)",
        "fsa:FinancialInstrument(?p)",
        "fsa:hasInvestmentPurpose(?c, fsa:StableReturn)",
        "fsa:hasComplexityLevel(?p, fsa:High)",
      ],
      then: ["fsa:hasFlag(?c, fsa:PurposeMismatch)"],
      fiboClasses: [
        { label: "Customer", value: "fsa:Customer" },
        { label: "InvestmentPurpose", value: "fsa:StableReturn" },
        { label: "ComplexityLevel", value: "fsa:High" },
        { label: "Flag", value: "fsa:PurposeMismatch" },
      ],
      swrlBody: `# I-06: 目的不適合推論
# source: 金商法 第40条第1号 / Req-M1-01
# 安定収益目的の顧客に複雑性 High の商品が推奨されている場合にフラグを付与する

fsa:Customer(?c)
  ∧ fsa:FinancialInstrument(?p)
  ∧ fsa:hasInvestmentPurpose(?c, fsa:StableReturn)
  ∧ fsa:hasComplexityLevel(?p, fsa:High)
→ fsa:hasFlag(?c, fsa:PurposeMismatch)`,
      confidence: 0.89, source: "Req-M1-01", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 4, total: 4 }, xai: true, sandboxResult: "4/5 PASS (TC-031 失敗)", nextStep: "TC-031 の FIBO 参照パスを修正後、再検証が必要" },
    },
    {
      id: "V-M1-01", type: "V", title: "適合性欠如（基本）", severity: "high",
      when: [
        "fsa:Customer(?c)",
        "fsa:FinancialInstrument(?p)",
        "fsa:hasSolicitation(?c, ?s)",
        "fsa:hasRiskTolerance(?c, ?rt)",
        "fsa:hasRiskGrade(?p, ?rg)",
        "swrlb:greaterThan(?rg, ?rt)",
      ],
      then: ["fsa:SuitabilityViolation(?c, ?p)", "fsa:hasSeverity(?c, fsa:High)"],
      fiboClasses: [
        { label: "Customer", value: "fsa:Customer" },
        { label: "FinancialInstrument", value: "fibo-fbc:Security" },
        { label: "Solicitation", value: "fsa:SolicitationRecord" },
        { label: "Violation", value: "fsa:SuitabilityViolation" },
      ],
      swrlBody: `# V-01: 適合性欠如（基本）
# source: 金商法 第40条第1号 / Req-M1-02
# severity: High
# リスク許容度を超えたリスクグレードの商品への勧誘を違反として検知する

fsa:Customer(?c)
  ∧ fsa:FinancialInstrument(?p)
  ∧ fsa:hasSolicitation(?c, ?s)
  ∧ fsa:hasRiskTolerance(?c, ?rt)
  ∧ fsa:hasRiskGrade(?p, ?rg)
  ∧ swrlb:greaterThan(?rg, ?rt)
→ fsa:SuitabilityViolation(?c, ?p)
  ∧ fsa:hasSeverity(?c, fsa:High)`,
      confidence: 0.96, source: "Req-M1-02", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 4, total: 4 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "V-M1-02", type: "V", title: "知識・経験不足違反", severity: "medium",
      when: [
        "fsa:Customer(?c)",
        "fsa:FinancialInstrument(?p)",
        "fsa:hasSolicitation(?c, ?s)",
        "fsa:hasFlag(?c, fsa:InsufficientKnowledge)",
        "fsa:hasComplexityLevel(?p, fsa:High)",
      ],
      then: ["fsa:KnowledgeExperienceViolation(?c, ?p)"],
      fiboClasses: [
        { label: "Flag", value: "fsa:InsufficientKnowledge" },
        { label: "ComplexityLevel", value: "fsa:High" },
        { label: "Violation", value: "fsa:KnowledgeExperienceViolation" },
      ],
      swrlBody: `# V-02: 知識・経験不足違反
# source: 金商法 第40条第1号 / Req-M1-02
# severity: Medium
# 知識不足フラグありの顧客への高複雑性商品勧誘を違反として検知する

fsa:Customer(?c)
  ∧ fsa:FinancialInstrument(?p)
  ∧ fsa:hasSolicitation(?c, ?s)
  ∧ fsa:hasFlag(?c, fsa:InsufficientKnowledge)
  ∧ fsa:hasComplexityLevel(?p, fsa:High)
→ fsa:KnowledgeExperienceViolation(?c, ?p)`,
      confidence: 0.92, source: "Req-M1-02", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 3, total: 3 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "V-M1-03", type: "V", title: "資産状況不適合違反", severity: "high",
      when: [
        "fsa:Customer(?c)",
        "fsa:FinancialInstrument(?p)",
        "fsa:hasSolicitation(?c, ?s)",
        "fsa:hasFlag(?c, fsa:AssetInsufficient)",
      ],
      then: ["fsa:AssetConditionViolation(?c, ?p)"],
      fiboClasses: [
        { label: "Flag", value: "fsa:AssetInsufficient" },
        { label: "Violation", value: "fsa:AssetConditionViolation" },
      ],
      swrlBody: `# V-03: 資産状況不適合違反
# source: 金商法 第40条第1号 / Req-M1-02
# severity: High
# 資産不足フラグありの顧客への勧誘を違反として検知する

fsa:Customer(?c)
  ∧ fsa:FinancialInstrument(?p)
  ∧ fsa:hasSolicitation(?c, ?s)
  ∧ fsa:hasFlag(?c, fsa:AssetInsufficient)
→ fsa:AssetConditionViolation(?c, ?p)`,
      confidence: 0.94, source: "Req-M1-02", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 2, total: 2 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "V-M1-04", type: "V", title: "投機商品販売禁止違反", severity: "critical",
      when: [
        "fsa:Customer(?c)",
        "fsa:FinancialInstrument(?p)",
        "fsa:hasSolicitation(?c, ?s)",
        "fsa:hasFlag(?c, fsa:SpeculativeRiskExceeded)",
      ],
      then: ["fsa:SpeculativeSalesViolation(?c, ?p)", "fsa:hasSeverity(?c, fsa:Critical)"],
      fiboClasses: [
        { label: "Flag", value: "fsa:SpeculativeRiskExceeded" },
        { label: "Violation", value: "fsa:SpeculativeSalesViolation" },
      ],
      swrlBody: `# V-04: 投機商品販売禁止違反
# source: 金商法 第40条第1号 / Req-M1-02
# severity: Critical
# 投機リスク超過フラグありの顧客への勧誘を重大違反として検知する

fsa:Customer(?c)
  ∧ fsa:FinancialInstrument(?p)
  ∧ fsa:hasSolicitation(?c, ?s)
  ∧ fsa:hasFlag(?c, fsa:SpeculativeRiskExceeded)
→ fsa:SpeculativeSalesViolation(?c, ?p)
  ∧ fsa:hasSeverity(?c, fsa:Critical)`,
      confidence: 0.98, source: "Req-M1-02", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 2, total: 2 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "V-M1-05", type: "V", title: "目的不適合禁止違反", severity: "medium",
      when: [
        "fsa:Customer(?c)",
        "fsa:FinancialInstrument(?p)",
        "fsa:hasSolicitation(?c, ?s)",
        "fsa:hasFlag(?c, fsa:PurposeMismatch)",
      ],
      then: ["fsa:PurposeMismatchViolation(?c, ?p)"],
      fiboClasses: [
        { label: "Flag", value: "fsa:PurposeMismatch" },
        { label: "Violation", value: "fsa:PurposeMismatchViolation" },
      ],
      swrlBody: `# V-05: 目的不適合禁止違反
# source: 金商法 第40条第1号 / Req-M1-02
# severity: Medium
# 目的不適合フラグありの顧客への勧誘を違反として検知する

fsa:Customer(?c)
  ∧ fsa:FinancialInstrument(?p)
  ∧ fsa:hasSolicitation(?c, ?s)
  ∧ fsa:hasFlag(?c, fsa:PurposeMismatch)
→ fsa:PurposeMismatchViolation(?c, ?p)`,
      confidence: 0.88, source: "Req-M1-02", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 2, total: 2 }, xai: false, sandboxResult: "4/5 PASS (TC-044 失敗)", nextStep: "TC-044: 目的 enum の FIBO マッピング修正が必要" },
    },
  ],
  "art-40-2": [
    {
      id: "V-M1-07", type: "V", title: "断定的判断提供禁止", severity: "critical",
      when: [
        "fsa:Customer(?c)",
        "fsa:SolicitationRecord(?s)",
        "fsa:hasCustomer(?s, ?c)",
        "fsa:containsAssertion(?s, ?a)",
        "fsa:assertionType(?a, fsa:Definitive)",
      ],
      then: ["fsa:DefinitiveJudgmentViolation(?c, ?s)", "fsa:hasSeverity(?c, fsa:Critical)"],
      fiboClasses: [
        { label: "SolicitationRecord", value: "fibo-fbc:Contract" },
        { label: "Assertion", value: "fibo-fnd:Statement" },
        { label: "AssertionType", value: "fsa:Definitive" },
        { label: "Violation", value: "fsa:DefinitiveJudgmentViolation" },
      ],
      swrlBody: `# V-07: 断定的判断提供禁止
# source: 金商法 第40条第2号 / Req-M1-03
# severity: Critical
# 勧誘記録に断定的 (Definitive) アサーションが含まれる場合を重大違反として検知する

fsa:Customer(?c)
  ∧ fsa:SolicitationRecord(?s)
  ∧ fsa:hasCustomer(?s, ?c)
  ∧ fsa:containsAssertion(?s, ?a)
  ∧ fsa:assertionType(?a, fsa:Definitive)
→ fsa:DefinitiveJudgmentViolation(?c, ?s)
  ∧ fsa:hasSeverity(?c, fsa:Critical)`,
      confidence: 0.94, source: "Req-M1-03", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 4, total: 4 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "V-M2-01", type: "V", title: "確実性誤解誘発禁止", severity: "high",
      when: [
        "fsa:Customer(?c)",
        "fsa:SolicitationRecord(?s)",
        "fsa:hasCustomer(?s, ?c)",
        "fsa:containsAssertion(?s, ?a)",
        "fsa:assertionCertainty(?a, ?cert)",
        "swrlb:lessThan(?cert, 1.0)",
        "fsa:assertionType(?a, fsa:Misleading)",
      ],
      then: ["fsa:MisleadingCertaintyViolation(?c, ?s)"],
      fiboClasses: [
        { label: "Assertion", value: "fibo-fnd:Statement" },
        { label: "AssertionType", value: "fsa:Misleading" },
        { label: "Violation", value: "fsa:MisleadingCertaintyViolation" },
      ],
      swrlBody: `# V-08: 確実性誤解誘発禁止
# source: 金商法 第40条第2号 / Req-M1-03
# severity: High
# 不確実なアサーション（certainty < 1.0）に Misleading タイプが付与されている場合を違反として検知する

fsa:Customer(?c)
  ∧ fsa:SolicitationRecord(?s)
  ∧ fsa:hasCustomer(?s, ?c)
  ∧ fsa:containsAssertion(?s, ?a)
  ∧ fsa:assertionCertainty(?a, ?cert)
  ∧ swrlb:lessThan(?cert, 1.0)
  ∧ fsa:assertionType(?a, fsa:Misleading)
→ fsa:MisleadingCertaintyViolation(?c, ?s)`,
      confidence: 0.87, source: "Req-M1-03", status: "review",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 2, total: 3 }, xai: false, sandboxResult: "3/5 PASS (TC-044, TC-045 失敗)", nextStep: "FIBO 参照を fibo-fnd:Statement に統一後、再検証が必要" },
    },
  ],
  "art-37-3": [
    {
      id: "V-M2-02", type: "V", title: "書面交付義務違反", severity: "high",
      when: [
        "fsa:Customer(?c)",
        "fsa:FinancialInstrument(?p)",
        "fsa:ContractProposal(?cp)",
        "fsa:hasProposer(?cp, ?c)",
        "fsa:hasProduct(?cp, ?p)",
        "swrlb:not(fsa:hasDocumentDelivered(?cp, true))",
      ],
      then: ["fsa:DocumentDeliveryViolation(?c, ?cp)"],
      fiboClasses: [
        { label: "ContractProposal", value: "fibo-fbc:ContractOffer" },
        { label: "Document", value: "fibo-fnd:Document" },
        { label: "Violation", value: "fsa:DocumentDeliveryViolation" },
      ],
      swrlBody: `# V-09: 書面交付義務違反
# source: 金商法 第37条の3 / Req-M1-04
# severity: High
# 契約提案に書面交付フラグが立っていない場合を違反として検知する

fsa:Customer(?c)
  ∧ fsa:FinancialInstrument(?p)
  ∧ fsa:ContractProposal(?cp)
  ∧ fsa:hasProposer(?cp, ?c)
  ∧ fsa:hasProduct(?cp, ?p)
  ∧ swrlb:not(fsa:hasDocumentDelivered(?cp, true))
→ fsa:DocumentDeliveryViolation(?c, ?cp)`,
      confidence: 0.96, source: "Req-M1-04", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 3, total: 3 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "V-M1-10", type: "V", title: "事前書面未交付禁止", severity: "critical",
      when: [
        "fsa:Customer(?c)",
        "fsa:ContractProposal(?cp)",
        "fsa:hasProposer(?cp, ?c)",
        "fsa:hasDeliveryTiming(?cp, fsa:AfterContract)",
      ],
      then: ["fsa:PriorDocumentViolation(?c, ?cp)", "fsa:hasSeverity(?c, fsa:Critical)"],
      fiboClasses: [
        { label: "DeliveryTiming", value: "fsa:AfterContract" },
        { label: "Violation", value: "fsa:PriorDocumentViolation" },
      ],
      swrlBody: `# V-10: 事前書面未交付禁止
# source: 金商法 第37条の3 / Req-M1-04
# severity: Critical
# 書面交付タイミングが AfterContract（事後）の場合を重大違反として検知する

fsa:Customer(?c)
  ∧ fsa:ContractProposal(?cp)
  ∧ fsa:hasProposer(?cp, ?c)
  ∧ fsa:hasDeliveryTiming(?cp, fsa:AfterContract)
→ fsa:PriorDocumentViolation(?c, ?cp)
  ∧ fsa:hasSeverity(?c, fsa:Critical)`,
      confidence: 0.99, source: "Req-M1-04", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 2, total: 2 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
  ],
  "cab-117": [
    {
      id: "I-M1-04", type: "I", title: "高齢者フラグ推論", severity: "",
      when: [
        "fsa:Customer(?c)",
        "fsa:hasAge(?c, ?age)",
        "swrlb:greaterThanOrEqual(?age, 70)",
      ],
      then: ["fsa:hasFlag(?c, fsa:ElderlyCustomer)"],
      fiboClasses: [
        { label: "Customer", value: "fsa:Customer" },
        { label: "Age", value: "fsa:CustomerAge" },
        { label: "Flag", value: "fsa:ElderlyCustomer" },
      ],
      swrlBody: `# I-04: 高齢者フラグ推論
# source: 内閣府令 第117条 / Req-M1-05
# 顧客年齢が 70 歳以上の場合に ElderlyCustomer フラグを付与する

fsa:Customer(?c)
  ∧ fsa:hasAge(?c, ?age)
  ∧ swrlb:greaterThanOrEqual(?age, 70)
→ fsa:hasFlag(?c, fsa:ElderlyCustomer)`,
      confidence: 0.99, source: "Req-M1-05", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 2, total: 2 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
    {
      id: "V-M1-06", type: "V", title: "高齢者保護違反", severity: "high",
      when: [
        "fsa:Customer(?c)",
        "fsa:FinancialInstrument(?p)",
        "fsa:hasSolicitation(?c, ?s)",
        "fsa:hasFlag(?c, fsa:ElderlyCustomer)",
        "fsa:hasRiskGrade(?p, ?rg)",
        "swrlb:greaterThan(?rg, 2)",
        "swrlb:not(fsa:hasElderlyConsentRecord(?c, true))",
      ],
      then: ["fsa:ElderlyProtectionViolation(?c, ?p)"],
      fiboClasses: [
        { label: "Flag", value: "fsa:ElderlyCustomer" },
        { label: "RiskGrade", value: "fsa:RiskGrade" },
        { label: "ConsentRecord", value: "fsa:ElderlyConsentRecord" },
        { label: "Violation", value: "fsa:ElderlyProtectionViolation" },
      ],
      swrlBody: `# V-06: 高齢者保護違反
# source: 内閣府令 第117条 / Req-M1-05
# severity: High
# 高齢者（70歳以上）にリスクグレード3以上の商品を同意記録なしに勧誘した場合を違反として検知する

fsa:Customer(?c)
  ∧ fsa:FinancialInstrument(?p)
  ∧ fsa:hasSolicitation(?c, ?s)
  ∧ fsa:hasFlag(?c, fsa:ElderlyCustomer)
  ∧ fsa:hasRiskGrade(?p, ?rg)
  ∧ swrlb:greaterThan(?rg, 2)
  ∧ swrlb:not(fsa:hasElderlyConsentRecord(?c, true))
→ fsa:ElderlyProtectionViolation(?c, ?p)`,
      confidence: 0.93, source: "Req-M1-05", status: "active",
      validation: { swrlSyntax: true, owlDlSafe: true, classResolution: true, fiboAlignment: { passed: 4, total: 4 }, xai: true, sandboxResult: "5/5 PASS", nextStep: "Rule Registry 登録済み・本番稼働中" },
    },
  ],
};

// ── Steps ─────────────────────────────────────────────────────────────────

const STEPS = [
  { n: 1, label: "条文選択" },
  { n: 2, label: "NER抽出" },
  { n: 3, label: "ルール候補（I/V分類）" },
  { n: 4, label: "SWRL変換" },
  { n: 5, label: "検証・登録" },
];

// ── Sub-components ────────────────────────────────────────────────────────

function StepBar({ active }: { active: number }) {
  return (
    <div className="flex items-center gap-0 mb-5 flex-wrap">
      {STEPS.map((s, i) => {
        const done = s.n < active;
        const current = s.n === active;
        return (
          <div key={s.n} className="flex items-center">
            <div className={cn(
              "flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[11px] font-semibold transition-colors",
              done    && "text-emerald-700",
              current && "text-white bg-blue-600",
              !done && !current && "text-slate-400"
            )}>
              {done ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : current ? <CircleDot className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
              <span>{s.label}</span>
            </div>
            {i < STEPS.length - 1 && <div className={cn("w-6 h-px mx-1", s.n < active ? "bg-emerald-400" : "bg-slate-200")} />}
          </div>
        );
      })}
    </div>
  );
}

function NerChip({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11px]">
      <span className="text-slate-400 font-medium">{label}:</span>
      <span className={`px-1.5 py-0.5 rounded font-semibold ${color}`}>{value}</span>
    </span>
  );
}

function VRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <CheckCircle2 className={cn("w-3.5 h-3.5 flex-shrink-0", ok ? "text-emerald-500" : "text-slate-300")} />
      <span className={cn("text-[11px]", ok ? "text-slate-700" : "text-slate-400 line-through")}>{label}</span>
    </div>
  );
}

function ArticleText({ text, highlights }: { text: string; highlights: { text: string; color: string }[] }) {
  let result: (string | ReactNode)[] = [text];
  highlights.forEach((h, hi) => {
    result = result.flatMap((part, pi) => {
      if (typeof part !== "string") return [part];
      const idx = part.indexOf(h.text);
      if (idx === -1) return [part];
      return [
        part.slice(0, idx),
        <mark key={`${hi}-${pi}`} className={`${h.color} rounded px-0.5`}>{h.text}</mark>,
        part.slice(idx + h.text.length),
      ];
    });
  });
  return <p className="text-sm leading-relaxed text-slate-700">{result}</p>;
}

const SEV_STYLE: Record<string, string> = {
  critical: "bg-red-100 text-red-700",
  high:     "bg-orange-100 text-orange-700",
  medium:   "bg-amber-100 text-amber-700",
  low:      "bg-slate-100 text-slate-500",
  "":       "",
};
const STATUS_STYLE: Record<string, string> = {
  draft:  "bg-slate-100 text-slate-600 border-slate-200",
  review: "bg-amber-50 text-amber-700 border-amber-200",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
};
const STATUS_JP: Record<string, string> = { draft: "ドラフト", review: "レビュー中", active: "有効" };

// ── All rules for summary table ───────────────────────────────────────────

const ALL_RULES_SUMMARY = [
  { id: "I-M1-01", type: "I", title: "知識不足推論",      article: "金商法 第40条第1号", status: "active" },
  { id: "I-M1-02", type: "I", title: "経験不足推論",      article: "金商法 第40条第1号", status: "active" },
  { id: "I-M1-03", type: "I", title: "資産不足フラグ",    article: "金商法 第40条第1号", status: "active" },
  { id: "I-M1-04", type: "I", title: "高齢者フラグ推論",  article: "内閣府令 第117条",    status: "active" },
  { id: "I-M1-05", type: "I", title: "投機リスク過大推論", article: "金商法 第40条第1号", status: "active" },
  { id: "I-M1-06", type: "I", title: "目的不適合推論",    article: "金商法 第40条第1号", status: "active" },
  { id: "V-M1-01", type: "V", title: "適合性欠如（基本）",  severity: "high",     article: "金商法 第40条第1号", status: "active" },
  { id: "V-M1-02", type: "V", title: "知識・経験不足違反",  severity: "medium",   article: "金商法 第40条第1号", status: "active" },
  { id: "V-M1-03", type: "V", title: "資産状況不適合違反",  severity: "high",     article: "金商法 第40条第1号", status: "active" },
  { id: "V-M1-04", type: "V", title: "投機商品販売禁止違反", severity: "critical", article: "金商法 第40条第1号", status: "active" },
  { id: "V-M1-05", type: "V", title: "目的不適合禁止違反",  severity: "medium",   article: "金商法 第40条第1号", status: "active" },
  { id: "V-M1-06", type: "V", title: "高齢者保護違反",      severity: "high",     article: "内閣府令 第117条",   status: "active" },
  { id: "V-M1-07", type: "V", title: "断定的判断提供禁止",  severity: "critical", article: "金商法 第40条第2号", status: "active" },
  { id: "V-M2-01", type: "V", title: "確実性誤解誘発禁止",  severity: "high",     article: "金商法 第40条第2号", status: "review" },
  { id: "V-M2-02", type: "V", title: "書面交付義務違反",    severity: "high",     article: "金商法 第37条の3",   status: "active" },
  { id: "V-M1-10", type: "V", title: "事前書面未交付禁止",  severity: "critical", article: "金商法 第37条の3",   status: "active" },
];

// ── Main ──────────────────────────────────────────────────────────────────

export default function SwrlWorkbench() {
  const [selectedArticleId, setSelectedArticleId] = useState("art-40-1");
  const [selectedRuleId, setSelectedRuleId]       = useState("I-M1-01");
  const [step, setStep]                           = useState(3);
  const [extracting, setExtracting]               = useState(false);
  const [showIrCollapsed, setShowIrCollapsed]     = useState(false);

  // Pellet dry-run state
  const [pelletOpen, setPelletOpen]   = useState(false);
  const [pelletLogs, setPelletLogs]   = useState<{ text: string; kind: "info" | "ok" | "warn" | "err" }[]>([]);
  const [pelletDone, setPelletDone]   = useState(false);

  const article   = ARTICLES.find((a) => a.id === selectedArticleId)!;
  const candidates = RULES_BY_ARTICLE[selectedArticleId] ?? [];
  const rule      = candidates.find((r) => r.id === selectedRuleId) ?? candidates[0];

  function handleArticleSelect(id: string) {
    setSelectedArticleId(id);
    const first = RULES_BY_ARTICLE[id]?.[0];
    if (first) setSelectedRuleId(first.id);
    setStep(3);
  }

  function handleExtract() {
    setExtracting(true);
    setStep(2);
    setTimeout(() => { setStep(3); setExtracting(false); }, 1400);
  }

  function runPellet() {
    if (!rule) return;
    setPelletOpen(true);
    setPelletDone(false);
    setPelletLogs([]);
    const v = rule.validation;
    const allPass =
      v.swrlSyntax && v.owlDlSafe && v.classResolution &&
      v.fiboAlignment.passed === v.fiboAlignment.total && v.xai &&
      v.sandboxResult.startsWith("5/5 PASS");

    const steps: { text: string; kind: "info" | "ok" | "warn" | "err"; delay: number }[] = [
      { text: "▶  Pellet 2.5 OWL DL Reasoner 起動",                                                        delay: 350, kind: "info" },
      { text: "   OWL/XML オントロジー読み込み  (fsa.owl · fibo-fbc.owl · fibo-fnd.owl)",                   delay: 500, kind: "ok"   },
      { text: `   SWRL ルール読み込み  ${rule.id} — ${rule.title}`,                                         delay: 350, kind: "ok"   },
      { text: `   SWRL 構文チェック (W3C SWRL 2004)  →  ${v.swrlSyntax ? "OK" : "SYNTAX ERROR"}`,         delay: 450, kind: v.swrlSyntax    ? "ok" : "err"  },
      { text: `   OWL DL Safety check (Unsafe Variable 検出)  →  ${v.owlDlSafe ? "PASS" : "FAIL — unsafe variable detected"}`, delay: 400, kind: v.owlDlSafe ? "ok" : "err" },
      { text: `   クラス階層整合・分類推論 (ABox/TBox)  →  ${v.classResolution ? "PASS" : "FAIL"}`,         delay: 500, kind: v.classResolution ? "ok" : "err" },
      { text: `   FIBO 参照解決  ${v.fiboAlignment.passed}/${v.fiboAlignment.total} クラス  →  ${v.fiboAlignment.passed === v.fiboAlignment.total ? "OK" : "WARN — 未解決参照あり"}`, delay: 400, kind: v.fiboAlignment.passed === v.fiboAlignment.total ? "ok" : "warn" },
      { text: `   SWRLAPI 互換性チェック  →  PASS`,                                                         delay: 350, kind: "ok"   },
      { text: `   XAI Proof-tree 生成  →  ${v.xai ? "OK (depth=4)" : "SKIP — proof tree 未生成"}`,        delay: 400, kind: v.xai ? "ok" : "warn" },
      { text: `   Sandbox dry-run  →  ${v.sandboxResult}`,                                                  delay: 550, kind: v.sandboxResult.startsWith("5/5 PASS") ? "ok" : "warn" },
      { text: "─".repeat(60),                                                                               delay: 150, kind: "info" },
      { text: allPass ? "✓  PELLET DRY-RUN  PASSED  (全チェック通過)" : "△  PELLET DRY-RUN  PASSED WITH WARNINGS", delay: 200, kind: allPass ? "ok" : "warn" },
    ];

    let t = 0;
    steps.forEach((s, i) => {
      t += s.delay;
      setTimeout(() => {
        setPelletLogs((prev) => [...prev, { text: s.text, kind: s.kind }]);
        if (i === steps.length - 1) setTimeout(() => setPelletDone(true), 300);
      }, t);
    });
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-1">
            <BookMarked className="w-3.5 h-3.5" />
            <span>法令要件→SWRL / 変換ワークベンチ</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Wand2 className="w-6 h-6 text-primary" />
              SWRLルール生成 — 条文 → I-Rule / V-Rule 生成
            </h1>
            <Badge className="bg-blue-600 text-white text-[10px] font-mono">M1 適合性原則</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            金商法条文を選択し、生成される <span className="font-semibold text-indigo-600">I-Rule（推論規則）</span> と <span className="font-semibold text-rose-600">V-Rule（違反検知規則）</span> のSWRLを確認・登録します。
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <History className="w-3.5 h-3.5" /> 履歴
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <PlayCircle className="w-3.5 h-3.5" /> 検証実行
          </Button>
          <Button size="sm" className="gap-1.5 text-xs bg-blue-600 hover:bg-blue-700">
            <BookMarked className="w-3.5 h-3.5" /> ルールセットへ登録
          </Button>
        </div>
      </div>

      {/* Step bar */}
      <StepBar active={step} />

      {/* Article selector */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-xs font-medium text-slate-500">条文選択:</span>
        <div className="flex gap-2 flex-wrap">
          {ARTICLES.map((a) => (
            <button
              key={a.id}
              onClick={() => handleArticleSelect(a.id)}
              className={cn(
                "px-3 py-1.5 rounded border text-[11px] font-medium transition-colors",
                selectedArticleId === a.id
                  ? "bg-amber-600 text-white border-amber-600"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-amber-50 hover:border-amber-300"
              )}
            >
              {a.number}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-slate-400">→ この条文から <strong>{candidates.filter(r=>r.type==="I").length}</strong> I-Rule・<strong>{candidates.filter(r=>r.type==="V").length}</strong> V-Rule を生成</span>
      </div>

      {/* 3-panel grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">

        {/* ── Panel 1: 条文（入力） ── */}
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="px-4 py-3 border-b border-border bg-amber-50/60">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-amber-500 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">①</div>
              <span className="text-sm font-semibold text-slate-700">金商法条文（入力）</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-slate-500">
              <FileText className="w-3 h-3" />
              <span className="font-mono font-semibold text-amber-700">{article.number}</span>
              <span className="text-slate-400">—</span>
              <span>{article.title}</span>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <ArticleText text={article.text} highlights={article.highlights} />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2">
                <Tag className="w-3 h-3" /> エンティティ抽出 (NER)
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                <NerChip label="Actor"     value={article.ner.actor}    color="bg-blue-100 text-blue-800" />
                <NerChip label="Input"     value={article.ner.input}    color="bg-purple-100 text-purple-800" />
                <NerChip label="Action"    value={article.ner.action}   color="bg-teal-100 text-teal-800" />
                <NerChip label="Modality"  value={article.ner.modality} color="bg-rose-100 text-rose-800" />
                <NerChip label="Condition" value={article.ner.condition} color="bg-amber-100 text-amber-800" />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs flex-1">
                <Pencil className="w-3.5 h-3.5" /> 編集
              </Button>
              <Button
                size="sm"
                className={cn("gap-1.5 text-xs flex-1 bg-blue-600 hover:bg-blue-700", extracting && "opacity-80")}
                onClick={handleExtract}
                disabled={extracting}
              >
                <Cpu className="w-3.5 h-3.5" />
                {extracting ? "抽出中..." : "ルール抽出"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* ── Panel 2: 生成ルール候補（I/V分類） ── */}
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="px-4 py-3 border-b border-border bg-blue-50/60">
            <div className="flex items-center gap-2 justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-500 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">②</div>
                <span className="text-sm font-semibold text-slate-700">生成ルール候補（I / V 分類）</span>
              </div>
              <button onClick={() => setShowIrCollapsed((v) => !v)} className="text-slate-400 hover:text-slate-600">
                {showIrCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">この条文から生成される推論ルール・違反検知ルールを選択してSWRLを確認</p>
          </CardHeader>
          {!showIrCollapsed && (
            <CardContent className="p-4 space-y-3">
              {/* I-Rules */}
              {candidates.filter((r) => r.type === "I").length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 mb-2">
                    <Zap className="w-3 h-3" /> I-Rule — 推論規則（フラグ付与）
                  </div>
                  <div className="space-y-1.5">
                    {candidates.filter((r) => r.type === "I").map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setSelectedRuleId(r.id)}
                        className={cn(
                          "w-full flex items-center gap-2 px-3 py-2 rounded-lg border text-left text-[11px] transition-colors",
                          selectedRuleId === r.id
                            ? "bg-indigo-50 border-indigo-300 text-indigo-800"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-indigo-50 hover:border-indigo-200"
                        )}
                      >
                        <span className="font-mono font-bold w-8 flex-shrink-0 text-indigo-700">{r.id}</span>
                        <span className="flex-1">{r.title}</span>
                        <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded", STATUS_STYLE[r.status])}>{STATUS_JP[r.status]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* V-Rules */}
              {candidates.filter((r) => r.type === "V").length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-600 mb-2">
                    <ShieldAlert className="w-3 h-3" /> V-Rule — 違反検知規則（アラート生成）
                  </div>
                  <div className="space-y-1.5">
                    {candidates.filter((r) => r.type === "V").map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setSelectedRuleId(r.id)}
                        className={cn(
                          "w-full flex items-center gap-2 px-3 py-2 rounded-lg border text-left text-[11px] transition-colors",
                          selectedRuleId === r.id
                            ? "bg-rose-50 border-rose-300 text-rose-800"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-rose-50 hover:border-rose-200"
                        )}
                      >
                        <span className="font-mono font-bold w-8 flex-shrink-0 text-rose-700">{r.id}</span>
                        <span className="flex-1">{r.title}</span>
                        {r.severity && (
                          <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded mr-1", SEV_STYLE[r.severity])}>
                            {r.severity.toUpperCase()}
                          </span>
                        )}
                        <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded", STATUS_STYLE[r.status])}>{STATUS_JP[r.status]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* FIBO mapping for selected rule */}
              {rule && (
                <div className="border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-2">
                    <Layers className="w-3 h-3" /> FIBO クラスマッピング（{rule.id}）
                  </div>
                  <div className="space-y-1">
                    {rule.fiboClasses.map((m, i) => (
                      <div key={i} className="flex items-center gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-slate-600 w-28 flex-shrink-0">{m.label}</span>
                        <ArrowRight className="w-3 h-3 text-slate-300 flex-shrink-0" />
                        <code className="text-teal-700 font-mono text-[10px] bg-teal-50 border border-teal-200 rounded px-1.5 py-0.5">{m.value}</code>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <Button size="sm" className="gap-1.5 text-xs w-full bg-blue-600 hover:bg-blue-700">
                  <Code2 className="w-3.5 h-3.5" /> 選択ルールのSWRL生成
                </Button>
              </div>
            </CardContent>
          )}
        </Card>

        {/* ── Panel 3: SWRLルール出力 ── */}
        <Card className="bg-white border-border shadow-sm">
          <CardHeader className="px-4 py-3 border-b border-border bg-slate-50">
            <div className="flex items-center gap-2 justify-between">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "w-6 h-6 rounded-full text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0",
                  rule?.type === "I" ? "bg-indigo-600" : "bg-rose-600"
                )}>③</div>
                <span className="text-sm font-semibold text-slate-700">SWRLルール出力</span>
              </div>
              {rule && (
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "font-mono text-[11px] font-bold px-2 py-0.5 rounded",
                    rule.type === "I" ? "bg-indigo-100 text-indigo-700" : "bg-rose-100 text-rose-700"
                  )}>{rule.id}</span>
                  <Badge variant="outline" className={cn("text-[9px]", STATUS_STYLE[rule.status])}>
                    {STATUS_JP[rule.status]}
                  </Badge>
                </div>
              )}
            </div>
            {rule && (
              <div className="flex items-center gap-2 mt-1">
                <span className={cn(
                  "text-[10px] font-bold px-1.5 py-0.5 rounded",
                  rule.type === "I" ? "bg-indigo-100 text-indigo-700" : "bg-rose-100 text-rose-700"
                )}>
                  {rule.type === "I" ? "I-Rule 推論規則" : "V-Rule 違反検知"}
                </span>
                <span className="text-[11px] text-slate-600">{rule.title}</span>
                {rule.severity && (
                  <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded", SEV_STYLE[rule.severity])}>
                    {rule.severity.toUpperCase()}
                  </span>
                )}
              </div>
            )}
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {rule ? (
              <>
                {/* SWRL body */}
                <div className="bg-slate-900 rounded-lg p-3 overflow-x-auto">
                  <pre className="text-[11px] font-mono leading-relaxed whitespace-pre-wrap break-all">
                    {rule.swrlBody.split("\n").map((line, i) => (
                      <span
                        key={i}
                        className={line.includes("→") ? "text-red-400" : "text-slate-100"}
                      >
                        {line}{"\n"}
                      </span>
                    ))}
                  </pre>
                </div>

                {/* Confidence */}
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="text-slate-400">信頼スコア:</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                    <div
                      className={cn("h-1.5 rounded-full", rule.type === "I" ? "bg-indigo-500" : "bg-rose-500")}
                      style={{ width: `${rule.confidence * 100}%` }}
                    />
                  </div>
                  <span className="font-bold text-slate-700">{Math.round(rule.confidence * 100)}%</span>
                  <span className="text-slate-400 font-mono text-[10px]">src: {rule.source}</span>
                </div>

                {/* Validation */}
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                    <FlaskConical className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      設計時検証 — Pellet (OWL DL 完全推論)
                    </span>
                    <span className="ml-auto text-[10px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.5">DESIGN</span>
                  </div>
                  <div className="p-3 space-y-1.5">
                    <VRow ok={rule.validation.swrlSyntax}    label="SWRL 構文 OK (W3C SWRL 公式)" />
                    <VRow ok={rule.validation.owlDlSafe}     label="OWL DL Safe Rule 準拠 / 完全推論で予落検出" />
                    <VRow ok={rule.validation.classResolution} label="クラス階層整合・分類推論 (Pellet 2.5)" />
                    <VRow
                      ok={rule.validation.fiboAlignment.passed === rule.validation.fiboAlignment.total}
                      label={`FIBO 参照: ${rule.validation.fiboAlignment.passed}/${rule.validation.fiboAlignment.total} 解決 / SWRLAPI 互換`}
                    />
                    <VRow ok={rule.validation.xai} label="説明可能性 (XAI) — proof tree 取得済" />
                    <div className="flex items-start gap-2 pt-1">
                      <GitBranch className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                      <span className="text-[11px] text-amber-700">Sandbox dry-run: {rule.validation.sandboxResult}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 bg-slate-50 rounded p-2 mt-1 border border-slate-200 leading-snug">
                      {rule.validation.nextStep}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs flex-1" onClick={runPellet}>
                    <PlayCircle className="w-3.5 h-3.5" /> Pellet ドライラン
                  </Button>
                  <Button size="sm" className="gap-1.5 text-xs flex-1 bg-blue-600 hover:bg-blue-700">
                    <BookOpen className="w-3.5 h-3.5" /> Rule Registry へ登録
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-slate-400 text-sm">条文を選択してください</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── 生成済みルール一覧 ── */}
      <Card className="bg-white border-border shadow-sm">
        <CardHeader className="px-5 py-3 border-b border-border bg-slate-50/60">
          <div className="flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-semibold text-slate-700">
              生成済みルール一覧 — I-Rule 6件 + V-Rule 10件 = 計 16件
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* I-Rules */}
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 mb-2">
                <Zap className="w-3 h-3" /> I-Rule — 推論規則（6件）
              </div>
              <table className="w-full text-[11px] border border-slate-100 rounded-lg overflow-hidden">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="text-left px-3 py-1.5 font-semibold text-slate-500 w-12">ID</th>
                    <th className="text-left px-3 py-1.5 font-semibold text-slate-500">タイトル</th>
                    <th className="text-left px-3 py-1.5 font-semibold text-slate-500">根拠条文</th>
                    <th className="text-left px-3 py-1.5 font-semibold text-slate-500 w-16">状態</th>
                  </tr>
                </thead>
                <tbody>
                  {ALL_RULES_SUMMARY.filter((r) => r.type === "I").map((r, i) => (
                    <tr key={r.id} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                      <td className="px-3 py-1.5 font-mono font-bold text-indigo-700">{r.id}</td>
                      <td className="px-3 py-1.5 text-slate-700">{r.title}</td>
                      <td className="px-3 py-1.5 text-slate-400 text-[10px]">{r.article}</td>
                      <td className="px-3 py-1.5">
                        <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", STATUS_STYLE[r.status])}>
                          {STATUS_JP[r.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* V-Rules */}
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-600 mb-2">
                <ShieldAlert className="w-3 h-3" /> V-Rule — 違反検知規則（10件）
              </div>
              <table className="w-full text-[11px] border border-slate-100 rounded-lg overflow-hidden">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="text-left px-3 py-1.5 font-semibold text-slate-500 w-12">ID</th>
                    <th className="text-left px-3 py-1.5 font-semibold text-slate-500">タイトル</th>
                    <th className="text-left px-3 py-1.5 font-semibold text-slate-500 w-16">深刻度</th>
                    <th className="text-left px-3 py-1.5 font-semibold text-slate-500 w-16">状態</th>
                  </tr>
                </thead>
                <tbody>
                  {ALL_RULES_SUMMARY.filter((r) => r.type === "V").map((r, i) => (
                    <tr key={r.id} className={i % 2 === 0 ? "bg-white" : "bg-slate-50/40"}>
                      <td className="px-3 py-1.5 font-mono font-bold text-rose-700">{r.id}</td>
                      <td className="px-3 py-1.5 text-slate-700">{r.title}</td>
                      <td className="px-3 py-1.5">
                        {"severity" in r && r.severity ? (
                          <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded", SEV_STYLE[r.severity as string])}>
                            {(r.severity as string).toUpperCase()}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3 py-1.5">
                        <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded border", STATUS_STYLE[r.status])}>
                          {STATUS_JP[r.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Pellet Dry-Run Modal ── */}
      {pelletOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-xl shadow-2xl w-full max-w-2xl border border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">

            {/* Modal header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-semibold text-slate-100">Pellet 2.5 — OWL DL ドライラン</span>
                {rule && (
                  <span className="text-[10px] font-mono bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded">
                    {rule.id}
                  </span>
                )}
              </div>
              <button
                onClick={() => setPelletOpen(false)}
                className="text-slate-400 hover:text-slate-100 text-xl leading-none px-1"
              >
                ×
              </button>
            </div>

            {/* Terminal log */}
            <div className="p-4 font-mono text-[12px] leading-6 overflow-y-auto flex-1 space-y-0.5 min-h-[200px]">
              {pelletLogs.map((log, i) => (
                <div
                  key={i}
                  className={cn(
                    log.kind === "ok"   ? "text-emerald-400" :
                    log.kind === "warn" ? "text-amber-400"   :
                    log.kind === "err"  ? "text-red-400"     :
                                         "text-slate-500"
                  )}
                >
                  {log.text}
                </div>
              ))}
              {!pelletDone && (
                <div className="text-slate-500 animate-pulse">▌</div>
              )}
            </div>

            {/* Result summary (shown after run completes) */}
            {pelletDone && rule && (() => {
              const v = rule.validation;
              const allPass =
                v.swrlSyntax && v.owlDlSafe && v.classResolution &&
                v.fiboAlignment.passed === v.fiboAlignment.total && v.xai &&
                v.sandboxResult.startsWith("5/5 PASS");
              return (
                <div className="border-t border-slate-700 px-4 py-4 bg-slate-800 space-y-3 shrink-0">
                  {/* Verdict banner */}
                  <div className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold",
                    allPass
                      ? "bg-emerald-900/50 border border-emerald-700 text-emerald-300"
                      : "bg-amber-900/50 border border-amber-700 text-amber-300"
                  )}>
                    {allPass
                      ? <CheckCircle2 className="w-4 h-4" />
                      : <FlaskConical className="w-4 h-4" />}
                    {allPass ? "全チェック通過 — Pellet DRY-RUN PASSED" : "一部警告あり — Pellet DRY-RUN PASSED WITH WARNINGS"}
                  </div>

                  {/* Check grid */}
                  <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                    {[
                      { label: "SWRL構文",    ok: v.swrlSyntax },
                      { label: "OWL DL Safe", ok: v.owlDlSafe },
                      { label: "クラス整合",  ok: v.classResolution },
                      { label: "FIBO参照",    ok: v.fiboAlignment.passed === v.fiboAlignment.total },
                      { label: "XAI",         ok: v.xai },
                    ].map((c) => (
                      <div
                        key={c.label}
                        className={cn(
                          "rounded px-2 py-1.5 font-semibold border leading-tight",
                          c.ok
                            ? "bg-emerald-900/50 text-emerald-400 border-emerald-700"
                            : "bg-red-900/50 text-red-400 border-red-700"
                        )}
                      >
                        {c.ok ? "✓" : "✗"}<br />{c.label}
                      </div>
                    ))}
                  </div>

                  {/* Sandbox result */}
                  <div className="text-[11px] text-amber-300 bg-amber-900/30 border border-amber-800 rounded px-3 py-2 font-mono">
                    Sandbox: {v.sandboxResult}
                  </div>

                  {/* Next step */}
                  <div className="text-[10px] text-slate-400 bg-slate-900 border border-slate-700 rounded px-3 py-2 leading-relaxed">
                    次のステップ: {v.nextStep}
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPelletOpen(false)}
                      className="text-xs flex-1 border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-slate-100"
                    >
                      閉じる
                    </Button>
                    <Button
                      size="sm"
                      onClick={runPellet}
                      className="text-xs flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200"
                    >
                      <PlayCircle className="w-3.5 h-3.5 mr-1" /> 再実行
                    </Button>
                    <Button
                      size="sm"
                      className="text-xs flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      <BookOpen className="w-3.5 h-3.5 mr-1" /> Registry へ登録
                    </Button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
