import { Router } from "express";
import {
  solicitationStore,
  customerStore,
  instrumentStore,
  generateId,
  type SolicitationRecord,
} from "../../lib/seed-data";

const router = Router();

router.get("/solicitations", (_req, res) => {
  res.json(Array.from(solicitationStore.values()));
});

router.post("/solicitations", (req, res) => {
  const body = req.body as {
    customerId: string;
    instrumentId: string;
    channel: string;
    salesRepId: string;
    hasExplanationRecord: boolean;
    explanationLevel?: string;
  };

  const customer = customerStore.get(body.customerId);
  if (!customer) return res.status(400).json({ error: "Customer not found" });

  const instrument = instrumentStore.get(body.instrumentId);
  if (!instrument) return res.status(400).json({ error: "Instrument not found" });

  const id = `sol-${generateId().slice(0, 8)}`;
  const now = new Date();
  const solicitationId = `SOL-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${String(solicitationStore.size + 1).padStart(3, "0")}`;

  const solicitation: SolicitationRecord = {
    id,
    solicitationId,
    customerId: customer.id,
    customerName: customer.name,
    instrumentId: instrument.id,
    instrumentName: instrument.instrumentName,
    solicitationDate: now.toISOString().slice(0, 10),
    channel: body.channel,
    salesRepId: body.salesRepId,
    status: "Pending",
    hasExplanationRecord: body.hasExplanationRecord,
    explanationLevel: body.explanationLevel ?? null,
    assessmentId: null,
    violationIds: [],
    createdAt: now.toISOString(),
  };

  solicitationStore.set(id, solicitation);
  req.log.info({ solicitationId }, "Solicitation created");
  return res.status(201).json(solicitation);
});

router.get("/solicitations/:id", (req, res) => {
  const s =
    solicitationStore.get(req.params.id) ??
    [...solicitationStore.values()].find((s) => s.solicitationId === req.params.id);
  if (!s) return res.status(404).json({ error: "Solicitation not found" });
  return res.json(s);
});

export default router;
