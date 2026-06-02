import { Router } from "express";
import { alertStore } from "../../lib/seed-data";

const router = Router();

router.get("/alerts", (_req, res) => {
  const alerts = Array.from(alertStore.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.json(alerts);
});

router.patch("/alerts/:id", (req, res) => {
  const a =
    alertStore.get(req.params.id) ??
    [...alertStore.values()].find((a) => a.alertId === req.params.id);
  if (!a) return res.status(404).json({ error: "Alert not found" });

  const { status, assignedTo } = req.body as { status: string; assignedTo?: string };
  const updated = {
    ...a,
    status,
    assignedTo: assignedTo ?? a.assignedTo,
  };
  alertStore.set(a.id, updated);
  req.log.info({ alertId: a.alertId, status }, "Alert updated");
  return res.json(updated);
});

export default router;
