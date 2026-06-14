/**
 * Neo4j FIBO Ontology Seed
 *
 * Implements the full FIEA M1 Suitability Principle knowledge graph:
 *   - Schema constraints + indexes (Section 5.1.1 of spec)
 *   - :FiboClass nodes  (FIBO ontology mapping)
 *   - :SwrlRule nodes   (16 rules: I-01~I-06, V-01~V-10)
 *   - :CustomerAccountHolder + :BrokerageAccount nodes
 *   - :FinancialInstrument nodes + MAPS_TO :FiboClass
 *   - :SolicitationRecord + :ExplanationRecord nodes
 *   - SWRL inference → :SuitabilityAssessment, :SuitabilityViolation, :ComplianceAlert
 *   - All relationships per spec Section 5.1.2
 */

import { runCypher, isNeo4jConnected } from "./neo4j";
import { logger } from "./logger";
import {
  fiboClasses,
  swrlRules,
  customers,
  instruments,
  initRiskProfiles,
  corporateCustomers,
} from "./seed-data";

// ── Inference helpers (mirrors inference-engine.ts logic) ──────────────────────

function getCustomerIntermediateClasses(c: (typeof customers)[number]): string[] {
  const cls: string[] = [];

  if (c.ageBand === "Age75Plus") cls.push("ElderlyCustomerAccountHolder");
  if (c.financialAssetBand === "AssetLt3M") cls.push("LowAssetAccountHolder");

  const hasDeriveExp = c.experienceBands.some(
    (e) =>
      (e.category === "CatDerivative" ||
        e.category === "CatStructured" ||
        e.category === "CatCrypto") &&
      e.band !== "ExpNone"
  );
  if (!hasDeriveExp) cls.push("LowDerivativeExperienceAccountHolder");

  if (
    (c.riskToleranceBand === "RiskTolNone" && c.investmentObjective === "ObjPreserve") ||
    (c.riskToleranceBand === "RiskTolLow" && c.investmentObjective === "ObjStable")
  ) {
    cls.push("CapitalPreservationAccountHolder");
  }

  return cls;
}

function getInstrumentIntermediateClasses(p: (typeof instruments)[number]): string[] {
  const cls: string[] = [];
  if (p.riskGrade >= 4) cls.push("HighRiskInstrument");
  if (p.riskGrade === 5) cls.push("UltraHighRiskInstrument");
  if (p.complexityLevel === "Complex") cls.push("ComplexFinancialInstrument");
  if (p.instrumentCategory === "Crypto") cls.push("CryptoAssetInstrument");
  return cls;
}

const maxGradeByTolerance: Record<string, number> = {
  RiskTolNone: 1,
  RiskTolLow: 2,
  RiskTolMedium: 3,
  RiskTolHigh: 5,
};

type ViolationSpec = {
  violationId: string;
  ruleId: string;
  violationCode: string;
  severity: "Medium" | "High" | "Critical";
  legalBasis: string;
  requiredAction: string;
  generateAlert: boolean;
};

function checkVRules(
  c: (typeof customers)[number],
  p: (typeof instruments)[number],
  hasExplanationRecord: boolean,
  explanationLevel: string | null,
  customerClasses: string[],
  instrumentClasses: string[]
): ViolationSpec[] {
  const cc = new Set(customerClasses);
  const ic = new Set(instrumentClasses);
  const specs: ViolationSpec[] = [];
  let idx = 1;

  const make = (
    ruleId: string,
    violationCode: string,
    severity: "Medium" | "High" | "Critical",
    legalBasis: string,
    requiredAction: string,
    generateAlert: boolean
  ): ViolationSpec => ({
    violationId: `VIO-SEED-${ruleId.replace("-", "")}-${String(idx++).padStart(3, "0")}`,
    ruleId,
    violationCode,
    severity,
    legalBasis,
    requiredAction,
    generateAlert,
  });

  // V-01
  if (cc.has("LowDerivativeExperienceAccountHolder") && ic.has("UltraHighRiskInstrument")) {
    specs.push(make("V-01", "V01-ULTRA-RISK-NO-EXP", "Critical", "金商法第40条 / 内閣府令117条1号", "ActionBlockSolicitation", true));
  }
  // V-02
  if (cc.has("LowAssetAccountHolder") && ic.has("HighRiskInstrument")) {
    specs.push(make("V-02", "V02-HIGH-RISK-LOW-ASSET", "High", "金商法第40条（資産状況不適合）", "ActionRequireManagerApproval", false));
  }
  // V-03
  if (cc.has("CapitalPreservationAccountHolder") && ic.has("HighRiskInstrument")) {
    specs.push(make("V-03", "V03-OBJECTIVE-MISMATCH", "High", "金商法第40条（投資目的不整合）", "ActionRequireReConfirmation", false));
  }
  // V-04
  if (cc.has("ElderlyCustomerAccountHolder") && ic.has("ComplexFinancialInstrument")) {
    specs.push(make("V-04", "V04-ELDERLY-COMPLEX-INSTRUMENT", "High", "内閣府令117条（高齢顧客への勧誘）", "ActionRequireElderlyProtocolCheck", false));
  }
  // V-05
  if (cc.has("ElderlyCustomerAccountHolder") && cc.has("LowAssetAccountHolder") && ic.has("UltraHighRiskInstrument")) {
    specs.push(make("V-05", "V05-COMPOUND-CRITICAL", "Critical", "金商法第40条 + 内閣府令117条 複合適用", "ActionImmediateEscalation", true));
  }
  // V-06
  const maxGrade = maxGradeByTolerance[c.riskToleranceBand] ?? 5;
  if (p.riskGrade > maxGrade) {
    specs.push(make("V-06", "V06-RISK-TOL-EXCEEDED", "High", "金商法第40条（リスク許容度超過）", "ActionRequireManagerApproval", false));
  }
  // V-07
  if (c.liquidityNeed === "LiqNeedHigh" && p.liquidityLevel === "LiqLow") {
    specs.push(make("V-07", "V07-LIQUIDITY-MISMATCH", "Medium", "金商法第40条（流動性不整合）", "ActionRequireReConfirmation", false));
  }
  // V-08
  if (!hasExplanationRecord) {
    specs.push(make("V-08", "V08-NO-EXPLANATION-RECORD", "High", "金商法第40条の2 / 第37条の3", "ActionRequireExplanationRecord", false));
  }
  // V-09
  if (
    c.knowledgeLevel === "KnowledgeLow" &&
    ic.has("ComplexFinancialInstrument") &&
    hasExplanationRecord &&
    explanationLevel === "ExplanationStandard"
  ) {
    specs.push(make("V-09", "V09-EXPLANATION-INSUFFICIENT", "Medium", "金商法第40条の2 / 内閣府令117条（理解度確認）", "ActionUpgradeExplanation", false));
  }
  // V-10
  if (ic.has("CryptoAssetInstrument") && cc.has("LowDerivativeExperienceAccountHolder") && cc.has("LowAssetAccountHolder")) {
    specs.push(make("V-10", "V10-CRYPTO-UNSUITABLE", "Critical", "改正金商法（暗号資産規制）/ 金商法第40条", "ActionBlockSolicitation", true));
  }

  return specs;
}

