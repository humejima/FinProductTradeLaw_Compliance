import { v4 as uuidv4 } from "uuid";
import {
  type Customer,
  type Instrument,
  type SolicitationRecord,
  type Violation,
  type Alert,
  violationStore,
  alertStore,
  solicitationStore,
  ruleFireCountStore,
} from "./seed-data";

// ── I-Rule classification ─────────────────────────────────────────────────────

function classifyCustomer(c: Customer): Set<string> {
  const classes = new Set<string>();

  // I-01: Age75Plus → ElderlyCustomerAccountHolder
  if (c.ageBand === "Age75Plus") {
    classes.add("ElderlyCustomerAccountHolder");
  }

  // I-02: AssetLt3M → LowAssetAccountHolder
  if (c.financialAssetBand === "AssetLt3M") {
    classes.add("LowAssetAccountHolder");
  }

  // I-03: ExpNone + Derivative/Structured/Crypto → LowDerivativeExperienceAccountHolder
  const hasDeriveExp = c.experienceBands.some(
    (e) =>
      (e.category === "CatDerivative" || e.category === "CatStructured" || e.category === "CatCrypto") &&
      e.band !== "ExpNone"
  );
  if (!hasDeriveExp) {
    classes.add("LowDerivativeExperienceAccountHolder");
  }

  // I-04: (RiskTolNone + ObjPreserve) OR (RiskTolLow + ObjStable) → CapitalPreservationAccountHolder
  if (
    (c.riskToleranceBand === "RiskTolNone" && c.investmentObjective === "ObjPreserve") ||
    (c.riskToleranceBand === "RiskTolLow" && c.investmentObjective === "ObjStable")
  ) {
    classes.add("CapitalPreservationAccountHolder");
  }

  return classes;
}

function classifyInstrument(p: Instrument): Set<string> {
  const classes = new Set<string>();

  // I-05: Grade4 → HighRiskInstrument; Grade5 → HighRiskInstrument + UltraHighRiskInstrument
  if (p.riskGrade >= 4) classes.add("HighRiskInstrument");
  if (p.riskGrade === 5) classes.add("UltraHighRiskInstrument");

  // I-06: Complex → ComplexFinancialInstrument
  if (p.complexityLevel === "Complex") classes.add("ComplexFinancialInstrument");

  // Special: CryptoAssetInstrument
  if (p.instrumentCategory === "Crypto") classes.add("CryptoAssetInstrument");

  return classes;
}

// ── Max allowed risk grade per tolerance ─────────────────────────────────────
const maxGradeByTolerance: Record<string, number> = {
  RiskTolNone: 1,
  RiskTolLow: 2,
  RiskTolMedium: 3,
  RiskTolHigh: 5,
};

// ── V-Rule checks ─────────────────────────────────────────────────────────────

type ViolationDraft = {
  ruleId: string;
  violationCode: string;
  severity: "Medium" | "High" | "Critical";
  legalBasis: string;
  requiredAction: string;
  generateAlert: boolean;
};

