import { v4 as uuidv4 } from "uuid";

// ── Articles (条文) ────────────────────────────────────────────────────────────
export const articles = [
  {
    id: "art-40",
    articleNumber: "第40条",
    title: "不適合勧誘の禁止（適合性原則）",
    content:
      "金融商品取引業者等は、業務の運営の状況が、顧客の知識、経験、財産の状況及び金融商品取引契約を締結する目的に照らして不適当と認められる勧誘を行って投資者の保護に欠けることのないように業務を行わなければならない。",
    category: "適合性原則",
    relatedRequirements: ["req-01", "req-02", "req-03", "req-06"],
    m1Relevance: "M1適合性原則の主軸条文。顧客の属性（知識・経験・財産・目的）と商品リスクの整合性を義務付ける。V-01〜V-07違反検出ルールの直接根拠。",
  },
  {
    id: "art-40-2",
    articleNumber: "第40条の2",
    title: "説明義務（重要事項の説明）",
    content:
      "金融商品取引業者等は、金融商品取引契約の締結又はその勧誘に関して、顧客に対し、重要な事項について、顧客の知識、経験、財産の状況及び金融商品取引契約を締結する目的に照らして当該顧客に理解されるために必要な方法及び程度による説明をしなければならない。",
    category: "説明義務",
    relatedRequirements: ["req-04", "req-05"],
    m1Relevance: "説明義務違反検出ルール（V-08・V-09）の根拠。説明記録の有無・説明水準の十分性を判定する。",
  },
  {
    id: "art-37-3",
    articleNumber: "第37条の3",
    title: "契約締結前書面の交付義務",
    content:
      "金融商品取引業者等は、金融商品取引契約を締結しようとするときは、あらかじめ、顧客に対し、内閣府令で定めるところにより、書面を交付しなければならない。",
    category: "書面交付義務",
    relatedRequirements: ["req-04"],
    m1Relevance: "V-08（説明記録なし勧誘）ルールで参照。契約前書面交付の確認に使用。",
  },
  {
    id: "art-cabinet-117",
    articleNumber: "内閣府令117条",
    title: "高齢顧客への追加説明・確認義務",
    content:
      "金融商品取引業者等は、高齢の顧客（概ね75歳以上）に対して金融商品の勧誘を行う場合には、当該顧客の理解度を確認しつつ、特に丁寧な説明を行い、必要に応じてその家族等の同席を勧める等の措置を講じなければならない。",
    category: "高齢者保護",
    relatedRequirements: ["req-03", "req-05"],
    m1Relevance: "I-01（高齢口座保有者判定）の発動条件。V-04・V-05複合条件の根拠。75歳以上顧客への追加確認義務を規定。",
  },
];

// ── Requirements (要件) ────────────────────────────────────────────────────────
export const requirements = [
  {
    id: "req-01",
    requirementId: "REQ-M1-001",
    title: "顧客属性バンド変数の記録・管理",
    description:
      "顧客の年齢帯（ageBand）、金融資産帯（financialAssetBand）、知識水準（knowledgeLevel）、リスク許容度（riskToleranceBand）、投資目的（investmentObjective）、流動性ニーズ（liquidityNeed）、投資ホライズン（investmentHorizon）、投資経験（experienceBand×experienceCategory）の9変数を取得・記録すること。",
    articleId: "art-40",
    articleNumber: "第40条",
    ruleIds: ["I-01", "I-02", "I-03", "I-04"],
    fiboClasses: ["fibo-fbc-pas-caa:CustomerAccountHolder", "fibo-fbc-pas-caa:BrokerageAccount"],
    status: "実装済み",
  },
  {
    id: "req-02",
    requirementId: "REQ-M1-002",
    title: "商品リスクプロファイルの管理",
    description:
      "金融商品のリスクグレード（Grade1〜5）、複雑性水準（Simple/Moderate/Complex）、流動性水準（LiqHigh/LiqMedium/LiqLow）、最大損失率、デリバティブ経験要否を管理すること。",
    articleId: "art-40",
    articleNumber: "第40条",
    ruleIds: ["I-05", "I-06"],
    fiboClasses: ["fibo-fbc-fi-fi:FinancialInstrument", "fibo-fbc-fi-fi:Security", "fsa:ProductRiskGrade"],
    status: "実装済み",
  },
  {
    id: "req-03",
    requirementId: "REQ-M1-003",
    title: "高齢顧客の追加確認プロセス",
    description:
      "75歳以上の顧客（fsa:ElderlyCustomerAccountHolder）に対する勧誘時は、内閣府令117条に基づき追加説明・理解度確認を実施すること。複雑性高商品への勧誘は特別承認を要する。",
    articleId: "art-cabinet-117",
    articleNumber: "内閣府令117条",
    ruleIds: ["I-01", "V-04", "V-05"],
    fiboClasses: ["fsa:ElderlyCustomerAccountHolder", "fibo-fbc-pas-caa:CustomerAccountHolder"],
    status: "実装済み",
  },
  {
    id: "req-04",
    requirementId: "REQ-M1-004",
    title: "説明記録の作成・保存",
    description:
      "全勧誘記録（fsa:SolicitationRecord）に対し、説明実施記録（fsa:ExplanationRecord）を作成・保存すること。説明なし勧誘はV-08で自動検出。",
    articleId: "art-40-2",
    articleNumber: "第40条の2",
    ruleIds: ["V-08", "V-09"],
    fiboClasses: ["fsa:SolicitationRecord", "fsa:ExplanationRecord"],
    status: "実装済み",
  },
  {
    id: "req-05",
    requirementId: "REQ-M1-005",
    title: "低知識顧客×複雑商品への拡充説明",
    description:
      "知識水準が低い顧客（KnowledgeLow）に複雑商品（fsa:ComplexFinancialInstrument）を勧誘する場合、標準説明（ExplanationStandard）では不十分とみなし、拡充説明（ExplanationEnhanced）を要求する。",
    articleId: "art-40-2",
    articleNumber: "第40条の2",
    ruleIds: ["V-09"],
    fiboClasses: ["fsa:ExplanationRecord", "fsa:ComplexFinancialInstrument"],
    status: "実装済み",
  },
  {
    id: "req-06",
    requirementId: "REQ-M1-006",
    title: "SWRL推論エンジンによる適合性自動判定",
    description:
      "全勧誘記録に対し、6本のI-Rulesと10本のV-Rulesから構成されるSWRL推論エンジンを実行し、fsa:SuitabilityViolationインスタンスを生成すること。Critical違反はfsa:ComplianceAlertを自動生成する。",
    articleId: "art-40",
    articleNumber: "第40条",
    ruleIds: ["V-01", "V-02", "V-03", "V-04", "V-05", "V-06", "V-07", "V-10"],
    fiboClasses: ["fsa:SuitabilityViolation", "fsa:SuitabilityAssessment", "fsa:ComplianceAlert"],
    status: "実装済み",
  },
];