// ── Seed data ─────────────────────────────────────────────────────────────────

const SEED_SOLICITATIONS = [
  { id: "sol-001", solicitationId: "SOL-20260301-001", customerId: "cust-001", instrumentId: "inst-005", solicitationDate: "2026-03-01", channel: "InPerson", salesRepId: "REP-001", hasExplanationRecord: false, explanationLevel: null as string | null, createdAt: "2026-03-01T10:00:00Z" },
  { id: "sol-002", solicitationId: "SOL-20260305-001", customerId: "cust-002", instrumentId: "inst-005", solicitationDate: "2026-03-05", channel: "Phone",    salesRepId: "REP-002", hasExplanationRecord: true,  explanationLevel: "ExplanationStandard", createdAt: "2026-03-05T14:00:00Z" },
  { id: "sol-003", solicitationId: "SOL-20260310-001", customerId: "cust-003", instrumentId: "inst-004", solicitationDate: "2026-03-10", channel: "Online",   salesRepId: "REP-001", hasExplanationRecord: true,  explanationLevel: "ExplanationStandard", createdAt: "2026-03-10T09:00:00Z" },
  { id: "sol-004", solicitationId: "SOL-20260315-001", customerId: "cust-004", instrumentId: "inst-008", solicitationDate: "2026-03-15", channel: "Online",   salesRepId: "REP-003", hasExplanationRecord: false, explanationLevel: null,                  createdAt: "2026-03-15T11:00:00Z" },
  { id: "sol-005", solicitationId: "SOL-20260320-001", customerId: "cust-005", instrumentId: "inst-007", solicitationDate: "2026-03-20", channel: "InPerson", salesRepId: "REP-002", hasExplanationRecord: true,  explanationLevel: "ExplanationStandard", createdAt: "2026-03-20T13:00:00Z" },
  { id: "sol-006", solicitationId: "SOL-20260325-001", customerId: "cust-006", instrumentId: "inst-006", solicitationDate: "2026-03-25", channel: "Phone",    salesRepId: "REP-001", hasExplanationRecord: true,  explanationLevel: "ExplanationEnhanced", createdAt: "2026-03-25T15:00:00Z" },
];

// ── Schema setup ──────────────────────────────────────────────────────────────

