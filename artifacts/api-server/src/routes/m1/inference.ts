import { Router } from "express";
import { solicitationStore, customerStore, instrumentStore } from "../../lib/seed-data";
import { runSuitabilityInference } from "../../lib/inference-engine";

const router = Router();

router.post("/inference/run", (req, res) => {
  const { solicitationId } = req.body as { solicitationId: string };
  if (!solicitationId) return res.status(400).json({ error: "solicitationId required" });

  const s =
    solicitationStore.get(solicitationId) ??
    [...solicitationStore.values()].find((s) => s.solicitationId === solicitationId);
  if (!s) return res.status(404).json({ error: "Solicitation not found" });

  const c = customerStore.get(s.customerId);
  if (!c) return res.status(400).json({ error: "Customer not found for solicitation" });

  const p = instrumentStore.get(s.instrumentId);
  if (!p) return res.status(400).json({ error: "Instrument not found for solicitation" });

  const result = runSuitabilityInference(s, c, p);
  req.log.info({ solicitationId, result: result.result, violations: result.violations.length }, "Inference run");
  return res.json(result);
});

router.post("/inference/batch", (req, res) => {
  const { solicitationIds } = req.body as { solicitationIds: string[] };
  if (!solicitationIds?.length) return res.status(400).json({ error: "solicitationIds required" });

  const results = [];
  let totalViolations = 0;

  for (const sid of solicitationIds) {
    const s =
      solicitationStore.get(sid) ??
      [...solicitationStore.values()].find((s) => s.solicitationId === sid);
    if (!s) continue;

    const c = customerStore.get(s.customerId);
    const p = instrumentStore.get(s.instrumentId);
    if (!c || !p) continue;

    const r = runSuitabilityInference(s, c, p);
    results.push(r);
    totalViolations += r.violations.length;
  }

  req.log.info({ processed: results.length, totalViolations }, "Batch inference run");
  return res.json({ results, totalProcessed: results.length, totalViolations });
});

export default router;