// ── SWRL Rules ──────────────────────────────────────────────────────────────
export const swrlRules = [
  // I-Rules (中間推論ルール)
  {
    id: "rule-i-01",
    ruleId: "I-01",
    ruleType: "I-Rule" as const,
    ruleName: "高齢口座保有者判定",
    description: "75歳以上の顧客口座保有者をElderlyCustomerAccountHolderとして分類する。内閣府令117条の追加確認義務発動の前提クラス。",
    legalBasis: "内閣府令117条",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:ageBand(?c, :Age75Plus)",
    ruleHead: "fsa:ElderlyCustomerAccountHolder(?c)",
    triggerCondition: "CustomerAccountHolder AND Age75Plus",
    inferenceResult: "ElderlyCustomerAccountHolder",
    severity: "None" as const,
    requiredAction: null,
    fiboReferences: ["fibo-fbc-pas-caa:CustomerAccountHolder", "fibo-fnd-aap-ppl:Adult"],
    fireCount: 0,
  },
  {
    id: "rule-i-02",
    ruleId: "I-02",
    ruleType: "I-Rule" as const,
    ruleName: "低資産口座保有者判定",
    description: "金融資産が300万円未満の顧客をLowAssetAccountHolderとして分類する。高リスク商品との組み合わせでV-02・V-05を発動させる。",
    legalBasis: "金商法第40条",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:financialAssetBand(?c, :AssetLt3M)",
    ruleHead: "fsa:LowAssetAccountHolder(?c)",
    triggerCondition: "CustomerAccountHolder AND AssetLt3M",
    inferenceResult: "LowAssetAccountHolder",
    severity: "None" as const,
    requiredAction: null,
    fiboReferences: ["fibo-fbc-pas-caa:CustomerAccountHolder"],
    fireCount: 0,
  },
  {
    id: "rule-i-03",
    ruleId: "I-03",
    ruleType: "I-Rule" as const,
    ruleName: "デリバティブ系未経験口座保有者判定",
    description: "デリバティブ/仕組み債/暗号資産の経験なし（ExpNone）の顧客をLowDerivativeExperienceAccountHolderとして分類する。V-01・V-10の前提クラス。",
    legalBasis: "金商法第40条 / 内閣府令117条1号",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:experienceBand(?c, :ExpNone) ^\n  fsa:experienceCategory(?c, :CatDerivative)\n  -> fsa:LowDerivativeExperienceAccountHolder(?c)\n\nfibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:experienceBand(?c, :ExpNone) ^\n  fsa:experienceCategory(?c, :CatStructured)\n  -> fsa:LowStructuredExpAccountHolder(?c)",
    ruleHead: "fsa:LowDerivativeExperienceAccountHolder(?c)",
    triggerCondition: "CustomerAccountHolder AND ExpNone AND (CatDerivative OR CatStructured OR CatCrypto)",
    inferenceResult: "LowDerivativeExperienceAccountHolder",
    severity: "None" as const,
    requiredAction: null,
    fiboReferences: ["fibo-fbc-pas-caa:CustomerAccountHolder"],
    fireCount: 0,
  },
  {
    id: "rule-i-04",
    ruleId: "I-04",
    ruleType: "I-Rule" as const,
    ruleName: "元本保全重視口座保有者判定",
    description: "リスク許容度ゼロ×元本確保目的、またはリスク許容度低×安定目的の顧客をCapitalPreservationAccountHolderとして分類する。V-03の前提クラス。",
    legalBasis: "金商法第40条（投資目的不整合）",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:riskToleranceBand(?c, :RiskTolNone) ^\n  fsa:investmentObjective(?c, :ObjPreserve)\n  -> fsa:CapitalPreservationAccountHolder(?c)\n\nfibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:riskToleranceBand(?c, :RiskTolLow) ^\n  fsa:investmentObjective(?c, :ObjStable)\n  -> fsa:CapitalPreservationAccountHolder(?c)",
    ruleHead: "fsa:CapitalPreservationAccountHolder(?c)",
    triggerCondition: "CustomerAccountHolder AND (RiskTolNone AND ObjPreserve) OR (RiskTolLow AND ObjStable)",
    inferenceResult: "CapitalPreservationAccountHolder",
    severity: "None" as const,
    requiredAction: null,
    fiboReferences: ["fibo-fbc-pas-caa:CustomerAccountHolder"],
    fireCount: 0,
  },
  {
    id: "rule-i-05",
    ruleId: "I-05",
    ruleType: "I-Rule" as const,
    ruleName: "高リスク金融商品判定",
    description: "リスクグレード4の商品をHighRiskInstrument、グレード5をHighRiskInstrument兼UltraHighRiskInstrumentとして分類する。V-01〜V-03・V-05の前提クラス。",
    legalBasis: "金商法第40条",
    ruleBody: "fibo-fbc-fi-fi:FinancialInstrument(?p) ^\n  fsa:hasRiskGrade(?p, :Grade4)\n  -> fsa:HighRiskInstrument(?p)\n\nfibo-fbc-fi-fi:FinancialInstrument(?p) ^\n  fsa:hasRiskGrade(?p, :Grade5)\n  -> fsa:HighRiskInstrument(?p) ^ fsa:UltraHighRiskInstrument(?p)",
    ruleHead: "fsa:HighRiskInstrument(?p) [^ fsa:UltraHighRiskInstrument(?p)]",
    triggerCondition: "FinancialInstrument AND (Grade4 OR Grade5)",
    inferenceResult: "HighRiskInstrument [UltraHighRiskInstrument if Grade5]",
    severity: "None" as const,
    requiredAction: null,
    fiboReferences: ["fibo-fbc-fi-fi:FinancialInstrument"],
    fireCount: 0,
  },
  {
    id: "rule-i-06",
    ruleId: "I-06",
    ruleType: "I-Rule" as const,
    ruleName: "複雑性高金融商品判定",
    description: "複雑性水準がComplexの金融商品をComplexFinancialInstrumentとして分類する。V-04・V-09の前提クラス。",
    legalBasis: "金商法第40条の2",
    ruleBody: "fibo-fbc-fi-fi:FinancialInstrument(?p) ^\n  fsa:hasComplexityLevel(?p, :Complex)\n  -> fsa:ComplexFinancialInstrument(?p)",
    ruleHead: "fsa:ComplexFinancialInstrument(?p)",
    triggerCondition: "FinancialInstrument AND ComplexityLevel=Complex",
    inferenceResult: "ComplexFinancialInstrument",
    severity: "None" as const,
    requiredAction: null,
    fiboReferences: ["fibo-fbc-fi-fi:FinancialInstrument", "fsa:ProductComplexityLevel"],
    fireCount: 0,
  },
  // V-Rules (違反検出ルール)
  {
    id: "rule-v-01",
    ruleId: "V-01",
    ruleType: "V-Rule" as const,
    ruleName: "未経験者への最高リスク商品勧誘",
    description: "デリバティブ未経験顧客に対する最高リスク（Grade5）商品の勧誘を検出。内閣府令117条1号の最重大違反パターン。",
    legalBasis: "金商法第40条 / 内閣府令117条1号",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:hasSolicitationRecord(?c, ?s) ^\n  fsa:SolicitationRecord(?s) ^\n  fsa:solicitsInstrument(?s, ?p) ^\n  fsa:LowDerivativeExperienceAccountHolder(?c) ^\n  fsa:UltraHighRiskInstrument(?p)",
    ruleHead: "fsa:SuitabilityViolation(?s) ^\n  fsa:violationCode(?s, \"V01-ULTRA-RISK-NO-EXP\") ^\n  fsa:violationSeverity(?s, :SeverityCritical) ^\n  fsa:requiredAction(?s, :ActionBlockSolicitation)",
    triggerCondition: "LowDerivativeExperienceAccountHolder AND UltraHighRiskInstrument",
    inferenceResult: "SuitabilityViolation (Critical)",
    severity: "Critical" as const,
    requiredAction: "ActionBlockSolicitation",
    fiboReferences: ["fibo-fbc-pas-caa:CustomerAccountHolder", "fibo-fbc-fi-fi:FinancialInstrument"],
    fireCount: 0,
  },
  {
    id: "rule-v-02",
    ruleId: "V-02",
    ruleType: "V-Rule" as const,
    ruleName: "低資産者への高リスク商品勧誘",
    description: "資産300万円未満の低資産顧客に対するGrade4以上の高リスク商品勧誘を検出。資産状況と商品リスクの不整合。",
    legalBasis: "金商法第40条（資産状況不適合）",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:hasSolicitationRecord(?c, ?s) ^\n  fsa:solicitsInstrument(?s, ?p) ^\n  fsa:LowAssetAccountHolder(?c) ^\n  fsa:HighRiskInstrument(?p)",
    ruleHead: "fsa:SuitabilityViolation(?s) ^\n  fsa:violationCode(?s, \"V02-HIGH-RISK-LOW-ASSET\") ^\n  fsa:violationSeverity(?s, :SeverityHigh) ^\n  fsa:requiredAction(?s, :ActionRequireManagerApproval)",
    triggerCondition: "LowAssetAccountHolder AND HighRiskInstrument",
    inferenceResult: "SuitabilityViolation (High)",
    severity: "High" as const,
    requiredAction: "ActionRequireManagerApproval",
    fiboReferences: ["fibo-fbc-pas-caa:CustomerAccountHolder", "fibo-fbc-fi-fi:FinancialInstrument"],
    fireCount: 0,
  },
  {
    id: "rule-v-03",
    ruleId: "V-03",
    ruleType: "V-Rule" as const,
    ruleName: "元本保全重視者への元本毀損リスク商品勧誘",
    description: "元本保全を重視する顧客（CapitalPreservation）に対する高リスク商品勧誘を検出。投資目的との不整合。",
    legalBasis: "金商法第40条（投資目的不整合）",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:hasSolicitationRecord(?c, ?s) ^\n  fsa:solicitsInstrument(?s, ?p) ^\n  fsa:CapitalPreservationAccountHolder(?c) ^\n  fsa:HighRiskInstrument(?p)",
    ruleHead: "fsa:SuitabilityViolation(?s) ^\n  fsa:violationCode(?s, \"V03-OBJECTIVE-MISMATCH\") ^\n  fsa:violationSeverity(?s, :SeverityHigh) ^\n  fsa:requiredAction(?s, :ActionRequireReConfirmation)",
    triggerCondition: "CapitalPreservationAccountHolder AND HighRiskInstrument",
    inferenceResult: "SuitabilityViolation (High)",
    severity: "High" as const,
    requiredAction: "ActionRequireReConfirmation",
    fiboReferences: ["fibo-fbc-pas-caa:CustomerAccountHolder", "fibo-fbc-fi-fi:FinancialInstrument"],
    fireCount: 0,
  },
  {
    id: "rule-v-04",
    ruleId: "V-04",
    ruleType: "V-Rule" as const,
    ruleName: "高齢者への複雑商品勧誘（内閣府令117条）",
    description: "75歳以上の高齢口座保有者に対するComplexレベル商品の勧誘を検出。内閣府令117条の特別プロトコル確認を要求。",
    legalBasis: "内閣府令117条（高齢顧客への勧誘）",
    ruleBody: "fsa:ElderlyCustomerAccountHolder(?c) ^\n  fsa:hasSolicitationRecord(?c, ?s) ^\n  fsa:solicitsInstrument(?s, ?p) ^\n  fsa:ComplexFinancialInstrument(?p)",
    ruleHead: "fsa:SuitabilityViolation(?s) ^\n  fsa:violationCode(?s, \"V04-ELDERLY-COMPLEX-INSTRUMENT\") ^\n  fsa:violationSeverity(?s, :SeverityHigh) ^\n  fsa:requiredAction(?s, :ActionRequireElderlyProtocolCheck)",
    triggerCondition: "ElderlyCustomerAccountHolder AND ComplexFinancialInstrument",
    inferenceResult: "SuitabilityViolation (High)",
    severity: "High" as const,
    requiredAction: "ActionRequireElderlyProtocolCheck",
    fiboReferences: ["fsa:ElderlyCustomerAccountHolder", "fibo-fbc-pas-caa:CustomerAccountHolder"],
    fireCount: 0,
  },
  {
    id: "rule-v-05",
    ruleId: "V-05",
    ruleType: "V-Rule" as const,
    ruleName: "高齢×低資産への最高リスク勧誘（複合条件：最重大）",
    description: "高齢（75歳以上）かつ低資産（300万円未満）の顧客への最高リスク商品勧誘。金商法第40条と内閣府令117条の複合適用。最重大違反でComplianceAlertを自動生成。",
    legalBasis: "金商法第40条 + 内閣府令117条 複合適用",
    ruleBody: "fsa:ElderlyCustomerAccountHolder(?c) ^\n  fsa:LowAssetAccountHolder(?c) ^\n  fsa:hasSolicitationRecord(?c, ?s) ^\n  fsa:solicitsInstrument(?s, ?p) ^\n  fsa:UltraHighRiskInstrument(?p)",
    ruleHead: "fsa:SuitabilityViolation(?s) ^\n  fsa:violationCode(?s, \"V05-COMPOUND-CRITICAL\") ^\n  fsa:violationSeverity(?s, :SeverityCritical) ^\n  fsa:requiredAction(?s, :ActionImmediateEscalation) ^\n  fsa:ComplianceAlert(?s)",
    triggerCondition: "ElderlyCustomerAccountHolder AND LowAssetAccountHolder AND UltraHighRiskInstrument",
    inferenceResult: "SuitabilityViolation (Critical) + ComplianceAlert",
    severity: "Critical" as const,
    requiredAction: "ActionImmediateEscalation",
    fiboReferences: ["fsa:ElderlyCustomerAccountHolder", "fsa:LowAssetAccountHolder", "fibo-fbc-fi-fi:FinancialInstrument"],
    fireCount: 0,
  },
  {
    id: "rule-v-06",
    ruleId: "V-06",
    ruleType: "V-Rule" as const,
    ruleName: "リスク許容度超過商品の勧誘",
    description: "顧客のリスク許容度を超えるグレードの商品勧誘を検出。RiskTolNone→Grade1超、RiskTolLow→Grade2超、RiskTolMedium→Grade3超。SWRL Built-in swrlb:greaterThanで数値比較。",
    legalBasis: "金商法第40条（リスク許容度超過）",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:riskToleranceBand(?c, :RiskTolNone) ^\n  fsa:hasSolicitationRecord(?c, ?s) ^\n  fsa:solicitsInstrument(?s, ?p) ^\n  fsa:hasRiskGrade(?p, ?g) ^\n  swrlb:greaterThan(?g, 1)  // Grade1より大きい場合\n  // RiskTolLow → Grade2超, RiskTolMedium → Grade3超 も同パターン（V06-B/C）",
    ruleHead: "fsa:SuitabilityViolation(?s) ^\n  fsa:violationCode(?s, \"V06-RISK-TOL-EXCEEDED\") ^\n  fsa:violationSeverity(?s, :SeverityHigh)",
    triggerCondition: "riskToleranceBand AND riskGrade > maxAllowedGrade(riskToleranceBand)",
    inferenceResult: "SuitabilityViolation (High)",
    severity: "High" as const,
    requiredAction: "ActionRequireManagerApproval",
    fiboReferences: ["fibo-fbc-pas-caa:CustomerAccountHolder", "fsa:ProductRiskGrade"],
    fireCount: 0,
  },
  {
    id: "rule-v-07",
    ruleId: "V-07",
    ruleType: "V-Rule" as const,
    ruleName: "流動性ニーズ高顧客への低流動性商品勧誘",
    description: "高流動性ニーズ（LiqNeedHigh）の顧客への低流動性商品（LiqLow）勧誘を検出。投資ホライズン短期顧客への非流動資産提案。",
    legalBasis: "金商法第40条（流動性不整合）",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:liquidityNeed(?c, :LiqNeedHigh) ^\n  fsa:hasSolicitationRecord(?c, ?s) ^\n  fsa:solicitsInstrument(?s, ?p) ^\n  fsa:hasLiquidityLevel(?p, :LiqLow)",
    ruleHead: "fsa:SuitabilityViolation(?s) ^\n  fsa:violationCode(?s, \"V07-LIQUIDITY-MISMATCH\") ^\n  fsa:violationSeverity(?s, :SeverityMedium) ^\n  fsa:requiredAction(?s, :ActionRequireReConfirmation)",
    triggerCondition: "liquidityNeed=LiqNeedHigh AND instrumentLiquidity=LiqLow",
    inferenceResult: "SuitabilityViolation (Medium)",
    severity: "Medium" as const,
    requiredAction: "ActionRequireReConfirmation",
    fiboReferences: ["fibo-fbc-pas-caa:CustomerAccountHolder", "fsa:ProductLiquidityLevel"],
    fireCount: 0,
  },
  {
    id: "rule-v-08",
    ruleId: "V-08",
    ruleType: "V-Rule" as const,
    ruleName: "説明記録なし勧誘（説明義務違反）",
    description: "勧誘記録に説明実施記録（ExplanationRecord）が紐付いていない場合を検出。第40条の2説明義務・第37条の3書面交付義務の違反。",
    legalBasis: "金商法第40条の2 / 第37条の3",
    ruleBody: "fsa:SolicitationRecord(?s) ^\n  fsa:hasAssessment(?s, ?a) ^\n  fsa:SuitabilityAssessment(?a) ^\n  not(fsa:hasExplanationRecord(?s, ?e))  // negation-as-failure",
    ruleHead: "fsa:ExplanationDeficiency(?s) ^\n  fsa:violationCode(?s, \"V08-NO-EXPLANATION-RECORD\") ^\n  fsa:violationSeverity(?s, :SeverityHigh)",
    triggerCondition: "SolicitationRecord AND NOT hasExplanationRecord",
    inferenceResult: "ExplanationDeficiency (High)",
    severity: "High" as const,
    requiredAction: "ActionRequireExplanationRecord",
    fiboReferences: ["fsa:SolicitationRecord", "fsa:ExplanationRecord"],
    fireCount: 0,
  },
  {
    id: "rule-v-09",
    ruleId: "V-09",
    ruleType: "V-Rule" as const,
    ruleName: "低知識顧客×複雑商品への不十分な説明",
    description: "知識水準低顧客（KnowledgeLow）への複雑商品勧誘で標準説明のみの場合を検出。拡充説明（ExplanationEnhanced）への格上げを要求。",
    legalBasis: "金商法第40条の2 / 内閣府令117条（理解度確認）",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:knowledgeLevel(?c, :KnowledgeLow) ^\n  fsa:hasSolicitationRecord(?c, ?s) ^\n  fsa:solicitsInstrument(?s, ?p) ^\n  fsa:ComplexFinancialInstrument(?p) ^\n  fsa:hasExplanationRecord(?s, ?e) ^\n  fsa:explanationLevel(?e, :ExplanationStandard)",
    ruleHead: "fsa:EnhancedExplanationRequired(?s) ^\n  fsa:violationCode(?s, \"V09-EXPLANATION-INSUFFICIENT\") ^\n  fsa:violationSeverity(?s, :SeverityMedium)",
    triggerCondition: "knowledgeLevel=KnowledgeLow AND ComplexFinancialInstrument AND explanationLevel=ExplanationStandard",
    inferenceResult: "EnhancedExplanationRequired (Medium)",
    severity: "Medium" as const,
    requiredAction: "ActionUpgradeExplanation",
    fiboReferences: ["fsa:ExplanationRecord", "fsa:ComplexFinancialInstrument"],
    fireCount: 0,
  },
  {
    id: "rule-v-10",
    ruleId: "V-10",
    ruleType: "V-Rule" as const,
    ruleName: "暗号資産×未経験×低資産（改正金商法）",
    description: "暗号資産商品（fsa:CryptoAssetInstrument）をデリバティブ未経験かつ低資産の顧客に勧誘するケースを検出。改正金商法・第40条の複合規制対象。",
    legalBasis: "改正金商法（暗号資産規制）/ 金商法第40条",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:hasSolicitationRecord(?c, ?s) ^\n  fsa:solicitsInstrument(?s, ?p) ^\n  fsa:CryptoAssetInstrument(?p) ^\n  fsa:LowDerivativeExperienceAccountHolder(?c) ^\n  fsa:LowAssetAccountHolder(?c)",
    ruleHead: "fsa:SuitabilityViolation(?s) ^\n  fsa:violationCode(?s, \"V10-CRYPTO-UNSUITABLE\") ^\n  fsa:violationSeverity(?s, :SeverityCritical) ^\n  fsa:requiredAction(?s, :ActionBlockSolicitation)",
    triggerCondition: "CryptoAssetInstrument AND LowDerivativeExperienceAccountHolder AND LowAssetAccountHolder",
    inferenceResult: "SuitabilityViolation (Critical)",
    severity: "Critical" as const,
    requiredAction: "ActionBlockSolicitation",
    fiboReferences: ["fsa:CryptoAssetInstrument", "fsa:LowDerivativeExperienceAccountHolder"],
    fireCount: 0,
  },
];