async function createSchema(): Promise<void> {
  const constraints = [
    // Unique constraints
    `CREATE CONSTRAINT cah_id IF NOT EXISTS FOR (n:CustomerAccountHolder) REQUIRE n.customerId IS UNIQUE`,
    `CREATE CONSTRAINT fi_id  IF NOT EXISTS FOR (n:FinancialInstrument)   REQUIRE n.instrumentId IS UNIQUE`,
    `CREATE CONSTRAINT sol_id IF NOT EXISTS FOR (n:SolicitationRecord)    REQUIRE n.solicitationId IS UNIQUE`,
    `CREATE CONSTRAINT ass_id IF NOT EXISTS FOR (n:SuitabilityAssessment) REQUIRE n.assessmentId IS UNIQUE`,
    `CREATE CONSTRAINT vio_id IF NOT EXISTS FOR (n:SuitabilityViolation)  REQUIRE n.violationId IS UNIQUE`,
    `CREATE CONSTRAINT exp_id IF NOT EXISTS FOR (n:ExplanationRecord)     REQUIRE n.explanationId IS UNIQUE`,
    `CREATE CONSTRAINT alt_id IF NOT EXISTS FOR (n:ComplianceAlert)       REQUIRE n.alertId IS UNIQUE`,
    `CREATE CONSTRAINT fibo_uri IF NOT EXISTS FOR (n:FiboClass)           REQUIRE n.fiboUri IS UNIQUE`,
    `CREATE CONSTRAINT rule_id IF NOT EXISTS FOR (n:SwrlRule)             REQUIRE n.ruleId IS UNIQUE`,
    `CREATE CONSTRAINT acct_id IF NOT EXISTS FOR (n:BrokerageAccount)     REQUIRE n.accountId IS UNIQUE`,
    `CREATE CONSTRAINT prp_id  IF NOT EXISTS FOR (n:ProductRiskProfile)   REQUIRE n.instrumentId IS UNIQUE`,
  ];

  const indexes = [
    `CREATE INDEX cah_bands IF NOT EXISTS FOR (n:CustomerAccountHolder) ON (n.ageBand, n.riskToleranceBand)`,
    `CREATE INDEX fi_risk   IF NOT EXISTS FOR (n:FinancialInstrument)   ON (n.riskGrade, n.instrumentCategory)`,
    `CREATE INDEX sol_date  IF NOT EXISTS FOR (n:SolicitationRecord)    ON (n.solicitationDate)`,
    `CREATE INDEX ass_res   IF NOT EXISTS FOR (n:SuitabilityAssessment) ON (n.result)`,
    `CREATE INDEX vio_sev   IF NOT EXISTS FOR (n:SuitabilityViolation)  ON (n.violationCode, n.severity)`,
    `CREATE INDEX alt_stat  IF NOT EXISTS FOR (n:ComplianceAlert)       ON (n.status)`,
    `CREATE INDEX prp_risk  IF NOT EXISTS FOR (n:ProductRiskProfile)    ON (n.rawRiskScore, n.minRiskTolerance)`,
  ];

  for (const c of constraints) {
    try { await runCypher(c); } catch (_) { /* already exists */ }
  }
  for (const i of indexes) {
    try { await runCypher(i); } catch (_) { /* already exists */ }
  }
  logger.info("Neo4j schema constraints + indexes created");
}

// ── FiboClass nodes ───────────────────────────────────────────────────────────

async function seedFiboClasses(): Promise<void> {
  for (const fc of fiboClasses) {
    await runCypher(
      `MERGE (n:FiboClass {fiboUri: $fiboUri})
       ON CREATE SET
         n.localName     = $localName,
         n.japaneseLabel = $japaneseLabel,
         n.englishLabel  = $englishLabel,
         n.fiboModule    = $fiboModule,
         n.usageType     = $usageType,
         n.definition    = $definition,
         n.m1Usage       = $m1Usage
       ON MATCH SET
         n.localName     = $localName,
         n.japaneseLabel = $japaneseLabel,
         n.englishLabel  = $englishLabel,
         n.fiboModule    = $fiboModule,
         n.usageType     = $usageType,
         n.definition    = $definition,
         n.m1Usage       = $m1Usage`,
      {
        fiboUri:       fc.fiboUri,
        localName:     fc.localName,
        japaneseLabel: fc.japaneseLabel,
        englishLabel:  fc.englishLabel,
        fiboModule:    fc.fiboModule,
        usageType:     fc.usageType,
        definition:    fc.definition,
        m1Usage:       fc.m1Usage,
      }
    );
  }
  logger.info({ count: fiboClasses.length }, "FiboClass nodes seeded");
}

// ── FIBO subClassOf hierarchy (as relationships between FiboClass nodes) ──────

async function seedFiboHierarchy(): Promise<void> {
  const hierarchy: Array<{ child: string; parent: string }> = [
    { child: "ElderlyCustomerAccountHolder", parent: "CustomerAccountHolder" },
    { child: "HighRiskInstrument",           parent: "FinancialInstrument"   },
    { child: "UltraHighRiskInstrument",      parent: "HighRiskInstrument"    },
    { child: "ComplexFinancialInstrument",   parent: "FinancialInstrument"   },
    { child: "CryptoAssetInstrument",        parent: "FinancialInstrument"   },
    { child: "SolicitationRecord",           parent: "FinancialInstrument"   }, // via fibo-fbc-pas-fpas:Offering
    { child: "Security",                     parent: "FinancialInstrument"   },
    { child: "DerivativeInstrument",         parent: "FinancialInstrument"   },
  ];
  for (const h of hierarchy) {
    await runCypher(
      `MATCH (child:FiboClass {localName: $child})
       MATCH (parent:FiboClass {localName: $parent})
       MERGE (child)-[:SUB_CLASS_OF]->(parent)`,
      h
    );
  }
  logger.info("FiboClass SUB_CLASS_OF hierarchy seeded");
}

// ── SwrlRule nodes ────────────────────────────────────────────────────────────

async function seedSwrlRules(): Promise<void> {
  for (const r of swrlRules) {
    await runCypher(
      `MERGE (n:SwrlRule {ruleId: $ruleId})
       ON CREATE SET
         n.ruleType        = $ruleType,
         n.ruleName        = $ruleName,
         n.description     = $description,
         n.legalBasis      = $legalBasis,
         n.ruleBody        = $ruleBody,
         n.ruleHead        = $ruleHead,
         n.triggerCondition= $triggerCondition,
         n.inferenceResult = $inferenceResult,
         n.severity        = $severity,
         n.requiredAction  = $requiredAction,
         n.fiboReferences  = $fiboReferences,
         n.fireCount       = 0
       ON MATCH SET
         n.ruleType        = $ruleType,
         n.ruleName        = $ruleName,
         n.severity        = $severity,
         n.requiredAction  = $requiredAction`,
      {
        ruleId:          r.ruleId,
        ruleType:        r.ruleType,
        ruleName:        r.ruleName,
        description:     r.description,
        legalBasis:      r.legalBasis,
        ruleBody:        r.ruleBody,
        ruleHead:        r.ruleHead,
        triggerCondition:r.triggerCondition,
        inferenceResult: r.inferenceResult,
        severity:        r.severity,
        requiredAction:  r.requiredAction ?? "",
        fiboReferences:  r.fiboReferences,
      }
    );

    // Link rule to FIBO classes it references
    for (const ref of r.fiboReferences) {
      const localName = ref.split(":")[1] ?? ref;
      await runCypher(
        `MATCH (rule:SwrlRule {ruleId: $ruleId})
         MATCH (fc:FiboClass {localName: $localName})
         MERGE (rule)-[:REFERENCES_FIBO]->(fc)`,
        { ruleId: r.ruleId, localName }
      );
    }
  }
  logger.info({ count: swrlRules.length }, "SwrlRule nodes seeded");
}

