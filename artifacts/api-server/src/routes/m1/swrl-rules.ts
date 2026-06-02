import { Router } from "express";
import { swrlRules, ruleFireCountStore } from "../../lib/seed-data";

const router = Router();

router.get("/swrl-rules", (_req, res) => {
  const rules = swrlRules.map((r) => ({
    ...r,
    fireCount: ruleFireCountStore.get(r.ruleId) ?? 0,
  }));
  res.json(rules);
});

router.get("/swrl-rules/:id", (req, res) => {
  const rule = swrlRules.find((r) => r.id === req.params.id || r.ruleId === req.params.id);
  if (!rule) return res.status(404).json({ error: "Rule not found" });
  return res.json({ ...rule, fireCount: ruleFireCountStore.get(rule.ruleId) ?? 0 });
});

export default router;