function checkVRules(
  c: Customer,
  p: Instrument,
  s: SolicitationRecord,
  customerClasses: Set<string>,
  instrumentClasses: Set<string>
): ViolationDraft[] {
  const drafts: ViolationDraft[] = [];

  // V-01: LowDerivExpAH + UltraHighRiskInstrument
  if (customerClasses.has("LowDerivativeExperienceAccountHolder") && instrumentClasses.has("UltraHighRiskInstrument")) {
    drafts.push({
      ruleId: "V-01",
      violationCode: "V01-ULTRA-RISK-NO-EXP",
      severity: "Critical",
      legalBasis: "金商法第40条 / 内閣府令117条1号",
      requiredAction: "ActionBlockSolicitation",
      generateAlert: true,
    });
  }

  // V-02: LowAssetAH + HighRiskInstrument
  if (customerClasses.has("LowAssetAccountHolder") && instrumentClasses.has("HighRiskInstrument")) {
    drafts.push({
      ruleId: "V-02",
      violationCode: "V02-HIGH-RISK-LOW-ASSET",
      severity: "High",
      legalBasis: "金商法第40条（資産状況不適合）",
      requiredAction: "ActionRequireManagerApproval",
      generateAlert: false,
    });
  }

  // V-03: CapitalPreservationAH + HighRiskInstrument
  if (customerClasses.has("CapitalPreservationAccountHolder") && instrumentClasses.has("HighRiskInstrument")) {
    drafts.push({
      ruleId: "V-03",
      violationCode: "V03-OBJECTIVE-MISMATCH",
      severity: "High",
      legalBasis: "金商法第40条（投資目的不整合）",
      requiredAction: "ActionRequireReConfirmation",
      generateAlert: false,
    });
  }

  // V-04: ElderlyAH + ComplexFinancialInstrument
  if (customerClasses.has("ElderlyCustomerAccountHolder") && instrumentClasses.has("ComplexFinancialInstrument")) {
    drafts.push({
      ruleId: "V-04",
      violationCode: "V04-ELDERLY-COMPLEX-INSTRUMENT",
      severity: "High",
      legalBasis: "内閣府令117条（高齢顧客への勧誘）",
      requiredAction: "ActionRequireElderlyProtocolCheck",
      generateAlert: false,
    });
  }

  // V-05: ElderlyAH + LowAssetAH + UltraHighRiskInstrument (compound)
  if (
    customerClasses.has("ElderlyCustomerAccountHolder") &&
    customerClasses.has("LowAssetAccountHolder") &&
    instrumentClasses.has("UltraHighRiskInstrument")
  ) {
    drafts.push({
      ruleId: "V-05",
      violationCode: "V05-COMPOUND-CRITICAL",
      severity: "Critical",
      legalBasis: "金商法第40条 + 内閣府令117条 複合適用",
      requiredAction: "ActionImmediateEscalation",
      generateAlert: true,
    });
  }

  // V-06: riskToleranceBand exceeded
  const maxGrade = maxGradeByTolerance[c.riskToleranceBand] ?? 5;
  if (p.riskGrade > maxGrade) {
    drafts.push({
      ruleId: "V-06",
      violationCode: "V06-RISK-TOL-EXCEEDED",
      severity: "High",
      legalBasis: "金商法第40条（リスク許容度超過）",
      requiredAction: "ActionRequireManagerApproval",
      generateAlert: false,
    });
  }

  // V-07: LiqNeedHigh + LiqLow
  if (c.liquidityNeed === "LiqNeedHigh" && p.liquidityLevel === "LiqLow") {
    drafts.push({
      ruleId: "V-07",
      violationCode: "V07-LIQUIDITY-MISMATCH",
      severity: "Medium",
      legalBasis: "金商法第40条（流動性不整合）",
      requiredAction: "ActionRequireReConfirmation",
      generateAlert: false,
    });
  }

  // V-08: No explanation record
  if (!s.hasExplanationRecord) {
    drafts.push({
      ruleId: "V-08",
      violationCode: "V08-NO-EXPLANATION-RECORD",
      severity: "High",
      legalBasis: "金商法第40条の2 / 第37条の3",
      requiredAction: "ActionRequireExplanationRecord",
      generateAlert: false,
    });
  }

  // V-09: KnowledgeLow + ComplexFI + ExplanationStandard
  if (
    c.knowledgeLevel === "KnowledgeLow" &&
    instrumentClasses.has("ComplexFinancialInstrument") &&
    s.hasExplanationRecord &&
    s.explanationLevel === "ExplanationStandard"
  ) {
    drafts.push({
      ruleId: "V-09",
      violationCode: "V09-EXPLANATION-INSUFFICIENT",
      severity: "Medium",
      legalBasis: "金商法第40条の2 / 内閣府令117条（理解度確認）",
      requiredAction: "ActionUpgradeExplanation",
      generateAlert: false,
    });
  }

  // V-10: CryptoAssetInstrument + LowDerivExpAH + LowAssetAH
  if (
    instrumentClasses.has("CryptoAssetInstrument") &&
    customerClasses.has("LowDerivativeExperienceAccountHolder") &&
    customerClasses.has("LowAssetAccountHolder")
  ) {
    drafts.push({
      ruleId: "V-10",
      violationCode: "V10-CRYPTO-UNSUITABLE",
      severity: "Critical",
      legalBasis: "改正金商法（暗号資産規制）/ 金商法第40条",
      requiredAction: "ActionBlockSolicitation",
      generateAlert: true,
    });
  }

  return drafts;
}

// ── Rule name lookup ──────────────────────────────────────────────────────────
const ruleNames: Record<string, string> = {
  "I-01": "高齢口座保有者判定",
  "I-02": "低資産口座保有者判定",
  "I-03": "デリバティブ系未経験口座保有者判定",
  "I-04": "元本保全重視口座保有者判定",
  "I-05": "高リスク金融商品判定",
  "I-06": "複雑性高金融商品判定",
  "V-01": "未経験者への最高リスク商品勧誘",
  "V-02": "低資産者への高リスク商品勧誘",
  "V-03": "元本保全重視者への元本毀損リスク商品勧誘",
  "V-04": "高齢者への複雑商品勧誘",
  "V-05": "高齢×低資産への最高リスク勧誘（複合）",
  "V-06": "リスク許容度超過商品の勧誘",
  "V-07": "流動性ニーズ高顧客への低流動性商品勧誘",
  "V-08": "説明記録なし勧誘（説明義務違反）",
  "V-09": "低知識顧客×複雑商品への不十分な説明",
  "V-10": "暗号資産×未経験×低資産（改正金商法）",
};