// ── CustomerAccountHolder + BrokerageAccount nodes ────────────────────────────

async function seedCustomers(): Promise<void> {
  for (const c of customers) {
    // CustomerAccountHolder node
    await runCypher(
      `MERGE (n:CustomerAccountHolder {customerId: $customerId})
       ON CREATE SET
         n.name                = $name,
         n.ageBand             = $ageBand,
         n.financialAssetBand  = $financialAssetBand,
         n.knowledgeLevel      = $knowledgeLevel,
         n.riskToleranceBand   = $riskToleranceBand,
         n.investmentObjective = $investmentObjective,
         n.liquidityNeed       = $liquidityNeed,
         n.investmentHorizon   = $investmentHorizon,
         n.isProfessional      = $isProfessional,
         n.intermediateClasses = $intermediateClasses,
         n.createdAt           = $createdAt
       ON MATCH SET
         n.name                = $name,
         n.ageBand             = $ageBand,
         n.financialAssetBand  = $financialAssetBand,
         n.knowledgeLevel      = $knowledgeLevel,
         n.riskToleranceBand   = $riskToleranceBand,
         n.investmentObjective = $investmentObjective,
         n.liquidityNeed       = $liquidityNeed,
         n.investmentHorizon   = $investmentHorizon,
         n.isProfessional      = $isProfessional,
         n.intermediateClasses = $intermediateClasses`,
      {
        customerId:          c.customerId,
        name:                c.name,
        ageBand:             c.ageBand,
        financialAssetBand:  c.financialAssetBand,
        knowledgeLevel:      c.knowledgeLevel,
        riskToleranceBand:   c.riskToleranceBand,
        investmentObjective: c.investmentObjective,
        liquidityNeed:       c.liquidityNeed,
        investmentHorizon:   c.investmentHorizon,
        isProfessional:      c.isProfessional,
        intermediateClasses: getCustomerIntermediateClasses(c),
        createdAt:           c.createdAt,
      }
    );

    // BrokerageAccount node + HOLDS_ACCOUNT relationship
    const accountId = `ACC-${c.customerId}`;
    await runCypher(
      `MERGE (a:BrokerageAccount {accountId: $accountId})
       ON CREATE SET
         a.customerId = $customerId,
         a.openedAt   = $openedAt,
         a.status     = 'Active'`,
      { accountId, customerId: c.customerId, openedAt: c.createdAt }
    );
    await runCypher(
      `MATCH (c:CustomerAccountHolder {customerId: $customerId})
       MATCH (a:BrokerageAccount {accountId: $accountId})
       MERGE (c)-[:HOLDS_ACCOUNT {openedAt: $openedAt}]->(a)`,
      { customerId: c.customerId, accountId, openedAt: c.createdAt }
    );

    // MAPS_TO_FIBO: CustomerAccountHolder → FiboClass(CustomerAccountHolder)
    await runCypher(
      `MATCH (c:CustomerAccountHolder {customerId: $customerId})
       MATCH (fc:FiboClass {localName: 'CustomerAccountHolder'})
       MERGE (c)-[:MAPS_TO_FIBO {fiboUri: fc.fiboUri, mappingScore: 0.95}]->(fc)`,
      { customerId: c.customerId }
    );
  }
  logger.info({ count: customers.length }, "CustomerAccountHolder nodes seeded");
}

// ── FinancialInstrument nodes ─────────────────────────────────────────────────

async function seedInstruments(): Promise<void> {
  for (const p of instruments) {
    const iclasses = getInstrumentIntermediateClasses(p);

    await runCypher(
      `MERGE (n:FinancialInstrument {instrumentId: $instrumentId})
       ON CREATE SET
         n.instrumentName       = $instrumentName,
         n.instrumentCategory   = $instrumentCategory,
         n.riskGrade            = $riskGrade,
         n.complexityLevel      = $complexityLevel,
         n.liquidityLevel       = $liquidityLevel,
         n.maxLossRate          = $maxLossRate,
         n.requiresDerivativeExp= $requiresDerivativeExp,
         n.fiboClass            = $fiboClass,
         n.intermediateClasses  = $intermediateClasses,
         n.createdAt            = $createdAt
       ON MATCH SET
         n.instrumentName       = $instrumentName,
         n.instrumentCategory   = $instrumentCategory,
         n.riskGrade            = $riskGrade,
         n.complexityLevel      = $complexityLevel,
         n.liquidityLevel       = $liquidityLevel,
         n.maxLossRate          = $maxLossRate,
         n.requiresDerivativeExp= $requiresDerivativeExp,
         n.fiboClass            = $fiboClass,
         n.intermediateClasses  = $intermediateClasses`,
      {
        instrumentId:          p.instrumentId,
        instrumentName:        p.instrumentName,
        instrumentCategory:    p.instrumentCategory,
        riskGrade:             p.riskGrade,
        complexityLevel:       p.complexityLevel,
        liquidityLevel:        p.liquidityLevel,
        maxLossRate:           p.maxLossRate,
        requiresDerivativeExp: p.requiresDerivativeExp,
        fiboClass:             p.fiboClass,
        intermediateClasses:   iclasses,
        createdAt:             p.createdAt,
      }
    );

    // MAPS_TO -> FiboClass
    const localName = p.fiboClass.split(":")[1] ?? p.fiboClass;
    await runCypher(
      `MATCH (fi:FinancialInstrument {instrumentId: $instrumentId})
       MATCH (fc:FiboClass {localName: $localName})
       MERGE (fi)-[:MAPS_TO {fiboUri: fc.fiboUri, mappingScore: 0.9}]->(fc)`,
      { instrumentId: p.instrumentId, localName }
    );
  }
  logger.info({ count: instruments.length }, "FinancialInstrument nodes seeded");
}

