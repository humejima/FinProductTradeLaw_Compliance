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
    requirementId: "Req-M1-01",
    title: "顧客属性バンド変数の記録・管理",
    description:
      "顧客の年齢帯（ageBand）、金融資産帯（financialAssetBand）、知識水準（knowledgeLevel）、リスク許容度（riskToleranceBand）、投資目的（investmentObjective）、流動性ニーズ（liquidityNeed）、投資ホライズン（investmentHorizon）、投資経験（experienceBand×experienceCategory）の9変数を取得・記録すること。",
    articleId: "art-40",
    articleNumber: "第40条",
    ruleIds: ["I-M1-01", "I-M1-02", "I-M1-03", "I-M1-04"],
    fiboClasses: ["fibo-fbc-pas-caa:CustomerAccountHolder", "fibo-fbc-pas-caa:BrokerageAccount"],
    status: "実装済み",
  },
  {
    id: "req-02",
    requirementId: "Req-M1-02",
    title: "商品リスクプロファイルの管理",
    description:
      "金融商品のリスクグレード（Grade1〜5）、複雑性水準（Simple/Moderate/Complex）、流動性水準（LiqHigh/LiqMedium/LiqLow）、最大損失率、デリバティブ経験要否を管理すること。",
    articleId: "art-40",
    articleNumber: "第40条",
    ruleIds: ["I-M1-05", "I-M1-06"],
    fiboClasses: ["fibo-fbc-fi-fi:FinancialInstrument", "fibo-fbc-fi-fi:Security", "fsa:ProductRiskGrade"],
    status: "実装済み",
  },
  {
    id: "req-03",
    requirementId: "Req-M1-03",
    title: "高齢顧客の追加確認プロセス",
    description:
      "75歳以上の顧客（fsa:ElderlyCustomerAccountHolder）に対する勧誘時は、内閣府令117条に基づき追加説明・理解度確認を実施すること。複雑性高商品への勧誘は特別承認を要する。",
    articleId: "art-cabinet-117",
    articleNumber: "内閣府令117条",
    ruleIds: ["I-M1-01", "V-M1-04", "V-M1-05"],
    fiboClasses: ["fsa:ElderlyCustomerAccountHolder", "fibo-fbc-pas-caa:CustomerAccountHolder"],
    status: "実装済み",
  },
  {
    id: "req-04",
    requirementId: "Req-M1-04",
    title: "説明記録の作成・保存",
    description:
      "全勧誘記録（fsa:SolicitationRecord）に対し、説明実施記録（fsa:ExplanationRecord）を作成・保存すること。説明なし勧誘はV-08で自動検出。",
    articleId: "art-40-2",
    articleNumber: "第40条の2",
    ruleIds: ["V-M2-01", "V-M2-02"],
    fiboClasses: ["fsa:SolicitationRecord", "fsa:ExplanationRecord"],
    status: "実装済み",
  },
  {
    id: "req-05",
    requirementId: "Req-M1-05",
    title: "低知識顧客×複雑商品への拡充説明",
    description:
      "知識水準が低い顧客（KnowledgeLow）に複雑商品（fsa:ComplexFinancialInstrument）を勧誘する場合、標準説明（ExplanationStandard）では不十分とみなし、拡充説明（ExplanationEnhanced）を要求する。",
    articleId: "art-40-2",
    articleNumber: "第40条の2",
    ruleIds: ["V-M2-02"],
    fiboClasses: ["fsa:ExplanationRecord", "fsa:ComplexFinancialInstrument"],
    status: "実装済み",
  },
  {
    id: "req-06",
    requirementId: "Req-M1-06",
    title: "SWRL推論エンジンによる適合性自動判定",
    description:
      "全勧誘記録に対し、6本のI-Rulesと10本のV-Rulesから構成されるSWRL推論エンジンを実行し、fsa:SuitabilityViolationインスタンスを生成すること。Critical違反はfsa:ComplianceAlertを自動生成する。",
    articleId: "art-40",
    articleNumber: "第40条",
    ruleIds: ["V-M1-01", "V-M1-02", "V-M1-03", "V-M1-04", "V-M1-05", "V-M1-06", "V-M1-07", "V-M1-10"],
    fiboClasses: ["fsa:SuitabilityViolation", "fsa:SuitabilityAssessment", "fsa:ComplianceAlert"],
    status: "実装済み",
  },
];

