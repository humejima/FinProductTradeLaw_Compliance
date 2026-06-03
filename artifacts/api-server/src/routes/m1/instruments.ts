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

// ── Bulk update: POST /api/m1/instruments-risk-profiles/bulk ─────────────────
// Body: Array<{ instrumentId: string } & Partial<ProductRiskProfile>>
// instrumentId here means the internal id OR the P-xxxxx display id
router.post("/instruments-risk-profiles/bulk", (req, res) => {
  const rows = req.body as Array<{ instrumentId: string } & Partial<ProductRiskProfile>>;
  if (!Array.isArray(rows)) {
    return res.status(400).json({ error: "Body must be an array" });
  }

  const results: { instrumentId: string; status: "ok" | "not_found" | "error"; rawRiskScore?: number }[] = [];

  for (const row of rows) {
    try {
      const inst =
        instrumentStore.get(row.instrumentId) ??
        [...instrumentStore.values()].find(
          (i) => i.instrumentId === row.instrumentId || i.id === row.instrumentId
        );

      if (!inst) {
        results.push({ instrumentId: row.instrumentId, status: "not_found" });
        continue;
      }

      const existing = productRiskProfileStore.get(inst.id);
      const { instrumentId: _id, ...rest } = row;
      const merged = {
        ...(existing ?? { instrumentId: inst.id }),
        ...rest,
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
      results.push({ instrumentId: inst.instrumentId, status: "ok", rawRiskScore: updated.rawRiskScore });
    } catch {
      results.push({ instrumentId: row.instrumentId, status: "error" });
    }
  }

  const ok = results.filter((r) => r.status === "ok").length;
  req.log.info({ total: rows.length, ok }, "Bulk risk profile update");
  return res.json({ total: rows.length, ok, results });
});

export default router;
