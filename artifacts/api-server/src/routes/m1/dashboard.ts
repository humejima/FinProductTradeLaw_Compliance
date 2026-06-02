import { Router } from "express";
import {
  customerStore,
  instrumentStore,
  solicitationStore,
  violationStore,
  alertStore,
  ruleFireCountStore,
  swrlRules,
} from "../../lib/seed-data";
import { isNeo4jConnected } from "../../lib/neo4j";

const router = Router();

router.get("/dashboard", (req, res) => {
  const totalCustomers = customerStore.size;
  const totalInstruments = instrumentStore.size;
  const totalSolicitations = solicitationStore.size;

  const allViolations = Array.from(violationStore.values());
  const pendingViolations = allViolations.filter((v) => v.status === "Open" || v.status === "InReview").length;
  const criticalViolations = allViolations.filter((v) => v.severity === "Critical" && v.status !== "Resolved").length;

  const allAlerts = Array.from(alertStore.values());
  const openAlerts = allAlerts.filter((a) => a.status === "Open").length;

  const totalSol = solicitationStore.size;
  const compliantSol = Array.from(solicitationStore.values()).filter((s) => s.status === "Compliant").length;
  const complianceRate = totalSol > 0 ? Math.round((compliantSol / totalSol) * 100) : 100;

  const recentViolations = allViolations
    .sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime())
    .slice(0, 5)
    .map((v) => ({
      ...v,
      id: v.id,
      violationId: v.violationId,
      violationCode: v.violationCode,
      severity: v.severity,
      solicitationId: v.solicitationId,
      customerId: v.customerId,
      customerName: v.customerName,
      instrumentId: v.instrumentId,
      instrumentName: v.instrumentName,
      ruleId: v.ruleId,
      ruleName: v.ruleName,
      legalBasis: v.legalBasis,
      requiredAction: v.requiredAction,
      detectedAt: v.detectedAt,
      resolvedAt: v.resolvedAt,
      status: v.status,
      alertId: v.alertId,
    }));

  const severityCounts: Record<string, number> = { Critical: 0, High: 0, Medium: 0 };
  for (const v of allViolations) {
    if (v.severity in severityCounts) severityCounts[v.severity]++;
  }
  const violationsBySeverity = Object.entries(severityCounts).map(([severity, count]) => ({ severity, count }));

  const ruleFireCounts = swrlRules
    .map((r) => ({
      ruleId: r.ruleId,
      ruleName: r.ruleName,
      count: ruleFireCountStore.get(r.ruleId) ?? 0,
    }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count);

  req.log.info("Dashboard stats requested");
  res.json({
    totalCustomers,
    totalInstruments,
    totalSolicitations,
    pendingViolations,
    criticalViolations,
    openAlerts,
    complianceRate,
    neo4jConnected: isNeo4jConnected(),
    recentViolations,
    violationsBySeverity,
    ruleFireCounts,
  });
});

export default router;
