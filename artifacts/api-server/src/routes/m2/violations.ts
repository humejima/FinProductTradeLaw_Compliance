import { Router } from "express";
import { violationStore } from "../../lib/seed-data";

const router = Router();

// GET /violations — V-08/V-09 説明義務違反のみ（violationStoreはM1と共用）
router.get("/violations", (req, res) => {
  const m2Rules = new Set(["V-08", "V-09"]);
  const violations = Array.from(violationStore.values())
    .filter((v) => m2Rules.has(v.ruleId))
    .sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime());
  res.json(violations);
});

export default router;