// ── FIBO Classes ──────────────────────────────────────────────────────────────
export const fiboClasses = [
  { id: "fc-01", fiboUri: "https://www.omg.org/spec/Commons/PartiesAndSituations/Party", localName: "Party", japaneseLabel: "当事者", englishLabel: "Party", fiboModule: "Commons/PartiesAndSituations", usageType: "FIBO直接使用" as const, definition: "顧客・金融機関共通の上位Partyクラス", m1Usage: "顧客・証券会社の共通基底クラス" },
  { id: "fc-02", fiboUri: "https://spec.edmcouncil.org/fibo/ontology/FND/AgentsAndPeople/People/Person", localName: "Person", japaneseLabel: "個人", englishLabel: "Person", fiboModule: "FND/AgentsAndPeople/People", usageType: "FIBO直接使用" as const, definition: "個人顧客の基底クラス", m1Usage: "個人顧客（リテール）の基底クラス" },
  { id: "fc-03", fiboUri: "https://spec.edmcouncil.org/fibo/ontology/FBC/ProductsAndServices/ClientsAndAccounts/CustomerAccountHolder", localName: "CustomerAccountHolder", japaneseLabel: "顧客口座保有者", englishLabel: "CustomerAccountHolder", fiboModule: "FBC/ProductsAndServices/ClientsAndAccounts", usageType: "FIBO直接使用" as const, definition: "顧客口座保有者（金商法上の「顧客」に最対応）", m1Usage: "M1推論の中心クラス。全顧客バンド変数のDomain" },
  { id: "fc-04", fiboUri: "https://spec.edmcouncil.org/fibo/ontology/FBC/ProductsAndServices/ClientsAndAccounts/BrokerageAccount", localName: "BrokerageAccount", japaneseLabel: "証券口座", englishLabel: "BrokerageAccount", fiboModule: "FBC/ProductsAndServices/ClientsAndAccounts", usageType: "FIBO直接使用" as const, definition: "証券口座（適合性確認の対象口座）", m1Usage: "顧客のHOLDS_ACCOUNT関係のターゲット" },
  { id: "fc-05", fiboUri: "https://spec.edmcouncil.org/fibo/ontology/FBC/FinancialInstruments/FinancialInstruments/FinancialInstrument", localName: "FinancialInstrument", japaneseLabel: "金融商品", englishLabel: "FinancialInstrument", fiboModule: "FBC/FinancialInstruments/FinancialInstruments", usageType: "FIBO直接使用" as const, definition: "金融商品取引法上の「金融商品」に対応", m1Usage: "全商品リスク変数のDomain。I-05・I-06の起点クラス" },
  { id: "fc-06", fiboUri: "https://spec.edmcouncil.org/fibo/ontology/FBC/FinancialInstruments/FinancialInstruments/Security", localName: "Security", japaneseLabel: "有価証券", englishLabel: "Security", fiboModule: "FBC/FinancialInstruments/FinancialInstruments", usageType: "FIBO直接使用" as const, definition: "有価証券（FinancialInstrument subClass）", m1Usage: "株式・債券・投資信託の親クラス" },
  { id: "fc-07", fiboUri: "https://spec.edmcouncil.org/fibo/ontology/FBC/FinancialInstruments/FinancialInstruments/DerivativeInstrument", localName: "DerivativeInstrument", japaneseLabel: "デリバティブ", englishLabel: "DerivativeInstrument", fiboModule: "FBC/FinancialInstruments/FinancialInstruments", usageType: "FIBO直接使用" as const, definition: "デリバティブ全般（先物・オプション含む）", m1Usage: "I-03デリバティブ未経験判定の商品クラス" },
  { id: "fc-08", fiboUri: "https://spec.edmcouncil.org/fibo/ontology/SEC/Securities/SecuritiesClassification/AssetClass", localName: "AssetClass", japaneseLabel: "資産クラス", englishLabel: "AssetClass", fiboModule: "SEC/Securities/SecuritiesClassification", usageType: "FIBO直接使用" as const, definition: "資産クラス分類（Classifierパターン）", m1Usage: "fsa:ProductRiskGrade等のClassifier設計の基底パターン" },
  { id: "fc-09", fiboUri: "https://fsa-compliance.jp/ontology/fiea#ElderlyCustomerAccountHolder", localName: "ElderlyCustomerAccountHolder", japaneseLabel: "高齢口座保有者", englishLabel: "ElderlyCustomerAccountHolder", fiboModule: "FSA拡張", usageType: "FSA拡張" as const, definition: "75歳以上の顧客口座保有者。内閣府令117条の追加確認義務対象", m1Usage: "I-01で推論生成。V-04・V-05の条件クラス" },
  { id: "fc-10", fiboUri: "https://fsa-compliance.jp/ontology/fiea#SuitabilityViolation", localName: "SuitabilityViolation", japaneseLabel: "適合性違反", englishLabel: "SuitabilityViolation", fiboModule: "FSA独自定義", usageType: "FSA独自定義" as const, definition: "SWRL推論ヘッドが生成する違反インスタンス", m1Usage: "V-01〜V-10の推論結果として生成。Neo4jに保存" },
  { id: "fc-11", fiboUri: "https://fsa-compliance.jp/ontology/fiea#SolicitationRecord", localName: "SolicitationRecord", japaneseLabel: "勧誘記録", englishLabel: "SolicitationRecord", fiboModule: "FSA独自定義", usageType: "FSA独自定義" as const, definition: "勧誘記録エンティティ（fibo-fbc-pas-fpas:Offeringのサブクラス）", m1Usage: "推論実行の入力エンティティ。顧客・商品・説明記録と関連" },
  { id: "fc-12", fiboUri: "https://fsa-compliance.jp/ontology/fiea#ComplianceAlert", localName: "ComplianceAlert", japaneseLabel: "コンプライアンスアラート", englishLabel: "ComplianceAlert", fiboModule: "FSA独自定義", usageType: "FSA独自定義" as const, definition: "コンプライアンス部門通知トリガー。Critical違反時に自動生成", m1Usage: "V-05発動時に自動生成。アラート管理画面に表示" },
  { id: "fc-13", fiboUri: "https://fsa-compliance.jp/ontology/fiea#ProductRiskGrade", localName: "ProductRiskGrade", japaneseLabel: "商品リスクグレード", englishLabel: "ProductRiskGrade", fiboModule: "FSA独自定義", usageType: "FSA独自定義" as const, definition: "Grade1〜5の商品リスク分類。AssetClassパターン準拠", m1Usage: "I-05・V-06の条件変数。商品適合性判定の中核" },
  { id: "fc-14", fiboUri: "https://fsa-compliance.jp/ontology/fiea#CryptoAssetInstrument", localName: "CryptoAssetInstrument", japaneseLabel: "暗号資産商品", englishLabel: "CryptoAssetInstrument", fiboModule: "FSA独自定義", usageType: "FSA独自定義" as const, definition: "改正金商法対象の暗号資産（デジタル有価証券）。FIBOが未カバー", m1Usage: "V-10（改正金商法対応）の商品クラス" },
];

