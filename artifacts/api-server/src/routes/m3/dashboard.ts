import { Router } from "express";
import { advertisementStore, advertisingViolationStore } from "../../lib/seed-data-m3";

const router = Router();

router.get("/dashboard", (req, res) => {
  const ads = Array.from(advertisementStore.values());
  const total = ads.length;
  const approved = ads.filter((a) => a.reviewApprovalStatus === "Approved").length;
  const pending  = ads.filter((a) => a.reviewApprovalStatus === "Pending").length;

  const viols = Array.from(advertisingViolationStore.values());
  const violationCount = viols.length;
  const criticalCount  = viols.filter((v) => v.severity === "Critical").length;
  const highCount      = viols.filter((v) => v.severity === "High").length;
  const openCount      = viols.filter((v) => v.status !== "Resolved").length;

  const compliant = ads.filter((a) => a.violations.length === 0).length;
  const complianceRate = total > 0 ? Math.round((compliant / total) * 100) : 0;

  const violationsByRule = Object.entries(
    viols.reduce<Record<string, number>>((acc, v) => {
      acc[v.violationCode] = (acc[v.violationCode] ?? 0) + 1;
      return acc;
    }, {}),
  ).map(([ruleId, count]) => ({ ruleId, ruleName: ruleId, count }));

  const recentViolations = [...viols]
    .sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime())
    .slice(0, 5);

  res.json({
    totalAdvertisements: total,
    approvedAds: approved,
    pendingAds: pending,
    violationCount,
    criticalCount,
    highCount,
    openCount,
    complianceRate,
    recentViolations,
    violationsByRule,
  });
});

export default router;
