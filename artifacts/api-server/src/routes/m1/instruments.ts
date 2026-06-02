import { Router } from "express";
import { instrumentStore, generateId, type Instrument } from "../../lib/seed-data";

const router = Router();

router.get("/instruments", (_req, res) => {
  res.json(Array.from(instrumentStore.values()));
});

router.post("/instruments", (req, res) => {
  const body = req.body as Omit<Instrument, "id" | "createdAt" | "intermediateClasses">;
  const id = `inst-${generateId().slice(0, 8)}`;
  const instrumentId = `P-${String(instrumentStore.size + 1).padStart(5, "0")}`;

  const intermediateClasses: string[] = [];
  if (body.riskGrade >= 4) intermediateClasses.push("HighRiskInstrument");
  if (body.riskGrade === 5) intermediateClasses.push("UltraHighRiskInstrument");
  if (body.complexityLevel === "Complex") intermediateClasses.push("ComplexFinancialInstrument");
  if (body.instrumentCategory === "Crypto") intermediateClasses.push("CryptoAssetInstrument");

  const instrument: Instrument = {
    ...body,
    id,
    instrumentId,
    intermediateClasses,
    createdAt: new Date().toISOString(),
  };
  instrumentStore.set(id, instrument);
  req.log.info({ instrumentId }, "Instrument created");
  res.status(201).json(instrument);
});

router.get("/instruments/:id", (req, res) => {
  const p =
    instrumentStore.get(req.params.id) ??
    [...instrumentStore.values()].find((i) => i.instrumentId === req.params.id);
  if (!p) return res.status(404).json({ error: "Instrument not found" });
  return res.json(p);
});

export default router;