// ── Customers ─────────────────────────────────────────────────────────────────
export const customers: Customer[] = [
  {
    id: "cust-001",
    customerId: "C-00001",
    name: "田中 義雄",
    ageBand: "Age75Plus",
    financialAssetBand: "AssetLt3M",
    knowledgeLevel: "KnowledgeLow",
    riskToleranceBand: "RiskTolNone",
    investmentObjective: "ObjPreserve",
    liquidityNeed: "LiqNeedHigh",
    investmentHorizon: "HorizonLt1Y",
    experienceBands: [
      { category: "CatEquity", band: "ExpLt3Y" },
      { category: "CatDerivative", band: "ExpNone" },
    ],
    isProfessional: false,
    intermediateClasses: ["ElderlyCustomerAccountHolder", "LowAssetAccountHolder", "CapitalPreservationAccountHolder"],
    createdAt: "2026-01-15T09:00:00Z",
  },
  {
    id: "cust-002",
    customerId: "C-00002",
    name: "鈴木 美咲",
    ageBand: "Age30to49",
    financialAssetBand: "Asset3to10M",
    knowledgeLevel: "KnowledgeMedium",
    riskToleranceBand: "RiskTolMedium",
    investmentObjective: "ObjGrowth",
    liquidityNeed: "LiqNeedMedium",
    investmentHorizon: "Horizon1to5Y",
    experienceBands: [
      { category: "CatEquity", band: "ExpGe3Y" },
      { category: "CatBond", band: "ExpLt3Y" },
      { category: "CatDerivative", band: "ExpNone" },
    ],
    isProfessional: false,
    intermediateClasses: ["LowDerivativeExperienceAccountHolder"],
    createdAt: "2026-01-20T10:30:00Z",
  },
  {
    id: "cust-003",
    customerId: "C-00003",
    name: "佐藤 健一",
    ageBand: "Age50to74",
    financialAssetBand: "Asset10to30M",
    knowledgeLevel: "KnowledgeHigh",
    riskToleranceBand: "RiskTolHigh",
    investmentObjective: "ObjSpeculative",
    liquidityNeed: "LiqNeedLow",
    investmentHorizon: "HorizonGe5Y",
    experienceBands: [
      { category: "CatEquity", band: "ExpGe3Y" },
      { category: "CatDerivative", band: "ExpGe3Y" },
      { category: "CatStructured", band: "ExpLt3Y" },
    ],
    isProfessional: false,
    intermediateClasses: [],
    createdAt: "2026-02-01T08:00:00Z",
  },
  {
    id: "cust-004",
    customerId: "C-00004",
    name: "山田 花子",
    ageBand: "AgeUnder30",
    financialAssetBand: "AssetLt3M",
    knowledgeLevel: "KnowledgeNone",
    riskToleranceBand: "RiskTolLow",
    investmentObjective: "ObjStable",
    liquidityNeed: "LiqNeedHigh",
    investmentHorizon: "HorizonLt1Y",
    experienceBands: [
      { category: "CatEquity", band: "ExpNone" },
      { category: "CatDerivative", band: "ExpNone" },
      { category: "CatCrypto", band: "ExpNone" },
    ],
    isProfessional: false,
    intermediateClasses: ["LowAssetAccountHolder", "LowDerivativeExperienceAccountHolder", "CapitalPreservationAccountHolder"],
    createdAt: "2026-02-10T14:00:00Z",
  },
  {
    id: "cust-005",
    customerId: "C-00005",
    name: "伊藤 修二",
    ageBand: "Age75Plus",
    financialAssetBand: "Asset3to10M",
    knowledgeLevel: "KnowledgeLow",
    riskToleranceBand: "RiskTolNone",
    investmentObjective: "ObjPreserve",
    liquidityNeed: "LiqNeedHigh",
    investmentHorizon: "HorizonLt1Y",
    experienceBands: [
      { category: "CatEquity", band: "ExpLt3Y" },
      { category: "CatDerivative", band: "ExpNone" },
    ],
    isProfessional: false,
    intermediateClasses: ["ElderlyCustomerAccountHolder", "CapitalPreservationAccountHolder"],
    createdAt: "2026-02-15T11:00:00Z",
  },
  {
    id: "cust-006",
    customerId: "C-00006",
    name: "渡辺 智子",
    ageBand: "Age30to49",
    financialAssetBand: "AssetGe30M",
    knowledgeLevel: "KnowledgeHigh",
    riskToleranceBand: "RiskTolHigh",
    investmentObjective: "ObjSpeculative",
    liquidityNeed: "LiqNeedLow",
    investmentHorizon: "HorizonGe5Y",
    experienceBands: [
      { category: "CatEquity", band: "ExpGe3Y" },
      { category: "CatDerivative", band: "ExpGe3Y" },
      { category: "CatCrypto", band: "ExpGe3Y" },
    ],
    isProfessional: true,
    intermediateClasses: [],
    createdAt: "2026-03-01T09:00:00Z",
  },
];

