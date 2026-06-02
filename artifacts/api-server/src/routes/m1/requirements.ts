import { Router } from "express";
import { requirements } from "../../lib/seed-data";

const router = Router();

router.get("/requirements", (_req, res) => {
  res.json(requirements);
});

router.get("/requirements/:id", (req, res) => {
  const req_ = requirements.find((r) => r.id === req.params.id);
  if (!req_) return res.status(404).json({ error: "Requirement not found" });
  return res.json(req_);
});

export default router;