// ── ProductRiskProfile nodes ──────────────────────────────────────────────────

async function seedProductRiskProfiles(): Promise<void> {
  // Map instrumentId (inst-001…) → instrumentId field (P-xxxxx) via instruments array
  const instMap = new Map(instruments.map((i) => [i.id, i.instrumentId]));

  for (const p of initRiskProfiles) {
    const displayId = instMap.get(p.instrumentId) ?? p.instrumentId;

    await runCypher(
      `MERGE (n:ProductRiskProfile {instrumentId: $instrumentId})
       ON CREATE SET
         n.displayId                        = $displayId,
         n.listingType                      = $listingType,
         n.marketType                       = $marketType,
         n.jurisdiction                     = $jurisdiction,
         n.marketVolatilityScore            = $marketVolatilityScore,
         n.capitalLossScore                 = $capitalLossScore,
         n.liquidityScore                   = $liquidityScore,
         n.creditScore                      = $creditScore,
         n.fxScore                          = $fxScore,
         n.complexityScore                  = $complexityScore,
         n.rawRiskScore                     = $rawRiskScore,
         n.manufacturerTargetInvestorCategory = $manufacturerTargetInvestorCategory,
         n.principalLossRisk                = $principalLossRisk,
         n.marginCallRisk                   = $marginCallRisk,
         n.explanationRequiredLevel         = $explanationRequiredLevel,
         n.lockupDays                       = $lockupDays,
         n.minRiskTolerance                 = $minRiskTolerance,
         n.minExperienceLevel               = $minExperienceLevel,
         n.suitabilityCriteria              = $suitabilityCriteria,
         n.warningRequired                  = $warningRequired,
         n.warningText                      = $warningText,
         n.updatedAt                        = $updatedAt
       ON MATCH SET
         n.displayId                        = $displayId,
         n.listingType                      = $listingType,
         n.marketType                       = $marketType,
         n.jurisdiction                     = $jurisdiction,
         n.marketVolatilityScore            = $marketVolatilityScore,
         n.capitalLossScore                 = $capitalLossScore,
         n.liquidityScore                   = $liquidityScore,
         n.creditScore                      = $creditScore,
         n.fxScore                          = $fxScore,
         n.complexityScore                  = $complexityScore,
         n.rawRiskScore                     = $rawRiskScore,
         n.manufacturerTargetInvestorCategory = $manufacturerTargetInvestorCategory,
         n.principalLossRisk                = $principalLossRisk,
         n.marginCallRisk                   = $marginCallRisk,
         n.explanationRequiredLevel         = $explanationRequiredLevel,
         n.lockupDays                       = $lockupDays,
         n.minRiskTolerance                 = $minRiskTolerance,
         n.minExperienceLevel               = $minExperienceLevel,
         n.suitabilityCriteria              = $suitabilityCriteria,
         n.warningRequired                  = $warningRequired,
         n.warningText                      = $warningText,
         n.updatedAt                        = $updatedAt`,
      {
        instrumentId:                      p.instrumentId,
        displayId,
        listingType:                       p.listingType,
        marketType:                        p.marketType,
        jurisdiction:                      p.jurisdiction,
        marketVolatilityScore:             p.marketVolatilityScore,
        capitalLossScore:                  p.capitalLossScore,
        liquidityScore:                    p.liquidityScore,
        creditScore:                       p.creditScore,
        fxScore:                           p.fxScore,
        complexityScore:                   p.complexityScore,
        rawRiskScore:                      p.rawRiskScore,
        manufacturerTargetInvestorCategory:p.manufacturerTargetInvestorCategory,
        principalLossRisk:                 p.principalLossRisk,
        marginCallRisk:                    p.marginCallRisk,
        explanationRequiredLevel:          p.explanationRequiredLevel,
        lockupDays:                        p.lockupDays ?? null,
        minRiskTolerance:                  p.minRiskTolerance,
        minExperienceLevel:                p.minExperienceLevel,
        suitabilityCriteria:               p.suitabilityCriteria,
        warningRequired:                   p.warningRequired,
        warningText:                       p.warningText ?? null,
        updatedAt:                         p.updatedAt,
      }
    );

    // FinancialInstrument -[:HAS_RISK_PROFILE]-> ProductRiskProfile
    await runCypher(
      `MATCH (fi:FinancialInstrument {instrumentId: $displayId})
       MATCH (rp:ProductRiskProfile  {instrumentId: $instrumentId})
       MERGE (fi)-[:HAS_RISK_PROFILE {linkedAt: $linkedAt}]->(rp)`,
      { displayId, instrumentId: p.instrumentId, linkedAt: p.updatedAt }
    );

    // ProductRiskProfile -[:GOVERNS_SUITABILITY_FOR]-> FiboClass(FinancialInstrument)
    await runCypher(
      `MATCH (rp:ProductRiskProfile {instrumentId: $instrumentId})
       MATCH (fc:FiboClass {localName: 'FinancialInstrument'})
       MERGE (rp)-[:GOVERNS_SUITABILITY_FOR]->(fc)`,
      { instrumentId: p.instrumentId }
    );
  }

  logger.info({ count: initRiskProfiles.length }, "ProductRiskProfile nodes seeded");
}