export type Customer = {
  id: string;
  customerId: string;
  name: string;
  ageBand: string;
  financialAssetBand: string;
  knowledgeLevel: string;
  riskToleranceBand: string;
  investmentObjective: string;
  liquidityNeed: string;
  investmentHorizon: string;
  experienceBands: { category: string; band: string }[];
  isProfessional: boolean;
  intermediateClasses: string[];
  createdAt: string;
};

// ── Financial Instruments ─────────────────────────────────────────────────────
export const instruments: Instrument[] = [
  {
    id: "inst-001",
    instrumentId: "P-00001",
    instrumentName: "国債10年",
    instrumentCategory: "Bond",
    riskGrade: 1,
    complexityLevel: "Simple",
    liquidityLevel: "LiqHigh",
    maxLossRate: 0.0,
    requiresDerivativeExp: false,
    fiboClass: "fibo-sec-dbt-bnd:Bond",
    intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-002",
    instrumentId: "P-00002",
    instrumentName: "投資適格社債ファンド",
    instrumentCategory: "Bond",
    riskGrade: 2,
    complexityLevel: "Simple",
    liquidityLevel: "LiqHigh",
    maxLossRate: 0.1,
    requiresDerivativeExp: false,
    fiboClass: "fibo-sec-dbt-bnd:Bond",
    intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-003",
    instrumentId: "P-00003",
    instrumentName: "国内株式投資信託",
    instrumentCategory: "Fund",
    riskGrade: 3,
    complexityLevel: "Moderate",
    liquidityLevel: "LiqHigh",
    maxLossRate: 0.3,
    requiresDerivativeExp: false,
    fiboClass: "fibo-fbc-fi-fi:Security",
    intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-004",
    instrumentId: "P-00004",
    instrumentName: "外国株式ETF",
    instrumentCategory: "Equity",
    riskGrade: 4,
    complexityLevel: "Moderate",
    liquidityLevel: "LiqHigh",
    maxLossRate: 0.5,
    requiresDerivativeExp: false,
    fiboClass: "fibo-sec-eq-eq:CommonShare",
    intermediateClasses: ["HighRiskInstrument"],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-005",
    instrumentId: "P-00005",
    instrumentName: "日経225先物",
    instrumentCategory: "Derivative",
    riskGrade: 5,
    complexityLevel: "Complex",
    liquidityLevel: "LiqMedium",
    maxLossRate: 1.2,
    requiresDerivativeExp: true,
    fiboClass: "fibo-fbc-fi-fi:Future",
    intermediateClasses: ["HighRiskInstrument", "UltraHighRiskInstrument", "ComplexFinancialInstrument"],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-006",
    instrumentId: "P-00006",
    instrumentName: "為替オプション",
    instrumentCategory: "Derivative",
    riskGrade: 5,
    complexityLevel: "Complex",
    liquidityLevel: "LiqLow",
    maxLossRate: 1.0,
    requiresDerivativeExp: true,
    fiboClass: "fibo-fbc-fi-fi:Option",
    intermediateClasses: ["HighRiskInstrument", "UltraHighRiskInstrument", "ComplexFinancialInstrument"],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-007",
    instrumentId: "P-00007",
    instrumentName: "EB債（他社株転換可能債）",
    instrumentCategory: "Structured",
    riskGrade: 4,
    complexityLevel: "Complex",
    liquidityLevel: "LiqLow",
    maxLossRate: 0.8,
    requiresDerivativeExp: true,
    fiboClass: "fsa:StructuredProduct",
    intermediateClasses: ["HighRiskInstrument", "ComplexFinancialInstrument"],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-008",
    instrumentId: "P-00008",
    instrumentName: "ビットコイン現物ETF",
    instrumentCategory: "Crypto",
    riskGrade: 5,
    complexityLevel: "Complex",
    liquidityLevel: "LiqMedium",
    maxLossRate: 1.0,
    requiresDerivativeExp: true,
    fiboClass: "fsa:CryptoAssetInstrument",
    intermediateClasses: ["HighRiskInstrument", "UltraHighRiskInstrument", "ComplexFinancialInstrument"],
    createdAt: "2026-01-01T00:00:00Z",
  },
];

