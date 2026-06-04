import { Router } from "express";
import {
  solicitationStore,
  violationStore,
  explanationRecordStore,
} from "../../lib/seed-data";

const router = Router();

router.get("/dashboard", (req, res) => {
  const allSolicitations = Array.from(solicitationStore.values());
  const total = allSolicitations.length;
  const withRecord = allSolicitations.filter((s) => s.hasExplanationRecord).length;
  const withoutRecord = total - withRecord;
  const coverageRate = total > 0 ? Math.round((withRecord / total) * 100) : 0;

  const allExps = Array.from(explanationRecordStore.values());
  const docDelivered = allExps.filter((e) => e.documentDelivered).length;
  const docDeliveryRate =
    allExps.length > 0 ? Math.round((docDelivered / allExps.length) * 100) : 0;
  const comprehensionOk = allExps.filter((e) => e.comprehensionConfirmed).length;
  const comprehensionRate =
    allExps.length > 0 ? Math.round((comprehensionOk / allExps.length) * 100) : 0;

  const allViolations = Array.from(violationStore.values());
  const v08All = allViolations.filter((v) => v.ruleId === "V-08");
  const v09All = allViolations.filter((v) => v.ruleId === "V-09");
  const v08Open = v08All.filter((v) => v.status !== "Resolved");
  const v09Open = v09All.filter((v) => v.status !== "Resolved");

  const recentDeficiencies = [...v08All, ...v09All]
    .sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime())
    .slice(0, 5);

  res.json({
    totalSolicitations: total,
    withExplanationRecord: withRecord,
    withoutExplanationRecord: withoutRecord,
    explanationCoverageRate: coverageRate,
    documentDeliveryRate: docDeliveryRate,
    comprehensionRate,
    v08Count: v08Open.length,
    v09Count: v09Open.length,
    v08Total: v08All.length,
    v09Total: v09All.length,
    recentDeficiencies,
  });
});

export default router;
