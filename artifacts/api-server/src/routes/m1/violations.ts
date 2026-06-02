import { Router } from "express";
import { violationStore } from "../../lib/seed-data";

const router = Router();

router.get("/violations", (_req, res) => {
  const violations = Array.from(violationStore.values()).sort(
    (a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime()
  );
  res.json(violations);
});

router.get("/violations/:id", (req, res) => {
  const v =
    violationStore.get(req.params.id) ??
    [...violationStore.values()].find((v) => v.violationId === req.params.id);
  if (!v) return res.status(404).json({ error: "Violation not found" });
  return res.json(v);
});

router.patch("/violations/:id", (req, res) => {
  const v =
    violationStore.get(req.params.id) ??
    [...violationStore.values()].find((v) => v.violationId === req.params.id);
  if (!v) return res.status(404).json({ error: "Violation not found" });

  const { status, resolutionNote } = req.body as { status: string; resolutionNote?: string };
  const updated = {
    ...v,
    status,
    resolvedAt: status === "Resolved" ? new Date().toISOString() : v.resolvedAt,
  };
  violationStore.set(v.id, updated);
  req.log.info({ violationId: v.violationId, status }, "Violation updated");
  void resolutionNote;
  return res.json(updated);
});

export default router;