// ── SolicitationRecord + ExplanationRecord + SWRL inference ──────────────────

async function seedSolicitationsAndInference(): Promise<void> {
  const customerMap = new Map(customers.map((c) => [c.id, c]));
  const instrumentMap = new Map(instruments.map((p) => [p.id, p]));

  let totalViolations = 0;
  let totalAlerts = 0;

  for (const sol of SEED_SOLICITATIONS) {
    const cust = customerMap.get(sol.customerId);
    const inst = instrumentMap.get(sol.instrumentId);
    if (!cust || !inst) continue;

    const customerClasses = getCustomerIntermediateClasses(cust);
    const instrumentClasses = getInstrumentIntermediateClasses(inst);
    const violations = checkVRules(
      cust, inst,
      sol.hasExplanationRecord,
      sol.explanationLevel,
      customerClasses,
      instrumentClasses
    );

    const isCompliant = violations.length === 0;
    const assessmentId = `ASS-SEED-${sol.solicitationId.replace(/[^A-Z0-9]/g, "")}`;

    // SolicitationRecord
    await runCypher(
      `MERGE (s:SolicitationRecord {solicitationId: $solicitationId})
       ON CREATE SET
         s.solicitationDate = $solicitationDate,
         s.channel          = $channel,
         s.salesRepId       = $salesRepId,
         s.status           = $status,
         s.createdAt        = $createdAt
       ON MATCH SET
         s.solicitationDate = $solicitationDate,
         s.channel          = $channel,
         s.salesRepId       = $salesRepId,
         s.status           = $status`,
      {
        solicitationId:  sol.solicitationId,
        solicitationDate:sol.solicitationDate,
        channel:         sol.channel,
        salesRepId:      sol.salesRepId,
        status:          isCompliant ? "Compliant" : "Violation",
        createdAt:       sol.createdAt,
      }
    );

    // HAS_SOLICITATION_RECORD
    await runCypher(
      `MATCH (c:CustomerAccountHolder {customerId: $customerId})
       MATCH (s:SolicitationRecord {solicitationId: $solicitationId})
       MERGE (c)-[:HAS_SOLICITATION_RECORD {createdAt: $createdAt}]->(s)`,
      { customerId: cust.customerId, solicitationId: sol.solicitationId, createdAt: sol.createdAt }
    );

    // SOLICITS_INSTRUMENT
    await runCypher(
      `MATCH (s:SolicitationRecord {solicitationId: $solicitationId})
       MATCH (fi:FinancialInstrument {instrumentId: $instrumentId})
       MERGE (s)-[:SOLICITS_INSTRUMENT {recommendedAmount: 1000000.0, recommendedRatio: 0.1}]->(fi)`,
      { solicitationId: sol.solicitationId, instrumentId: inst.instrumentId }
    );

    // ExplanationRecord (if present)
    if (sol.hasExplanationRecord) {
      const explanationId = `EXP-SEED-${sol.solicitationId.replace(/[^A-Z0-9]/g, "")}`;
      await runCypher(
        `MERGE (e:ExplanationRecord {explanationId: $explanationId})
         ON CREATE SET
           e.explanationDate        = $explanationDate,
           e.explanationLevel       = $explanationLevel,
           e.staffId                = $staffId,
           e.comprehensionConfirmed = $comprehensionConfirmed`,
        {
          explanationId,
          explanationDate:        sol.solicitationDate,
          explanationLevel:       sol.explanationLevel ?? "ExplanationStandard",
          staffId:                sol.salesRepId,
          comprehensionConfirmed: sol.explanationLevel === "ExplanationEnhanced",
        }
      );
      await runCypher(
        `MATCH (s:SolicitationRecord {solicitationId: $solicitationId})
         MATCH (e:ExplanationRecord {explanationId: $explanationId})
         MERGE (s)-[:HAS_EXPLANATION_RECORD {deliveredAt: $deliveredAt}]->(e)`,
        { solicitationId: sol.solicitationId, explanationId: `EXP-SEED-${sol.solicitationId.replace(/[^A-Z0-9]/g, "")}`, deliveredAt: sol.solicitationDate }
      );
    }

    // SuitabilityAssessment
    const iRulesFired = [
      ...(customerClasses.includes("ElderlyCustomerAccountHolder")             ? ["I-01"] : []),
      ...(customerClasses.includes("LowAssetAccountHolder")                    ? ["I-02"] : []),
      ...(customerClasses.includes("LowDerivativeExperienceAccountHolder")     ? ["I-03"] : []),
      ...(customerClasses.includes("CapitalPreservationAccountHolder")         ? ["I-04"] : []),
      ...(instrumentClasses.includes("HighRiskInstrument")                     ? ["I-05"] : []),
      ...(instrumentClasses.includes("ComplexFinancialInstrument")             ? ["I-06"] : []),
    ];
    const vRulesFired = violations.map((v) => v.ruleId);
    const rulesFired = [...iRulesFired, ...vRulesFired];

    await runCypher(
      `MERGE (a:SuitabilityAssessment {assessmentId: $assessmentId})
       ON CREATE SET
         a.assessmentDate  = $assessmentDate,
         a.result          = $result,
         a.rulesFired      = $rulesFired,
         a.assessmentEngine= 'SWRL-M1-v1.0',
         a.customerClasses = $customerClasses,
         a.instrumentClasses = $instrumentClasses
       ON MATCH SET
         a.result     = $result,
         a.rulesFired = $rulesFired`,
      {
        assessmentId:       assessmentId,
        assessmentDate:     sol.solicitationDate,
        result:             isCompliant ? "Compliant" : "NonCompliant",
        rulesFired,
        customerClasses,
        instrumentClasses,
      }
    );

    // HAS_ASSESSMENT
    await runCypher(
      `MATCH (s:SolicitationRecord {solicitationId: $solicitationId})
       MATCH (a:SuitabilityAssessment {assessmentId: $assessmentId})
       MERGE (s)-[:HAS_ASSESSMENT {assessedAt: $assessedAt}]->(a)`,
      { solicitationId: sol.solicitationId, assessmentId, assessedAt: sol.solicitationDate }
    );

    // SuitabilityViolation + ComplianceAlert nodes per V-Rule
    for (const v of violations) {
      await runCypher(
        `MERGE (vn:SuitabilityViolation {violationId: $violationId})
         ON CREATE SET
           vn.violationCode  = $violationCode,
           vn.severity       = $severity,
           vn.detectedAt     = $detectedAt,
           vn.resolvedAt     = null,
           vn.requiredAction = $requiredAction,
           vn.legalBasis     = $legalBasis,
           vn.ruleId         = $ruleId,
           vn.status         = 'Open'
         ON MATCH SET
           vn.violationCode  = $violationCode,
           vn.severity       = $severity,
           vn.requiredAction = $requiredAction`,
        {
          violationId:    v.violationId,
          violationCode:  v.violationCode,
          severity:       v.severity,
          detectedAt:     sol.solicitationDate,
          requiredAction: v.requiredAction,
          legalBasis:     v.legalBasis,
          ruleId:         v.ruleId,
        }
      );

      // FLAGS_VIOLATION
      await runCypher(
        `MATCH (a:SuitabilityAssessment {assessmentId: $assessmentId})
         MATCH (vn:SuitabilityViolation {violationId: $violationId})
         MERGE (a)-[:FLAGS_VIOLATION {ruleId: $ruleId, confidence: 1.0}]->(vn)`,
        { assessmentId, violationId: v.violationId, ruleId: v.ruleId }
      );

      // Link violation to the SwrlRule that fired it
      await runCypher(
        `MATCH (vn:SuitabilityViolation {violationId: $violationId})
         MATCH (r:SwrlRule {ruleId: $ruleId})
         MERGE (vn)-[:DETECTED_BY]->(r)`,
        { violationId: v.violationId, ruleId: v.ruleId }
      );

      // Update SwrlRule fire count
      await runCypher(
        `MATCH (r:SwrlRule {ruleId: $ruleId})
         SET r.fireCount = coalesce(r.fireCount, 0) + 1`,
        { ruleId: v.ruleId }
      );

      totalViolations++;

      // ComplianceAlert for Critical or generateAlert
      if (v.generateAlert || v.severity === "Critical") {
        const alertId = `ALT-SEED-${v.violationId}`;
        await runCypher(
          `MERGE (al:ComplianceAlert {alertId: $alertId})
           ON CREATE SET
             al.alertType  = $alertType,
             al.createdAt  = $createdAt,
             al.assignedTo = null,
             al.status     = 'Open',
             al.severity   = $severity,
             al.message    = $message`,
          {
            alertId,
            alertType:  v.violationCode,
            createdAt:  sol.solicitationDate,
            severity:   v.severity,
            message:    `[${v.severity}] ${v.violationCode} 顧客${cust.customerId} / 商品${inst.instrumentId} への勧誘で違反検知`,
          }
        );

        // TRIGGERS_ALERT
        await runCypher(
          `MATCH (vn:SuitabilityViolation {violationId: $violationId})
           MATCH (al:ComplianceAlert {alertId: $alertId})
           MERGE (vn)-[:TRIGGERS_ALERT {triggeredAt: $triggeredAt}]->(al)`,
          { violationId: v.violationId, alertId, triggeredAt: sol.solicitationDate }
        );

        totalAlerts++;
      }
    }

    // I-Rule fire count update
    for (const ruleId of iRulesFired) {
      await runCypher(
        `MATCH (r:SwrlRule {ruleId: $ruleId})
         SET r.fireCount = coalesce(r.fireCount, 0) + 1`,
        { ruleId }
      );
    }
  }

  logger.info(
    { solicitations: SEED_SOLICITATIONS.length, violations: totalViolations, alerts: totalAlerts },
    "Solicitations + SWRL inference seeded"
  );
}