// ── Main inference function ───────────────────────────────────────────────────
export type InferenceResult = {
  solicitationId: string;
  customerId: string;
  instrumentId: string;
  assessmentId: string;
  result: "Compliant" | "NonCompliant";
  rulesFired: string[];
  violations: Violation[];
  processingTimeMs: number;
};

export function runSuitabilityInference(
  s: SolicitationRecord,
  c: Customer,
  p: Instrument
): InferenceResult {
  const start = Date.now();
  const assessmentId = `ASS-${uuidv4().slice(0, 8).toUpperCase()}`;
  const rulesFired: string[] = [];
  const createdViolations: Violation[] = [];

  // Run I-Rules
  const customerClasses = classifyCustomer(c);
  const instrumentClasses = classifyInstrument(p);

  // Track I-Rule fires
  if (customerClasses.has("ElderlyCustomerAccountHolder")) {
    rulesFired.push("I-01");
    ruleFireCountStore.set("I-01", (ruleFireCountStore.get("I-01") ?? 0) + 1);
  }
  if (customerClasses.has("LowAssetAccountHolder")) {
    rulesFired.push("I-02");
    ruleFireCountStore.set("I-02", (ruleFireCountStore.get("I-02") ?? 0) + 1);
  }
  if (customerClasses.has("LowDerivativeExperienceAccountHolder")) {
    rulesFired.push("I-03");
    ruleFireCountStore.set("I-03", (ruleFireCountStore.get("I-03") ?? 0) + 1);
  }
  if (customerClasses.has("CapitalPreservationAccountHolder")) {
    rulesFired.push("I-04");
    ruleFireCountStore.set("I-04", (ruleFireCountStore.get("I-04") ?? 0) + 1);
  }
  if (instrumentClasses.has("HighRiskInstrument")) {
    rulesFired.push("I-05");
    ruleFireCountStore.set("I-05", (ruleFireCountStore.get("I-05") ?? 0) + 1);
  }
  if (instrumentClasses.has("ComplexFinancialInstrument")) {
    rulesFired.push("I-06");
    ruleFireCountStore.set("I-06", (ruleFireCountStore.get("I-06") ?? 0) + 1);
  }

  // Run V-Rules
  const vDrafts = checkVRules(c, p, s, customerClasses, instrumentClasses);

  for (const draft of vDrafts) {
    rulesFired.push(draft.ruleId);
    ruleFireCountStore.set(draft.ruleId, (ruleFireCountStore.get(draft.ruleId) ?? 0) + 1);

    const violationId = `V-${uuidv4().slice(0, 8).toUpperCase()}`;
    let alertId: string | null = null;

    if (draft.generateAlert || draft.severity === "Critical") {
      const aid = `ALT-${uuidv4().slice(0, 8).toUpperCase()}`;
      const alert: Alert = {
        id: `alert-${uuidv4()}`,
        alertId: aid,
        alertType: draft.violationCode,
        severity: draft.severity,
        violationId: violationId,
        customerId: c.id,
        customerName: c.name,
        message: `[${draft.severity}] ${ruleNames[draft.ruleId] ?? draft.ruleId}: 顧客 ${c.name} への ${p.instrumentName} 勧誘で違反検知 (${draft.violationCode})`,
        createdAt: new Date().toISOString(),
        assignedTo: null,
        status: "Open",
      };
      alertStore.set(alert.id, alert);
      alertId = aid;
    }

    const violation: Violation = {
      id: `viol-${uuidv4()}`,
      violationId,
      violationCode: draft.violationCode,
      severity: draft.severity,
      solicitationId: s.solicitationId,
      customerId: c.id,
      customerName: c.name,
      instrumentId: p.id,
      instrumentName: p.instrumentName,
      ruleId: draft.ruleId,
      ruleName: ruleNames[draft.ruleId] ?? draft.ruleId,
      legalBasis: draft.legalBasis,
      requiredAction: draft.requiredAction,
      detectedAt: new Date().toISOString(),
      resolvedAt: null,
      status: "Open",
      alertId,
    };

    violationStore.set(violation.id, violation);
    createdViolations.push(violation);
  }

  const result: "Compliant" | "NonCompliant" = createdViolations.length > 0 ? "NonCompliant" : "Compliant";

  // Update solicitation
  const updatedSolicitation: SolicitationRecord = {
    ...s,
    status: result === "Compliant" ? "Compliant" : "Violation",
    assessmentId,
    violationIds: createdViolations.map((v) => v.violationId),
  };
  solicitationStore.set(s.id, updatedSolicitation);

  return {
    solicitationId: s.solicitationId,
    customerId: c.id,
    instrumentId: p.id,
    assessmentId,
    result,
    rulesFired,
    violations: createdViolations,
    processingTimeMs: Date.now() - start,
  };
}
