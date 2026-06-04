import { Router } from "express";
import {
  solicitationStore,
  violationStore,
  explanationRecordStore,
} from "../../lib/seed-data";

const router = Router();

// GET /explanations — 説明記録一覧（SolicitationRecord × ExplanationRecord 結合ビュー）
router.get("/explanations", (req, res) => {
  const expBySOL = new Map(
    Array.from(explanationRecordStore.values()).map((e) => [e.solicitationId, e])
  );

  const violationsBySol = new Map<string, string[]>();
  for (const v of violationStore.values()) {
    const list = violationsBySol.get(v.solicitationId) ?? [];
    list.push(v.ruleId);
    violationsBySol.set(v.solicitationId, list);
  }

  const rows = Array.from(solicitationStore.values())
    .sort((a, b) => new Date(b.solicitationDate).getTime() - new Date(a.solicitationDate).getTime())
    .map((s) => {
      const exp = expBySOL.get(s.id);
      const violationRules = violationsBySol.get(s.id) ?? [];
      return {
        id: s.id,
        solicitationId: s.solicitationId,
        solicitationDate: s.solicitationDate,
        customerId: s.customerId,
        customerName: s.customerName,
        instrumentId: s.instrumentId,
        instrumentName: s.instrumentName,
        channel: s.channel,
        salesRepId: s.salesRepId,
        hasExplanationRecord: s.hasExplanationRecord,
        explanationLevel: s.explanationLevel,
        // ExplanationRecord detail (null if no record)
        explanationId: exp?.explanationId ?? null,
        explanationDate: exp?.explanationDate ?? null,
        staffId: exp?.staffId ?? null,
        comprehensionConfirmed: exp?.comprehensionConfirmed ?? null,
        documentDelivered: exp?.documentDelivered ?? null,
        deliveryMethod: exp?.deliveryMethod ?? null,
        notes: exp?.notes ?? null,
        // Derived flags
        violationRules,
        hasV08: violationRules.includes("V-08"),
        hasV09: violationRules.includes("V-09"),
        solicitationStatus: s.status,
      };
    });

  res.json(rows);
});

// GET /explanations/:id — 個別説明記録詳細
router.get("/explanations/:solId", (req, res) => {
  const sol = solicitationStore.get(req.params.solId);
  if (!sol) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const exp = Array.from(explanationRecordStore.values()).find(
    (e) => e.solicitationId === req.params.solId
  );
  const violations = Array.from(violationStore.values()).filter(
    (v) => v.solicitationId === req.params.solId
  );
  res.json({ solicitation: sol, explanationRecord: exp ?? null, violations });
});

export default router;