// ── SWRL Rules ──────────────────────────────────────────────────────────────
export const swrlRules = [
  // I-Rules (中間推論ルール)
  {
    id: "rule-i-01",
    ruleId: "I-M1-01",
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
    ruleId: "I-M1-02",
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
    ruleId: "I-M1-03",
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
    ruleId: "I-M1-04",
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
    ruleId: "I-M1-05",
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
    ruleId: "I-M1-06",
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
    ruleId: "V-M1-01",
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
    ruleId: "V-M1-02",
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
    ruleId: "V-M1-03",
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
    ruleId: "V-M1-04",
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
    ruleId: "V-M1-05",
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
    ruleId: "V-M1-06",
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
    ruleId: "V-M1-07",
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
    ruleId: "V-M2-01",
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
    ruleId: "V-M2-02",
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
    id: "rule-v-11",
    ruleId: "V-M2-04",
    ruleType: "V-Rule" as const,
    ruleName: "高齢顧客×複雑商品×理解度確認未実施",
    description: "高齢顧客（age≥70）への複雑商品勧誘において理解度確認（comprehensionConfirmed）が実施されていない場合を検出。内閣府令117条の高齢顧客理解度確認義務違反。",
    legalBasis: "内閣府令117条（高齢顧客理解度確認）",
    ruleBody: "fibo-fbc-pas-caa:CustomerAccountHolder(?c) ^\n  fsa:ElderlyCustomerAccountHolder(?c) ^\n  fsa:hasSolicitationRecord(?c, ?s) ^\n  fsa:solicitsInstrument(?s, ?p) ^\n  fsa:ComplexFinancialInstrument(?p) ^\n  fsa:comprehensionConfirmed(?s, false)",
    ruleHead: "fsa:ComprehensionCheckRequired(?s) ^\n  fsa:violationCode(?s, \"V11-COMPREHENSION-CHECK-REQUIRED\") ^\n  fsa:violationSeverity(?s, :SeverityHigh)",
    triggerCondition: "ElderlyCustomerAccountHolder AND ComplexFinancialInstrument AND comprehensionConfirmed=false",
    inferenceResult: "ComprehensionCheckRequired (High)",
    severity: "High" as const,
    requiredAction: "ActionRequireComprehensionConfirmation",
    fiboReferences: ["fsa:ElderlyCustomerAccountHolder", "fsa:ComplexFinancialInstrument", "fsa:ComprehensionConfirmation"],
    fireCount: 0,
  },
  {
    id: "rule-v-10",
    ruleId: "V-M1-10",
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
    id: "inst-001", instrumentId: "P-00001",
    instrumentName: "円普通・定期預金",
    instrumentCategory: "Deposit", riskGrade: 1,
    complexityLevel: "Simple", liquidityLevel: "LiqHigh", maxLossRate: 0.0,
    requiresDerivativeExp: false, fiboClass: "fibo-fbc-dae-dbt:Deposit", intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-002", instrumentId: "P-00002",
    instrumentName: "国内公募国債・地方債",
    instrumentCategory: "Bond", riskGrade: 1,
    complexityLevel: "Simple", liquidityLevel: "LiqHigh", maxLossRate: 0.02,
    requiresDerivativeExp: false, fiboClass: "fibo-sec-dbt-bnd:Bond", intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-003", instrumentId: "P-00003",
    instrumentName: "国内公募社債（投資適格）",
    instrumentCategory: "Bond", riskGrade: 2,
    complexityLevel: "Simple", liquidityLevel: "LiqHigh", maxLossRate: 0.1,
    requiresDerivativeExp: false, fiboClass: "fibo-sec-dbt-bnd:Bond", intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-004", instrumentId: "P-00004",
    instrumentName: "外貨預金（主要通貨）",
    instrumentCategory: "Deposit", riskGrade: 2,
    complexityLevel: "Simple", liquidityLevel: "LiqHigh", maxLossRate: 0.2,
    requiresDerivativeExp: false, fiboClass: "fibo-fbc-dae-dbt:Deposit", intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-005", instrumentId: "P-00005",
    instrumentName: "公社債投信（国内債中心）",
    instrumentCategory: "Fund", riskGrade: 2,
    complexityLevel: "Simple", liquidityLevel: "LiqHigh", maxLossRate: 0.1,
    requiresDerivativeExp: false, fiboClass: "fibo-fbc-fi-fi:Security", intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-006", instrumentId: "P-00006",
    instrumentName: "バランス型投信",
    instrumentCategory: "Fund", riskGrade: 3,
    complexityLevel: "Moderate", liquidityLevel: "LiqHigh", maxLossRate: 0.3,
    requiresDerivativeExp: false, fiboClass: "fibo-fbc-fi-fi:Security", intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-007", instrumentId: "P-00007",
    instrumentName: "国内株式投信",
    instrumentCategory: "Fund", riskGrade: 3,
    complexityLevel: "Moderate", liquidityLevel: "LiqHigh", maxLossRate: 0.35,
    requiresDerivativeExp: false, fiboClass: "fibo-fbc-fi-fi:Security", intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-008", instrumentId: "P-00008",
    instrumentName: "海外株式投信（為替ヘッジ無）",
    instrumentCategory: "Fund", riskGrade: 4,
    complexityLevel: "Moderate", liquidityLevel: "LiqHigh", maxLossRate: 0.5,
    requiresDerivativeExp: false, fiboClass: "fibo-fbc-fi-fi:Security",
    intermediateClasses: ["HighRiskInstrument"],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-009", instrumentId: "P-00009",
    instrumentName: "上場株式（国内）",
    instrumentCategory: "Equity", riskGrade: 3,
    complexityLevel: "Simple", liquidityLevel: "LiqHigh", maxLossRate: 0.5,
    requiresDerivativeExp: false, fiboClass: "fibo-sec-eq-eq:CommonShare", intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-010", instrumentId: "P-00010",
    instrumentName: "ETF（インデックス型）",
    instrumentCategory: "Equity", riskGrade: 3,
    complexityLevel: "Simple", liquidityLevel: "LiqHigh", maxLossRate: 0.4,
    requiresDerivativeExp: false, fiboClass: "fibo-sec-eq-eq:CommonShare", intermediateClasses: [],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-011", instrumentId: "P-00011",
    instrumentName: "仕組預金（ノックイン型など）",
    instrumentCategory: "Structured", riskGrade: 4,
    complexityLevel: "Complex", liquidityLevel: "LiqLow", maxLossRate: 0.6,
    requiresDerivativeExp: false, fiboClass: "fsa:StructuredProduct",
    intermediateClasses: ["HighRiskInstrument", "ComplexFinancialInstrument"],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-012", instrumentId: "P-00012",
    instrumentName: "仕組債（株価連動等）",
    instrumentCategory: "Structured", riskGrade: 4,
    complexityLevel: "Complex", liquidityLevel: "LiqLow", maxLossRate: 0.8,
    requiresDerivativeExp: false, fiboClass: "fsa:StructuredProduct",
    intermediateClasses: ["HighRiskInstrument", "ComplexFinancialInstrument"],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-013", instrumentId: "P-00013",
    instrumentName: "外貨建て仕組債",
    instrumentCategory: "Structured", riskGrade: 5,
    complexityLevel: "Complex", liquidityLevel: "LiqLow", maxLossRate: 0.9,
    requiresDerivativeExp: false, fiboClass: "fsa:StructuredProduct",
    intermediateClasses: ["HighRiskInstrument", "UltraHighRiskInstrument", "ComplexFinancialInstrument"],
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "inst-014", instrumentId: "P-00014",
    instrumentName: "店頭為替デリバティブ",
    instrumentCategory: "Derivative", riskGrade: 5,
    complexityLevel: "Complex", liquidityLevel: "LiqLow", maxLossRate: 1.0,
    requiresDerivativeExp: true, fiboClass: "fibo-fbc-fi-fi:Option",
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

export type ViolationException = {
  id: string;
  violationId: string;
  applicant: string;
  reviewer: string;
  reason: string;
  severity: string;
  status: "pending" | "approved" | "rejected";
  appliedAt: string;
  expiry: string;
};

export const solicitationStore = new Map<string, SolicitationRecord>();
export const violationStore = new Map<string, Violation>();
export const alertStore = new Map<string, Alert>();
export const exceptionStore = new Map<string, ViolationException>();

const initExceptions: ViolationException[] = [
  { id: "EXC-2026-005", violationId: "VIO-2026-005", applicant: "田中 一郎", reviewer: "部長承認待ち", reason: "顧客が十分な説明を受けた上で本人意志で申請", severity: "High",     status: "pending",  appliedAt: "2026-06-02 10:30", expiry: "2026-06-09" },
  { id: "EXC-2026-004", violationId: "VIO-2026-004", applicant: "山田 太郎", reviewer: "佐藤 部長",   reason: "既存優良顧客。過去5年間リスク許容実績あり",  severity: "Medium",   status: "approved", appliedAt: "2026-06-01 14:00", expiry: "2026-06-30" },
  { id: "EXC-2026-003", violationId: "VIO-2026-003", applicant: "鈴木 次郎", reviewer: "佐藤 部長",   reason: "顧客の書面同意取得済み",                      severity: "Critical", status: "rejected", appliedAt: "2026-06-01 09:00", expiry: "—" },
  { id: "EXC-2026-002", violationId: "VIO-2026-002", applicant: "田中 一郎", reviewer: "佐藤 部長",   reason: "本人確認済み。説明記録は翌日提出で合意",     severity: "Medium",   status: "approved", appliedAt: "2026-05-31 11:30", expiry: "2026-06-07" },
];

for (const e of initExceptions) {
  exceptionStore.set(e.id, e);
}

export function generateId(): string {
  return uuidv4();
}

// ── Product Risk Profile (拡張リスクプロファイル) ──────────────────────────
export type ProductRiskProfile = {
  instrumentId: string;
  // ① 商品識別情報
  listingType: "Listed" | "OTC";
  marketType: "Domestic" | "Foreign" | "Both";
  jurisdiction: "JP" | "US" | "EU" | "GLOBAL";
  // ② ProductRiskProfile — 6軸スコア（0〜5）
  marketVolatilityScore: number; // 価格変動感応度
  capitalLossScore: number;      // 元本毀損・元本超過損リスク
  liquidityScore: number;        // 流動性リスク
  creditScore: number;           // 信用リスク
  fxScore: number;               // 通貨リスク（為替）
  complexityScore: number;       // 構造の複雑性
  rawRiskScore: number;          // 合成スコア（素点合計/30×100）
  // ③ ProductSuitabilityTag — MiFID互換ターゲット市場
  manufacturerTargetInvestorCategory: string;
  // ④ 適合性制約情報
  principalLossRisk: boolean;
  marginCallRisk: boolean;
  explanationRequiredLevel: "Standard" | "Detailed" | "Advanced";
  lockupDays: number | null;
  minRiskTolerance: "RiskTolNone" | "RiskTolLow" | "RiskTolMedium" | "RiskTolHigh";
  minExperienceLevel: 0 | 1 | 2 | 3;
  suitabilityCriteria: string;
  warningRequired: boolean;
  warningText: string | null;
  updatedAt: string;
};

export const productRiskProfileStore = new Map<string, ProductRiskProfile>();

export const initRiskProfiles: ProductRiskProfile[] = [
  {
    instrumentId: "inst-001",
    listingType: "Listed", marketType: "Domestic", jurisdiction: "JP",
    marketVolatilityScore: 0, capitalLossScore: 0, liquidityScore: 0,
    creditScore: 0, fxScore: 0, complexityScore: 0, rawRiskScore: 0,
    manufacturerTargetInvestorCategory: "保全重視顧客（全属性・全年齢）",
    principalLossRisk: false, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolNone", minExperienceLevel: 0,
    suitabilityCriteria: "全顧客に勧誘可。元本保護あり（預金保険対象）。",
    warningRequired: false, warningText: null,
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-002",
    listingType: "Listed", marketType: "Domestic", jurisdiction: "JP",
    marketVolatilityScore: 1, capitalLossScore: 0, liquidityScore: 1,
    creditScore: 0, fxScore: 0, complexityScore: 0, rawRiskScore: 7,
    manufacturerTargetInvestorCategory: "保全重視顧客（全属性・全年齢）",
    principalLossRisk: false, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolNone", minExperienceLevel: 0,
    suitabilityCriteria: "全顧客に勧誘可。元本保証なしだが信用リスクは国内最低水準。",
    warningRequired: false, warningText: null,
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-003",
    listingType: "Listed", marketType: "Domestic", jurisdiction: "JP",
    marketVolatilityScore: 2, capitalLossScore: 1, liquidityScore: 1,
    creditScore: 2, fxScore: 0, complexityScore: 1, rawRiskScore: 23,
    manufacturerTargetInvestorCategory: "安定収益重視顧客（RiskTolLow以上）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolLow", minExperienceLevel: 0,
    suitabilityCriteria: "RiskTolLow以上の顧客に勧誘可。元本一部毀損リスクあり（最大10%）。",
    warningRequired: false, warningText: null,
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-004",
    listingType: "OTC", marketType: "Foreign", jurisdiction: "GLOBAL",
    marketVolatilityScore: 2, capitalLossScore: 0, liquidityScore: 1,
    creditScore: 0, fxScore: 3, complexityScore: 1, rawRiskScore: 23,
    manufacturerTargetInvestorCategory: "収益追求顧客（外貨建て・RiskTolLow以上）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolLow", minExperienceLevel: 0,
    suitabilityCriteria: "RiskTolLow以上かつ為替リスク説明済み顧客に勧誘可。為替変動により元本割れあり。",
    warningRequired: true,
    warningText: "外貨預金は為替変動リスクにより、円換算で元本を下回る場合があります。預金保険制度の保護対象外です。",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-005",
    listingType: "Listed", marketType: "Domestic", jurisdiction: "JP",
    marketVolatilityScore: 2, capitalLossScore: 1, liquidityScore: 1,
    creditScore: 1, fxScore: 0, complexityScore: 1, rawRiskScore: 20,
    manufacturerTargetInvestorCategory: "安定収益重視顧客（RiskTolLow以上）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolLow", minExperienceLevel: 0,
    suitabilityCriteria: "RiskTolLow以上の顧客に勧誘可。国内公社債中心で信用リスクは相対的に低い。",
    warningRequired: false, warningText: null,
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-006",
    listingType: "Listed", marketType: "Both", jurisdiction: "GLOBAL",
    marketVolatilityScore: 3, capitalLossScore: 2, liquidityScore: 1,
    creditScore: 1, fxScore: 1, complexityScore: 2, rawRiskScore: 33,
    manufacturerTargetInvestorCategory: "収益追求顧客（RiskTolMedium以上・長期分散）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolMedium", minExperienceLevel: 0,
    suitabilityCriteria: "RiskTolMedium以上の顧客に勧誘可。株式・債券・REITへの分散投資型。",
    warningRequired: false, warningText: null,
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-007",
    listingType: "Listed", marketType: "Domestic", jurisdiction: "JP",
    marketVolatilityScore: 3, capitalLossScore: 2, liquidityScore: 1,
    creditScore: 1, fxScore: 0, complexityScore: 1, rawRiskScore: 27,
    manufacturerTargetInvestorCategory: "収益追求顧客（RiskTolMedium以上・経験Lv1以上）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolMedium", minExperienceLevel: 1,
    suitabilityCriteria: "RiskTolMedium以上かつ経験Lv1以上の顧客に勧誘可。最大損失率35%。",
    warningRequired: false, warningText: null,
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-008",
    listingType: "Listed", marketType: "Foreign", jurisdiction: "GLOBAL",
    marketVolatilityScore: 4, capitalLossScore: 3, liquidityScore: 1,
    creditScore: 1, fxScore: 3, complexityScore: 2, rawRiskScore: 47,
    manufacturerTargetInvestorCategory: "収益追求顧客（グローバル分散・RiskTolMedium以上）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolMedium", minExperienceLevel: 1,
    suitabilityCriteria: "RiskTolMedium以上かつ経験Lv1以上。為替ヘッジなしのため為替変動リスクあり。",
    warningRequired: true,
    warningText: "本商品は為替ヘッジを行わないため、円高局面では為替変動により損失が拡大します。元本の50%超の損失が生じることがあります。",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-009",
    listingType: "Listed", marketType: "Domestic", jurisdiction: "JP",
    marketVolatilityScore: 4, capitalLossScore: 3, liquidityScore: 1,
    creditScore: 2, fxScore: 0, complexityScore: 1, rawRiskScore: 37,
    manufacturerTargetInvestorCategory: "収益追求顧客（RiskTolMedium以上・経験Lv1以上）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolMedium", minExperienceLevel: 1,
    suitabilityCriteria: "RiskTolMedium以上かつ経験Lv1以上。個別株式リスク・倒産リスクあり。",
    warningRequired: false, warningText: null,
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-010",
    listingType: "Listed", marketType: "Domestic", jurisdiction: "JP",
    marketVolatilityScore: 3, capitalLossScore: 2, liquidityScore: 1,
    creditScore: 1, fxScore: 1, complexityScore: 1, rawRiskScore: 30,
    manufacturerTargetInvestorCategory: "収益追求顧客（中長期・RiskTolMedium以上）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Standard", lockupDays: null,
    minRiskTolerance: "RiskTolMedium", minExperienceLevel: 0,
    suitabilityCriteria: "RiskTolMedium以上の顧客に勧誘可。指数連動型でコスト低・分散効果高。",
    warningRequired: false, warningText: null,
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-011",
    listingType: "OTC", marketType: "Domestic", jurisdiction: "JP",
    marketVolatilityScore: 3, capitalLossScore: 3, liquidityScore: 3,
    creditScore: 2, fxScore: 0, complexityScore: 4, rawRiskScore: 50,
    manufacturerTargetInvestorCategory: "利回り追求顧客（仕組み商品経験者・RiskTolMedium以上）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Detailed", lockupDays: 365,
    minRiskTolerance: "RiskTolMedium", minExperienceLevel: 1,
    suitabilityCriteria: "仕組み商品経験Lv1以上×RiskTolMedium以上。ノックイン条件・元本毀損の詳細説明必須。",
    warningRequired: true,
    warningText: "本商品はノックイン型仕組預金です。ノックイン発生時には元本が大幅に毀損します。中途解約は原則できません。",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-012",
    listingType: "OTC", marketType: "Domestic", jurisdiction: "JP",
    marketVolatilityScore: 4, capitalLossScore: 4, liquidityScore: 4,
    creditScore: 3, fxScore: 0, complexityScore: 4, rawRiskScore: 63,
    manufacturerTargetInvestorCategory: "利回り追求顧客（仕組み商品経験者・RiskTolMedium以上）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Detailed", lockupDays: 730,
    minRiskTolerance: "RiskTolMedium", minExperienceLevel: 2,
    suitabilityCriteria: "仕組み商品経験Lv2以上×RiskTolMedium以上。高齢顧客は内閣府令117条の追加確認必須。",
    warningRequired: true,
    warningText: "本商品は株価連動型仕組債です。参照株価の下落により元本が大幅に毀損します。中途売却はできません。",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-013",
    listingType: "OTC", marketType: "Foreign", jurisdiction: "GLOBAL",
    marketVolatilityScore: 4, capitalLossScore: 4, liquidityScore: 4,
    creditScore: 3, fxScore: 4, complexityScore: 4, rawRiskScore: 77,
    manufacturerTargetInvestorCategory: "利回り追求顧客（外貨仕組み商品経験者・RiskTolHigh）",
    principalLossRisk: true, marginCallRisk: false,
    explanationRequiredLevel: "Detailed", lockupDays: 730,
    minRiskTolerance: "RiskTolHigh", minExperienceLevel: 2,
    suitabilityCriteria: "仕組み商品経験Lv2以上×RiskTolHigh。為替・株価の複合リスクあり。高齢顧客は全面的注意。",
    warningRequired: true,
    warningText: "本商品は外貨建て仕組債です。参照株価の下落および為替変動により、円換算で元本が大幅に毀損します。中途売却はできません。",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    instrumentId: "inst-014",
    listingType: "OTC", marketType: "Foreign", jurisdiction: "GLOBAL",
    marketVolatilityScore: 5, capitalLossScore: 5, liquidityScore: 4,
    creditScore: 3, fxScore: 5, complexityScore: 5, rawRiskScore: 90,
    manufacturerTargetInvestorCategory: "投機目的・専門知識保有顧客（プロ投資家相当）",
    principalLossRisk: true, marginCallRisk: true,
    explanationRequiredLevel: "Advanced", lockupDays: null,
    minRiskTolerance: "RiskTolHigh", minExperienceLevel: 2,
    suitabilityCriteria: "デリバティブ経験Lv2以上×RiskTolHigh。流動性ニーズ高顧客への勧誘禁止。投機目的顧客限定。",
    warningRequired: true,
    warningText: "本商品は店頭為替デリバティブです。元本を超える損失が生じる可能性があります。追加証拠金が必要な場合があります。デリバティブ経験のない方への勧誘は禁止されています。",
    updatedAt: "2026-01-01T00:00:00Z",
  },
];

for (const p of initRiskProfiles) {
  productRiskProfileStore.set(p.instrumentId, p);
}

// Initial solicitations seeded
const initSolicitations: SolicitationRecord[] = [
  // ── 違反あり ─────────────────────────────────────────────────────────────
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
    status: "ViolationDetected",
    hasExplanationRecord: false,
    explanationLevel: null,
    assessmentId: "asmnt-001",
    violationIds: ["vio-001", "vio-002", "vio-003"],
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
    status: "ViolationDetected",
    hasExplanationRecord: true,
    explanationLevel: "ExplanationStandard",
    assessmentId: "asmnt-002",
    violationIds: ["vio-004", "vio-005"],
    createdAt: "2026-03-05T14:00:00Z",
  },
  // ── 適合 ──────────────────────────────────────────────────────────────────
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
    status: "Compliant",
    hasExplanationRecord: true,
    explanationLevel: "ExplanationStandard",
    assessmentId: "asmnt-003",
    violationIds: [],
    createdAt: "2026-03-10T09:00:00Z",
  },
  // ── 違反あり ─────────────────────────────────────────────────────────────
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
    status: "ViolationDetected",
    hasExplanationRecord: false,
    explanationLevel: null,
    assessmentId: "asmnt-004",
    violationIds: ["vio-006", "vio-007"],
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
    status: "ViolationDetected",
    hasExplanationRecord: true,
    explanationLevel: "ExplanationStandard",
    assessmentId: "asmnt-005",
    violationIds: ["vio-008", "vio-009"],
    createdAt: "2026-03-20T13:00:00Z",
  },
  // ── 適合（プロ投資家） ────────────────────────────────────────────────────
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
    status: "Compliant",
    hasExplanationRecord: true,
    explanationLevel: "ExplanationEnhanced",
    assessmentId: "asmnt-006",
    violationIds: [],
    createdAt: "2026-03-25T15:00:00Z",
  },
  // ── 追加: 適合勧誘記録（デモ用）────────────────────────────────────────
  { id:"sol-007", solicitationId:"SOL-20260401-001", customerId:"cust-003", customerName:"佐藤 健一",   instrumentId:"inst-003", instrumentName:"国内株式投資信託",       solicitationDate:"2026-04-01", channel:"Online",   salesRepId:"REP-001", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationStandard",  assessmentId:"asmnt-007", violationIds:[], createdAt:"2026-04-01T09:00:00Z" },
  { id:"sol-008", solicitationId:"SOL-20260402-001", customerId:"cust-006", customerName:"渡辺 智子",   instrumentId:"inst-005", instrumentName:"日経225先物",             solicitationDate:"2026-04-02", channel:"Phone",    salesRepId:"REP-002", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationEnhanced",  assessmentId:"asmnt-008", violationIds:[], createdAt:"2026-04-02T11:00:00Z" },
  { id:"sol-009", solicitationId:"SOL-20260403-001", customerId:"cust-003", customerName:"佐藤 健一",   instrumentId:"inst-002", instrumentName:"投資適格社債ファンド",     solicitationDate:"2026-04-03", channel:"InPerson", salesRepId:"REP-003", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationStandard",  assessmentId:"asmnt-009", violationIds:[], createdAt:"2026-04-03T13:00:00Z" },
  { id:"sol-010", solicitationId:"SOL-20260407-001", customerId:"cust-006", customerName:"渡辺 智子",   instrumentId:"inst-008", instrumentName:"ビットコイン現物ETF",     solicitationDate:"2026-04-07", channel:"Online",   salesRepId:"REP-001", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationEnhanced",  assessmentId:"asmnt-010", violationIds:[], createdAt:"2026-04-07T10:00:00Z" },
  { id:"sol-011", solicitationId:"SOL-20260408-001", customerId:"cust-003", customerName:"佐藤 健一",   instrumentId:"inst-006", instrumentName:"為替オプション",           solicitationDate:"2026-04-08", channel:"Phone",    salesRepId:"REP-002", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationEnhanced",  assessmentId:"asmnt-011", violationIds:[], createdAt:"2026-04-08T14:00:00Z" },
  { id:"sol-012", solicitationId:"SOL-20260410-001", customerId:"cust-003", customerName:"佐藤 健一",   instrumentId:"inst-004", instrumentName:"外国株式ETF",             solicitationDate:"2026-04-10", channel:"Online",   salesRepId:"REP-001", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationStandard",  assessmentId:"asmnt-012", violationIds:[], createdAt:"2026-04-10T09:30:00Z" },
  { id:"sol-013", solicitationId:"SOL-20260414-001", customerId:"cust-006", customerName:"渡辺 智子",   instrumentId:"inst-007", instrumentName:"EB債（他社株転換可能債）", solicitationDate:"2026-04-14", channel:"InPerson", salesRepId:"REP-003", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationEnhanced",  assessmentId:"asmnt-013", violationIds:[], createdAt:"2026-04-14T10:00:00Z" },
  { id:"sol-014", solicitationId:"SOL-20260415-001", customerId:"cust-003", customerName:"佐藤 健一",   instrumentId:"inst-001", instrumentName:"国債10年",               solicitationDate:"2026-04-15", channel:"Online",   salesRepId:"REP-001", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationStandard",  assessmentId:"asmnt-014", violationIds:[], createdAt:"2026-04-15T11:00:00Z" },
  { id:"sol-015", solicitationId:"SOL-20260416-001", customerId:"cust-006", customerName:"渡辺 智子",   instrumentId:"inst-004", instrumentName:"外国株式ETF",             solicitationDate:"2026-04-16", channel:"Phone",    salesRepId:"REP-002", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationStandard",  assessmentId:"asmnt-015", violationIds:[], createdAt:"2026-04-16T15:00:00Z" },
  { id:"sol-016", solicitationId:"SOL-20260420-001", customerId:"cust-003", customerName:"佐藤 健一",   instrumentId:"inst-003", instrumentName:"国内株式投資信託",       solicitationDate:"2026-04-20", channel:"Online",   salesRepId:"REP-001", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationStandard",  assessmentId:"asmnt-016", violationIds:[], createdAt:"2026-04-20T09:00:00Z" },
  { id:"sol-017", solicitationId:"SOL-20260421-001", customerId:"cust-006", customerName:"渡辺 智子",   instrumentId:"inst-005", instrumentName:"日経225先物",             solicitationDate:"2026-04-21", channel:"InPerson", salesRepId:"REP-003", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationEnhanced",  assessmentId:"asmnt-017", violationIds:[], createdAt:"2026-04-21T10:00:00Z" },
  { id:"sol-018", solicitationId:"SOL-20260422-001", customerId:"cust-003", customerName:"佐藤 健一",   instrumentId:"inst-002", instrumentName:"投資適格社債ファンド",     solicitationDate:"2026-04-22", channel:"Phone",    salesRepId:"REP-002", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationStandard",  assessmentId:"asmnt-018", violationIds:[], createdAt:"2026-04-22T13:00:00Z" },
  // ── 追加: 違反あり（デモ用）────────────────────────────────────────────
  { id:"sol-019", solicitationId:"SOL-20260501-001", customerId:"cust-001", customerName:"田中 義雄",   instrumentId:"inst-007", instrumentName:"EB債（他社株転換可能債）", solicitationDate:"2026-05-01", channel:"InPerson", salesRepId:"REP-001", status:"ViolationDetected", hasExplanationRecord:false, explanationLevel:null,                   assessmentId:"asmnt-019", violationIds:["vio-010","vio-011"], createdAt:"2026-05-01T10:00:00Z" },
  { id:"sol-020", solicitationId:"SOL-20260510-001", customerId:"cust-002", customerName:"鈴木 美咲",   instrumentId:"inst-004", instrumentName:"外国株式ETF",             solicitationDate:"2026-05-10", channel:"Phone",    salesRepId:"REP-002", status:"ViolationDetected", hasExplanationRecord:true,  explanationLevel:"ExplanationStandard",  assessmentId:"asmnt-020", violationIds:["vio-012"],           createdAt:"2026-05-10T14:00:00Z" },
  // ── 最新適合記録 ─────────────────────────────────────────────────────────
  { id:"sol-021", solicitationId:"SOL-20260520-001", customerId:"cust-003", customerName:"佐藤 健一",   instrumentId:"inst-003", instrumentName:"国内株式投資信託",       solicitationDate:"2026-05-20", channel:"Online",   salesRepId:"REP-001", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationStandard",  assessmentId:"asmnt-021", violationIds:[], createdAt:"2026-05-20T09:00:00Z" },
  { id:"sol-022", solicitationId:"SOL-20260525-001", customerId:"cust-006", customerName:"渡辺 智子",   instrumentId:"inst-006", instrumentName:"為替オプション",           solicitationDate:"2026-05-25", channel:"Phone",    salesRepId:"REP-003", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationEnhanced",  assessmentId:"asmnt-022", violationIds:[], createdAt:"2026-05-25T11:00:00Z" },
  { id:"sol-023", solicitationId:"SOL-20260530-001", customerId:"cust-003", customerName:"佐藤 健一",   instrumentId:"inst-001", instrumentName:"国債10年",               solicitationDate:"2026-05-30", channel:"Online",   salesRepId:"REP-001", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationStandard",  assessmentId:"asmnt-023", violationIds:[], createdAt:"2026-05-30T10:00:00Z" },
  { id:"sol-024", solicitationId:"SOL-20260601-001", customerId:"cust-006", customerName:"渡辺 智子",   instrumentId:"inst-004", instrumentName:"外国株式ETF",             solicitationDate:"2026-06-01", channel:"InPerson", salesRepId:"REP-002", status:"Compliant", hasExplanationRecord:true,  explanationLevel:"ExplanationEnhanced",  assessmentId:"asmnt-024", violationIds:[], createdAt:"2026-06-01T09:00:00Z" },
];

for (const s of initSolicitations) {
  solicitationStore.set(s.id, s);
}

// ── Demo violations ───────────────────────────────────────────────────────────
const initViolations: Violation[] = [
  // sol-001 田中義雄 × 日経225先物（76歳・低資産・デリバティブ未経験）
  {
    id: "vio-001",
    violationId: "VIO-20260301-001",
    violationCode: "V05-COMPOUND-CRITICAL",
    severity: "Critical",
    solicitationId: "sol-001",
    customerId: "cust-001",
    customerName: "田中 義雄",
    instrumentId: "inst-005",
    instrumentName: "日経225先物",
    ruleId: "V-M1-05",
    ruleName: "高齢×低資産への最高リスク勧誘（複合条件：最重大）",
    legalBasis: "金商法第40条 + 内閣府令117条 複合適用",
    requiredAction: "ActionImmediateEscalation",
    detectedAt: "2026-03-01T10:12:00Z",
    resolvedAt: null,
    status: "InReview",
    alertId: "alt-001",
  },
  {
    id: "vio-002",
    violationId: "VIO-20260301-002",
    violationCode: "V01-ULTRA-RISK-NO-EXP",
    severity: "Critical",
    solicitationId: "sol-001",
    customerId: "cust-001",
    customerName: "田中 義雄",
    instrumentId: "inst-005",
    instrumentName: "日経225先物",
    ruleId: "V-M1-01",
    ruleName: "未経験者への最高リスク商品勧誘",
    legalBasis: "金商法第40条 / 内閣府令117条1号",
    requiredAction: "ActionBlockSolicitation",
    detectedAt: "2026-03-01T10:12:00Z",
    resolvedAt: null,
    status: "Open",
    alertId: "alt-002",
  },
  {
    id: "vio-003",
    violationId: "VIO-20260301-003",
    violationCode: "V04-ELDERLY-COMPLEX-INSTRUMENT",
    severity: "High",
    solicitationId: "sol-001",
    customerId: "cust-001",
    customerName: "田中 義雄",
    instrumentId: "inst-005",
    instrumentName: "日経225先物",
    ruleId: "V-M1-04",
    ruleName: "高齢者への複雑商品勧誘（内閣府令117条）",
    legalBasis: "内閣府令117条（高齢顧客への勧誘）",
    requiredAction: "ActionRequireElderlyProtocolCheck",
    detectedAt: "2026-03-01T10:12:00Z",
    resolvedAt: "2026-03-10T15:00:00Z",
    status: "Resolved",
    alertId: null,
  },
  // sol-002 鈴木美咲 × 日経225先物（デリバティブ未経験・リスク許容度超過）
  {
    id: "vio-004",
    violationId: "VIO-20260305-001",
    violationCode: "V01-ULTRA-RISK-NO-EXP",
    severity: "Critical",
    solicitationId: "sol-002",
    customerId: "cust-002",
    customerName: "鈴木 美咲",
    instrumentId: "inst-005",
    instrumentName: "日経225先物",
    ruleId: "V-M1-01",
    ruleName: "未経験者への最高リスク商品勧誘",
    legalBasis: "金商法第40条 / 内閣府令117条1号",
    requiredAction: "ActionBlockSolicitation",
    detectedAt: "2026-03-05T14:08:00Z",
    resolvedAt: null,
    status: "Open",
    alertId: "alt-003",
  },
  {
    id: "vio-005",
    violationId: "VIO-20260305-002",
    violationCode: "V06-RISK-TOL-EXCEEDED",
    severity: "High",
    solicitationId: "sol-002",
    customerId: "cust-002",
    customerName: "鈴木 美咲",
    instrumentId: "inst-005",
    instrumentName: "日経225先物",
    ruleId: "V-M1-06",
    ruleName: "リスク許容度超過商品の勧誘",
    legalBasis: "金商法第40条（リスク許容度超過）",
    requiredAction: "ActionRequireManagerApproval",
    detectedAt: "2026-03-05T14:08:00Z",
    resolvedAt: null,
    status: "Open",
    alertId: null,
  },
  // sol-004 山田花子 × ビットコイン現物ETF（全未経験・低資産・説明なし）
  {
    id: "vio-006",
    violationId: "VIO-20260315-001",
    violationCode: "V10-CRYPTO-UNSUITABLE",
    severity: "Critical",
    solicitationId: "sol-004",
    customerId: "cust-004",
    customerName: "山田 花子",
    instrumentId: "inst-008",
    instrumentName: "ビットコイン現物ETF",
    ruleId: "V-M1-10",
    ruleName: "暗号資産×未経験×低資産（改正金商法）",
    legalBasis: "改正金商法（暗号資産規制）/ 金商法第40条",
    requiredAction: "ActionBlockSolicitation",
    detectedAt: "2026-03-15T11:05:00Z",
    resolvedAt: null,
    status: "Open",
    alertId: "alt-004",
  },
  {
    id: "vio-007",
    violationId: "VIO-20260315-002",
    violationCode: "V08-NO-EXPLANATION-RECORD",
    severity: "High",
    solicitationId: "sol-004",
    customerId: "cust-004",
    customerName: "山田 花子",
    instrumentId: "inst-008",
    instrumentName: "ビットコイン現物ETF",
    ruleId: "V-M2-01",
    ruleName: "説明記録なし勧誘（説明義務違反）",
    legalBasis: "金商法第40条の2 / 第37条の3",
    requiredAction: "ActionRequireExplanationRecord",
    detectedAt: "2026-03-15T11:05:00Z",
    resolvedAt: null,
    status: "Open",
    alertId: "alt-005",
  },
  // sol-005 伊藤修二 × EB債（76歳・元本保全重視・複雑商品）
  {
    id: "vio-008",
    violationId: "VIO-20260320-001",
    violationCode: "V04-ELDERLY-COMPLEX-INSTRUMENT",
    severity: "High",
    solicitationId: "sol-005",
    customerId: "cust-005",
    customerName: "伊藤 修二",
    instrumentId: "inst-007",
    instrumentName: "EB債（他社株転換可能債）",
    ruleId: "V-M1-04",
    ruleName: "高齢者への複雑商品勧誘（内閣府令117条）",
    legalBasis: "内閣府令117条（高齢顧客への勧誘）",
    requiredAction: "ActionRequireElderlyProtocolCheck",
    detectedAt: "2026-03-20T13:11:00Z",
    resolvedAt: null,
    status: "InReview",
    alertId: null,
  },
  {
    id: "vio-009",
    violationId: "VIO-20260320-002",
    violationCode: "V03-OBJECTIVE-MISMATCH",
    severity: "High",
    solicitationId: "sol-005",
    customerId: "cust-005",
    customerName: "伊藤 修二",
    instrumentId: "inst-007",
    instrumentName: "EB債（他社株転換可能債）",
    ruleId: "V-M1-03",
    ruleName: "元本保全重視者への元本毀損リスク商品勧誘",
    legalBasis: "金商法第40条（投資目的不整合）",
    requiredAction: "ActionRequireReConfirmation",
    detectedAt: "2026-03-20T13:11:00Z",
    resolvedAt: null,
    status: "Open",
    alertId: null,
  },
  // sol-019 田中義雄 × EB債（再勧誘）
  {
    id: "vio-010",
    violationId: "VIO-20260501-001",
    violationCode: "V04-ELDERLY-COMPLEX-INSTRUMENT",
    severity: "High",
    solicitationId: "sol-019",
    customerId: "cust-001",
    customerName: "田中 義雄",
    instrumentId: "inst-007",
    instrumentName: "EB債（他社株転換可能債）",
    ruleId: "V-M1-04",
    ruleName: "高齢者への複雑商品勧誘（内閣府令117条）",
    legalBasis: "内閣府令117条（高齢顧客への勧誘）",
    requiredAction: "ActionRequireElderlyProtocolCheck",
    detectedAt: "2026-05-01T10:08:00Z",
    resolvedAt: null,
    status: "Open",
    alertId: null,
  },
  {
    id: "vio-011",
    violationId: "VIO-20260501-002",
    violationCode: "V08-NO-EXPLANATION-RECORD",
    severity: "High",
    solicitationId: "sol-019",
    customerId: "cust-001",
    customerName: "田中 義雄",
    instrumentId: "inst-007",
    instrumentName: "EB債（他社株転換可能債）",
    ruleId: "V-M2-01",
    ruleName: "説明記録なし勧誘（説明義務違反）",
    legalBasis: "金商法第40条の2 / 第37条の3",
    requiredAction: "ActionRequireExplanationRecord",
    detectedAt: "2026-05-01T10:08:00Z",
    resolvedAt: null,
    status: "Open",
    alertId: null,
  },
  // sol-020 鈴木美咲 × 外国株式ETF（リスク許容度超過）
  {
    id: "vio-012",
    violationId: "VIO-20260510-001",
    violationCode: "V06-RISK-TOL-EXCEEDED",
    severity: "Medium",
    solicitationId: "sol-020",
    customerId: "cust-002",
    customerName: "鈴木 美咲",
    instrumentId: "inst-004",
    instrumentName: "外国株式ETF",
    ruleId: "V-M1-06",
    ruleName: "リスク許容度超過商品の勧誘",
    legalBasis: "金商法第40条（リスク許容度超過）",
    requiredAction: "ActionRequireManagerApproval",
    detectedAt: "2026-05-10T14:06:00Z",
    resolvedAt: null,
    status: "Open",
    alertId: null,
  },
];

for (const v of initViolations) {
  violationStore.set(v.id, v);
}

// ── Demo alerts ───────────────────────────────────────────────────────────────
const initAlerts: Alert[] = [
  {
    id: "alt-001",
    alertId: "ALT-20260301-001",
    alertType: "ComplianceViolation",
    severity: "Critical",
    violationId: "vio-001",
    customerId: "cust-001",
    customerName: "田中 義雄",
    message: "【最重大】76歳・低資産顧客への日経225先物勧誘（V-05）。即時エスカレーション必要。",
    createdAt: "2026-03-01T10:12:00Z",
    assignedTo: "田村コンプライアンス部長",
    status: "Open",
  },
  {
    id: "alt-002",
    alertId: "ALT-20260301-002",
    alertType: "ComplianceViolation",
    severity: "Critical",
    violationId: "vio-002",
    customerId: "cust-001",
    customerName: "田中 義雄",
    message: "デリバティブ未経験顧客への最高リスク商品勧誘（V-01）。勧誘停止措置を実施してください。",
    createdAt: "2026-03-01T10:12:00Z",
    assignedTo: null,
    status: "Open",
  },
  {
    id: "alt-003",
    alertId: "ALT-20260305-001",
    alertType: "ComplianceViolation",
    severity: "Critical",
    violationId: "vio-004",
    customerId: "cust-002",
    customerName: "鈴木 美咲",
    message: "デリバティブ未経験顧客（鈴木美咲）への日経225先物勧誘（V-01）。要確認。",
    createdAt: "2026-03-05T14:08:00Z",
    assignedTo: null,
    status: "Open",
  },
  {
    id: "alt-004",
    alertId: "ALT-20260315-001",
    alertType: "ComplianceViolation",
    severity: "Critical",
    violationId: "vio-006",
    customerId: "cust-004",
    customerName: "山田 花子",
    message: "【改正金商法】暗号資産×未経験×低資産の不適合勧誘（V-10）。勧誘停止・報告書提出を。",
    createdAt: "2026-03-15T11:05:00Z",
    assignedTo: "田村コンプライアンス部長",
    status: "Open",
  },
  {
    id: "alt-005",
    alertId: "ALT-20260315-002",
    alertType: "ComplianceViolation",
    severity: "High",
    violationId: "vio-007",
    customerId: "cust-004",
    customerName: "山田 花子",
    message: "説明記録なし勧誘（V-08）。第40条の2・第37条の3 違反。説明記録の作成・保存を即時実施してください。",
    createdAt: "2026-03-15T11:05:00Z",
    assignedTo: null,
    status: "Open",
  },
];

for (const a of initAlerts) {
  alertStore.set(a.id, a);
}

// ── ExplanationRecord (M2 説明義務 — fsa:ExplanationRecord) ──────────────────
// 新規: M2固有エンティティ。SolicitationRecordと1:1対応の説明実施記録。
// Customer / Instrument / SolicitationRecord / Violation は M1ストアを共用。
export type ExplanationRecord = {
  id: string;
  explanationId: string;
  solicitationId: string;       // → SolicitationRecord.id
  customerId: string;
  customerName: string;
  instrumentId: string;
  instrumentName: string;
  explanationDate: string;
  explanationLevel: "ExplanationStandard" | "ExplanationEnhanced";
  staffId: string;
  comprehensionConfirmed: boolean;  // 理解度確認済（内閣府令117条）
  documentDelivered: boolean;       // 第37条の3 書面交付済
  deliveryMethod: string;           // InPerson / Phone / Online / Written
  notes: string | null;
  createdAt: string;
};

export const explanationRecordStore = new Map<string, ExplanationRecord>();

const initExplanationRecords: ExplanationRecord[] = [
  // sol-002: 鈴木美咲 × 日経225先物 — KnowledgeLow × Standard → V-09対象
  {
    id: "exp-001", explanationId: "EXP-20260305-001",
    solicitationId: "sol-002", customerId: "cust-002", customerName: "鈴木 美咲",
    instrumentId: "inst-005", instrumentName: "日経225先物",
    explanationDate: "2026-03-05", explanationLevel: "ExplanationStandard",
    staffId: "REP-002", comprehensionConfirmed: false, documentDelivered: true,
    deliveryMethod: "Phone",
    notes: "電話説明。顧客の理解度確認が不十分。拡充説明（Enhanced）への格上げが必要。",
    createdAt: "2026-03-05T14:30:00Z",
  },
  // sol-003: 佐藤健一 × 外国株式ETF — 適合・記録完備
  {
    id: "exp-002", explanationId: "EXP-20260310-001",
    solicitationId: "sol-003", customerId: "cust-003", customerName: "佐藤 健一",
    instrumentId: "inst-004", instrumentName: "外国株式ETF",
    explanationDate: "2026-03-10", explanationLevel: "ExplanationStandard",
    staffId: "REP-001", comprehensionConfirmed: true, documentDelivered: true,
    deliveryMethod: "Online", notes: null,
    createdAt: "2026-03-10T09:30:00Z",
  },
  // sol-005: 伊藤修二 × EB債 — 高齢×元本保全×Standard → 不十分（内閣府令117条）
  {
    id: "exp-003", explanationId: "EXP-20260320-001",
    solicitationId: "sol-005", customerId: "cust-005", customerName: "伊藤 修二",
    instrumentId: "inst-007", instrumentName: "EB債（他社株転換可能債）",
    explanationDate: "2026-03-20", explanationLevel: "ExplanationStandard",
    staffId: "REP-002", comprehensionConfirmed: false, documentDelivered: true,
    deliveryMethod: "InPerson",
    notes: "76歳高齢顧客。内閣府令117条に基づく追加確認が必要だが未実施。拡充説明要。",
    createdAt: "2026-03-20T13:30:00Z",
  },
  // sol-006: 渡辺智子 × 為替オプション — プロ投資家・Enhanced・完備
  {
    id: "exp-004", explanationId: "EXP-20260325-001",
    solicitationId: "sol-006", customerId: "cust-006", customerName: "渡辺 智子",
    instrumentId: "inst-006", instrumentName: "為替オプション",
    explanationDate: "2026-03-25", explanationLevel: "ExplanationEnhanced",
    staffId: "REP-001", comprehensionConfirmed: true, documentDelivered: true,
    deliveryMethod: "Phone", notes: "特定投資家。拡充説明済み・理解度確認完了。",
    createdAt: "2026-03-25T15:30:00Z",
  },
  // sol-020: 鈴木美咲 × 外国株式ETF — Standard・理解確認OK
  {
    id: "exp-005", explanationId: "EXP-20260510-001",
    solicitationId: "sol-020", customerId: "cust-002", customerName: "鈴木 美咲",
    instrumentId: "inst-004", instrumentName: "外国株式ETF",
    explanationDate: "2026-05-10", explanationLevel: "ExplanationStandard",
    staffId: "REP-002", comprehensionConfirmed: true, documentDelivered: true,
    deliveryMethod: "Phone", notes: null,
    createdAt: "2026-05-10T14:30:00Z",
  },
  // sol-022: 渡辺智子 × 為替オプション — Enhanced・最近
  {
    id: "exp-006", explanationId: "EXP-20260525-001",
    solicitationId: "sol-022", customerId: "cust-006", customerName: "渡辺 智子",
    instrumentId: "inst-006", instrumentName: "為替オプション",
    explanationDate: "2026-05-25", explanationLevel: "ExplanationEnhanced",
    staffId: "REP-003", comprehensionConfirmed: true, documentDelivered: true,
    deliveryMethod: "Phone", notes: "定期顧客。Enhanced説明・書面交付済み。",
    createdAt: "2026-05-25T11:30:00Z",
  },
  // sol-024: 渡辺智子 × 外国株式ETF — Enhanced・最新
  {
    id: "exp-007", explanationId: "EXP-20260601-001",
    solicitationId: "sol-024", customerId: "cust-006", customerName: "渡辺 智子",
    instrumentId: "inst-004", instrumentName: "外国株式ETF",
    explanationDate: "2026-06-01", explanationLevel: "ExplanationEnhanced",
    staffId: "REP-002", comprehensionConfirmed: true, documentDelivered: true,
    deliveryMethod: "InPerson", notes: null,
    createdAt: "2026-06-01T09:30:00Z",
  },
];

for (const e of initExplanationRecords) {
  explanationRecordStore.set(e.id, e);
}

// V-09デモ用: KnowledgeLow × 複雑商品 × ExplanationStandard → EnhancedExplanationRequired
const sol025: SolicitationRecord = {
  id: "sol-025", solicitationId: "SOL-20260603-001",
  customerId: "cust-002", customerName: "鈴木 美咲",
  instrumentId: "inst-012", instrumentName: "仕組債（株価連動等）",
  solicitationDate: "2026-06-03", channel: "InPerson", salesRepId: "REP-001",
  status: "ViolationDetected", hasExplanationRecord: true,
  explanationLevel: "ExplanationStandard", assessmentId: "asmnt-025",
  violationIds: ["vio-013"], createdAt: "2026-06-03T10:00:00Z",
};
const exp008: ExplanationRecord = {
  id: "exp-008", explanationId: "EXP-20260603-001",
  solicitationId: "sol-025", customerId: "cust-002", customerName: "鈴木 美咲",
  instrumentId: "inst-012", instrumentName: "仕組債（株価連動等）",
  explanationDate: "2026-06-03", explanationLevel: "ExplanationStandard",
  staffId: "REP-001", comprehensionConfirmed: false, documentDelivered: true,
  deliveryMethod: "InPerson",
  notes: "KnowledgeLow顧客への複雑商品勧誘。標準説明のみ実施。拡充説明（Enhanced）への格上げ必要。",
  createdAt: "2026-06-03T10:30:00Z",
};
const vio013: Violation = {
  id: "vio-013", violationId: "VIO-20260603-001",
  violationCode: "V09-EXPLANATION-INSUFFICIENT", severity: "Medium",
  solicitationId: "sol-025", customerId: "cust-002", customerName: "鈴木 美咲",
  instrumentId: "inst-012", instrumentName: "仕組債（株価連動等）",
  ruleId: "V-M2-02", ruleName: "低知識顧客×複雑商品への不十分な説明",
  legalBasis: "金商法第40条の2 / 内閣府令117条（理解度確認）",
  requiredAction: "ActionUpgradeExplanation",
  detectedAt: "2026-06-03T10:12:00Z", resolvedAt: null, status: "Open", alertId: null,
};
solicitationStore.set(sol025.id, sol025);
explanationRecordStore.set(exp008.id, exp008);
violationStore.set(vio013.id, vio013);

// Rule fire counters
export const ruleFireCountStore = new Map<string, number>([
  ["I-M1-01", 4],
  ["I-M1-02", 3],
  ["I-M1-03", 4],
  ["I-M1-04", 3],
  ["I-M1-05", 6],
  ["I-M1-06", 5],
  ["V-M1-01", 3],
  ["V-M1-02", 2],
  ["V-M1-03", 2],
  ["V-M1-04", 4],
  ["V-M1-05", 1],
  ["V-M1-06", 2],
  ["V-M1-07", 1],
  ["V-M2-01", 2],
  ["V-M2-02", 1],
  ["V-M2-04", 0],
  ["V-M1-10", 1],
]);
