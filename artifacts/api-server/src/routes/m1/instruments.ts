import { Router } from "express";
import {
  instrumentStore,
  generateId,
  type Instrument,
  productRiskProfileStore,
  type ProductRiskProfile,
} from "../../lib/seed-data";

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

// ── Product Risk Profile endpoints ───────────────────────────────────────────
router.get("/instruments/:id/risk-profile", (req, res) => {
  const inst =
    instrumentStore.get(req.params.id) ??
    [...instrumentStore.values()].find((i) => i.instrumentId === req.params.id);
  if (!inst) return res.status(404).json({ error: "Instrument not found" });

  const profile = productRiskProfileStore.get(inst.id);
  if (!profile) return res.status(404).json({ error: "Risk profile not found" });
  return res.json(profile);
});

router.put("/instruments/:id/risk-profile", (req, res) => {
  const inst =
    instrumentStore.get(req.params.id) ??
    [...instrumentStore.values()].find((i) => i.instrumentId === req.params.id);
  if (!inst) return res.status(404).json({ error: "Instrument not found" });

  const existing = productRiskProfileStore.get(inst.id);
  const body = req.body as Partial<ProductRiskProfile>;
  const merged = {
    ...(existing ?? { instrumentId: inst.id }),
    ...body,
    instrumentId: inst.id,
    updatedAt: new Date().toISOString(),
  } as ProductRiskProfile;
  const sum =
    (merged.marketVolatilityScore ?? 0) +
    (merged.capitalLossScore ?? 0) +
    (merged.liquidityScore ?? 0) +
    (merged.creditScore ?? 0) +
    (merged.fxScore ?? 0) +
    (merged.complexityScore ?? 0);
  const updated: ProductRiskProfile = { ...merged, rawRiskScore: Math.round((sum / 30) * 100) };

  productRiskProfileStore.set(inst.id, updated);
  req.log.info({ instrumentId: inst.instrumentId }, "Risk profile updated");
  return res.json(updated);
});

router.get("/instruments-risk-profiles", (_req, res) => {
  const all = Array.from(instrumentStore.values()).map((inst) => ({
    instrument: inst,
    profile: productRiskProfileStore.get(inst.id) ?? null,
  }));
  res.json(all);
});

export default router;
