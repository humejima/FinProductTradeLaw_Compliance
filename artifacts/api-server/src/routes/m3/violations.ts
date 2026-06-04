import { Router } from "express";
import { advertisingViolationStore } from "../../lib/seed-data-m3";

const router = Router();

router.get("/violations", (req, res) => {
  const all = Array.from(advertisingViolationStore.values()).sort(
    (a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime(),
  );
  res.json(all);
});

export default router;