export type Instrument = {
  id: string;
  instrumentId: string;
  instrumentName: string;
  instrumentCategory: string;
  riskGrade: number;
  complexityLevel: string;
  liquidityLevel: string;
  maxLossRate: number;
  requiresDerivativeExp: boolean;
  fiboClass: string;
  intermediateClasses: string[];
  createdAt: string;
};

// ── In-memory stores (mutable) ────────────────────────────────────────────────
export const customerStore = new Map<string, Customer>(customers.map((c) => [c.id, c]));
export const instrumentStore = new Map<string, Instrument>(instruments.map((i) => [i.id, i]));

export type SolicitationRecord = {
  id: string;
  solicitationId: string;
  customerId: string;
  customerName: string;
  instrumentId: string;
  instrumentName: string;
  solicitationDate: string;
  channel: string;
  salesRepId: string;
  status: string;
  hasExplanationRecord: boolean;
  explanationLevel: string | null;
  assessmentId: string | null;
  violationIds: string[];
  createdAt: string;
};

export type Violation = {
  id: string;
  violationId: string;
  violationCode: string;
  severity: string;
  solicitationId: string;
  customerId: string;
  customerName: string;
  instrumentId: string;
  instrumentName: string;
  ruleId: string;
  ruleName: string;
  legalBasis: string;
  requiredAction: string;
  detectedAt: string;
  resolvedAt: string | null;
  status: string;
  alertId: string | null;
};