// ── B1 CorporateCustomer nodes ────────────────────────────────────────────────

async function seedCorporateCustomers(): Promise<void> {
  // Add constraint for CorporateCustomer if not exists
  try {
    await runCypher(
      `CREATE CONSTRAINT corp_id IF NOT EXISTS FOR (n:CorporateCustomer) REQUIRE n.corporateId IS UNIQUE`
    );
  } catch (_) { /* already exists */ }

  for (const c of corporateCustomers) {
    await runCypher(
      `MERGE (n:CorporateCustomer {corporateId: $corporateId})
       ON CREATE SET
         n.companyName            = $companyName,
         n.industry               = $industry,
         n.capital                = $capital,
         n.employees              = $employees,
         n.hq                     = $hq,
         n.rank                   = $rank,
         n.isProfessional         = $isProfessional,
         n.isHedgePurpose         = $isHedgePurpose,
         n.derivativeExp          = $derivativeExp,
         n.riskTolBand            = $riskTolBand,
         n.creditLineApproved     = $creditLineApproved,
         n.latestProduct          = $latestProduct,
         n.fiboClass              = $fiboClass,
         n.intermediateClasses    = $intermediateClasses,
         n.hedgePurposeVerified   = $hedgePurposeVerified,
         n.solicitationConsentDate= $solicitationConsentDate,
         n.consentStatus          = $consentStatus,
         n.violations             = $violations,
         n.status                 = $status,
         n.registeredDate         = $registeredDate,
         n.createdAt              = $createdAt
       ON MATCH SET
         n.companyName            = $companyName,
         n.industry               = $industry,
         n.rank                   = $rank,
         n.isProfessional         = $isProfessional,
         n.isHedgePurpose         = $isHedgePurpose,
         n.derivativeExp          = $derivativeExp,
         n.riskTolBand            = $riskTolBand,
         n.creditLineApproved     = $creditLineApproved,
         n.violations             = $violations,
         n.status                 = $status,
         n.intermediateClasses    = $intermediateClasses`,
      {
        corporateId:            c.corporateId,
        companyName:            c.companyName,
        industry:               c.industry,
        capital:                c.capital,
        employees:              c.employees,
        hq:                     c.hq,
        rank:                   c.rank,
        isProfessional:         c.isProfessional,
        isHedgePurpose:         c.isHedgePurpose,
        derivativeExp:          c.derivativeExp,
        riskTolBand:            c.riskTolBand,
        creditLineApproved:     c.creditLineApproved,
        latestProduct:          c.latestProduct,
        fiboClass:              c.fiboClass,
        intermediateClasses:    c.intermediateClasses,
        hedgePurposeVerified:   c.suitabilityProfile.hedgePurposeVerified,
        solicitationConsentDate:c.suitabilityProfile.solicitationConsentDate,
        consentStatus:          c.suitabilityProfile.consentStatus,
        violations:             c.violations,
        status:                 c.status,
        registeredDate:         c.registeredDate,
        createdAt:              c.createdAt,
      }
    );

    // Link to FIBO CorporateAccountHolder class
    await runCypher(
      `MATCH (n:CorporateCustomer {corporateId: $corporateId})
       MATCH (fc:FiboClass {localName: 'CustomerAccountHolder'})
       MERGE (n)-[:MAPS_TO_FIBO {fiboUri: fc.fiboUri, mappingScore: 0.92, note: 'B1 CorporateCustomer subClassOf CustomerAccountHolder'}]->(fc)`,
      { corporateId: c.corporateId }
    );
  }
  logger.info({ count: corporateCustomers.length }, "B1 CorporateCustomer nodes seeded");
}