export type Alert = {
  id: string;
  alertId: string;
  alertType: string;
  severity: string;
  violationId: string;
  customerId: string;
  customerName: string;
  message: string;
  createdAt: string;
  assignedTo: string | null;
  status: string;
};

export const solicitationStore = new Map<string, SolicitationRecord>();
export const violationStore = new Map<string, Violation>();
export const alertStore = new Map<string, Alert>();

export function generateId(): string {
  return uuidv4();
}

// Initial solicitations seeded
const initSolicitations: SolicitationRecord[] = [
  {
    id: "sol-001",
    solicitationId: "SOL-20260301-001",
    customerId: "cust-001",
    customerName: "田中 義雄",
    instrumentId: "inst-005",
    instrumentName: "日経225先物",
    solicitationDate: "2026-03-01",
    channel: "InPerson",
    salesRepId: "REP-001",
    status: "Pending",
    hasExplanationRecord: false,
    explanationLevel: null,
    assessmentId: null,
    violationIds: [],
    createdAt: "2026-03-01T10:00:00Z",
  },
  {
    id: "sol-002",
    solicitationId: "SOL-20260305-001",
    customerId: "cust-002",
    customerName: "鈴木 美咲",
    instrumentId: "inst-005",
    instrumentName: "日経225先物",
    solicitationDate: "2026-03-05",
    channel: "Phone",
    salesRepId: "REP-002",
    status: "Pending",
    hasExplanationRecord: true,
    explanationLevel: "ExplanationStandard",
    assessmentId: null,
    violationIds: [],
    createdAt: "2026-03-05T14:00:00Z",
  },
  {
    id: "sol-003",
    solicitationId: "SOL-20260310-001",
    customerId: "cust-003",
    customerName: "佐藤 健一",
    instrumentId: "inst-004",
    instrumentName: "外国株式ETF",
    solicitationDate: "2026-03-10",
    channel: "Online",
    salesRepId: "REP-001",
    status: "Pending",
    hasExplanationRecord: true,
    explanationLevel: "ExplanationStandard",
    assessmentId: null,
    violationIds: [],
    createdAt: "2026-03-10T09:00:00Z",
  },
  {
    id: "sol-004",
    solicitationId: "SOL-20260315-001",
    customerId: "cust-004",
    customerName: "山田 花子",
    instrumentId: "inst-008",
    instrumentName: "ビットコイン現物ETF",
    solicitationDate: "2026-03-15",
    channel: "Online",
    salesRepId: "REP-003",
    status: "Pending",
    hasExplanationRecord: false,
    explanationLevel: null,
    assessmentId: null,
    violationIds: [],
    createdAt: "2026-03-15T11:00:00Z",
  },
  {
    id: "sol-005",
    solicitationId: "SOL-20260320-001",
    customerId: "cust-005",
    customerName: "伊藤 修二",
    instrumentId: "inst-007",
    instrumentName: "EB債（他社株転換可能債）",
    solicitationDate: "2026-03-20",
    channel: "InPerson",
    salesRepId: "REP-002",
    status: "Pending",
    hasExplanationRecord: true,
    explanationLevel: "ExplanationStandard",
    assessmentId: null,
    violationIds: [],
    createdAt: "2026-03-20T13:00:00Z",
  },
  {
    id: "sol-006",
    solicitationId: "SOL-20260325-001",
    customerId: "cust-006",
    customerName: "渡辺 智子",
    instrumentId: "inst-006",
    instrumentName: "為替オプション",
    solicitationDate: "2026-03-25",
    channel: "Phone",
    salesRepId: "REP-001",
    status: "Pending",
    hasExplanationRecord: true,
    explanationLevel: "ExplanationEnhanced",
    assessmentId: null,
    violationIds: [],
    createdAt: "2026-03-25T15:00:00Z",
  },
];

for (const s of initSolicitations) {
  solicitationStore.set(s.id, s);
}

// Rule fire counters
export const ruleFireCountStore = new Map<string, number>(
  swrlRules.map((r) => [r.ruleId, 0])
);