// ── Public entry point ────────────────────────────────────────────────────────

export async function initNeo4jSeed(): Promise<void> {
  if (!isNeo4jConnected()) {
    logger.info("Neo4j not connected — skipping FIBO seed (in-memory mode)");
    return;
  }

  const runStep = async (name: string, fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (err) {
      logger.warn({ err, step: name }, `Neo4j seed step failed — skipping (continuing)`);
    }
  };

  try {
    logger.info("Starting Neo4j FIBO ontology seed...");
    await runStep("createSchema",               createSchema);
    await runStep("seedFiboClasses",            seedFiboClasses);
    await runStep("seedFiboHierarchy",          seedFiboHierarchy);
    await runStep("seedSwrlRules",              seedSwrlRules);
    await runStep("seedCustomers",              seedCustomers);
    await runStep("seedCorporateCustomers",     seedCorporateCustomers);
    await runStep("seedInstruments",            seedInstruments);
    await runStep("seedProductRiskProfiles",    seedProductRiskProfiles);
    await runStep("seedSolicitationsAndInference", seedSolicitationsAndInference);
    logger.info("Neo4j FIBO ontology seed complete");
  } catch (err) {
    logger.error({ err }, "Neo4j seed failed — application continues in mixed mode");
  }
}

// ── Re-seed endpoint helper ───────────────────────────────────────────────────

export async function clearAndReseed(): Promise<{ message: string; nodes: number; rels: number }> {
  if (!isNeo4jConnected()) {
    throw new Error("Neo4j not connected");
  }

  // Clear all data except constraints
  await runCypher(`MATCH (n) DETACH DELETE n`);
  logger.info("Neo4j graph cleared for re-seed");

  await initNeo4jSeed();

  const [countResult] = await runCypher<{ nodes: number; rels: number }>(
    `MATCH (n) WITH count(n) AS nodes
     MATCH ()-[r]->() WITH nodes, count(r) AS rels
     RETURN nodes, rels`
  );

  return {
    message: "Neo4j FIBO ontology re-seeded successfully",
    nodes: countResult?.nodes ?? 0,
    rels:  countResult?.rels  ?? 0,
  };
}
