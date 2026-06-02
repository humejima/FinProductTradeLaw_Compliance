import { Router } from "express";
import { customerStore, instrumentStore, solicitationStore, violationStore, alertStore } from "../../lib/seed-data";
import { runCypher, isNeo4jConnected } from "../../lib/neo4j";

const router = Router();

// Build in-memory graph from stores
function buildInMemoryGraph(customerId?: string) {
  const nodes: { id: string; label: string; type: string; properties: Record<string, unknown> }[] = [];
  const edges: { id: string; source: string; target: string; type: string; properties: Record<string, unknown> }[] = [];

  const customers = customerId
    ? Array.from(customerStore.values()).filter((c) => c.id === customerId || c.customerId === customerId)
    : Array.from(customerStore.values());

  for (const c of customers) {
    nodes.push({ id: c.id, label: c.name, type: "CustomerAccountHolder", properties: { customerId: c.customerId, ageBand: c.ageBand, riskToleranceBand: c.riskToleranceBand } });
  }

  const relevantSols = Array.from(solicitationStore.values()).filter(
    (s) => !customerId || customers.some((c) => c.id === s.customerId)
  );

  const seenInstruments = new Set<string>();
  for (const s of relevantSols) {
    nodes.push({ id: s.id, label: s.solicitationId, type: "SolicitationRecord", properties: { status: s.status, solicitationDate: s.solicitationDate } });
    edges.push({ id: `e-${s.id}-cust`, source: s.customerId, target: s.id, type: "HAS_SOLICITATION", properties: {} });

    if (!seenInstruments.has(s.instrumentId)) {
      const inst = instrumentStore.get(s.instrumentId);
      if (inst) {
        nodes.push({ id: inst.id, label: inst.instrumentName, type: "FinancialInstrument", properties: { riskGrade: inst.riskGrade, instrumentCategory: inst.instrumentCategory } });
        seenInstruments.add(inst.id);
      }
    }
    edges.push({ id: `e-${s.id}-inst`, source: s.id, target: s.instrumentId, type: "SOLICITS_INSTRUMENT", properties: {} });
  }

  const relevantViolations = Array.from(violationStore.values()).filter(
    (v) => !customerId || customers.some((c) => c.id === v.customerId)
  );
  for (const v of relevantViolations) {
    nodes.push({ id: v.id, label: v.violationCode, type: "SuitabilityViolation", properties: { severity: v.severity, status: v.status } });
    const sol = [...solicitationStore.values()].find((s) => s.solicitationId === v.solicitationId);
    if (sol) {
      edges.push({ id: `e-${v.id}-sol`, source: sol.id, target: v.id, type: "HAS_VIOLATION", properties: {} });
    }
    if (v.alertId) {
      const alert = [...alertStore.values()].find((a) => a.alertId === v.alertId);
      if (alert) {
        nodes.push({ id: alert.id, label: alert.alertId, type: "ComplianceAlert", properties: { severity: alert.severity, status: alert.status } });
        edges.push({ id: `e-${v.id}-alert`, source: v.id, target: alert.id, type: "TRIGGERS_ALERT", properties: {} });
      }
    }
  }

  return { nodes, edges };
}

router.get("/graph/overview", async (req, res) => {
  if (isNeo4jConnected()) {
    try {
      const records = await runCypher(`
        MATCH (n)-[r]->(m)
        RETURN n, r, m LIMIT 200
      `);
      if (records.length > 0) {
        req.log.info({ source: "neo4j", count: records.length }, "Graph overview from Neo4j");
        // Transform neo4j records into our graph format
        const nodesMap = new Map<string, { id: string; label: string; type: string; properties: Record<string, unknown> }>();
        const edges: { id: string; source: string; target: string; type: string; properties: Record<string, unknown> }[] = [];
        // Pick the most human-readable property for a Neo4j node label
        const pickLabel = (props: Record<string, unknown>, fallback: string): string => {
          const candidates = [
            "name",            // CustomerAccountHolder
            "instrumentName",  // FinancialInstrument
            "japaneseLabel",   // FiboClass
            "ruleName",        // SwrlRule
            "title",           // LegalRequirement / Article
            "localName",       // FiboClass fallback
            "violationCode",   // SuitabilityViolation
            "alertId",         // ComplianceAlert
            "solicitationId",  // SolicitationRecord
            "customerId",      // CustomerAccountHolder fallback
            "ruleId",          // SwrlRule fallback
            "requirementId",   // LegalRequirement fallback
            "violationId",     // SuitabilityViolation fallback
            "instrumentId",    // FinancialInstrument fallback
            "assessmentId",    // Assessment
            "id",              // generic
          ];
          for (const key of candidates) {
            if (props[key] != null && String(props[key]).trim() !== "") {
              return String(props[key]);
            }
          }
          return fallback;
        };

        for (const rec of records) {
          const r = rec as { n: { identity: { toString: () => string }; labels: string[]; properties: Record<string, unknown> }; r: { identity: { toString: () => string }; type: string; properties: Record<string, unknown>; start: { toString: () => string }; end: { toString: () => string } }; m: { identity: { toString: () => string }; labels: string[]; properties: Record<string, unknown> } };
          if (r.n) {
            const id = r.n.identity.toString();
            nodesMap.set(id, { id, label: pickLabel(r.n.properties, id), type: r.n.labels[0] ?? "Node", properties: r.n.properties });
          }
          if (r.m) {
            const id = r.m.identity.toString();
            nodesMap.set(id, { id, label: pickLabel(r.m.properties, id), type: r.m.labels[0] ?? "Node", properties: r.m.properties });
          }
          if (r.r) {
            edges.push({ id: r.r.identity.toString(), source: r.r.start.toString(), target: r.r.end.toString(), type: r.r.type, properties: r.r.properties });
          }
        }
        return res.json({ nodes: Array.from(nodesMap.values()), edges, source: "neo4j" });
      }
    } catch (err) {
      req.log.warn({ err }, "Neo4j graph query failed, falling back to in-memory");
    }
  }

  const graph = buildInMemoryGraph();
  return res.json({ ...graph, source: "in-memory" });
});

router.get("/graph/customer/:id", async (req, res) => {
  if (isNeo4jConnected()) {
    try {
      const records = await runCypher(
        `MATCH p=(c:CustomerAccountHolder {customerId: $cid})-[*1..3]-(m) RETURN p LIMIT 100`,
        { cid: req.params.id }
      );
      if (records.length > 0) {
        return res.json({ records, source: "neo4j" });
      }
    } catch (_err) {
      // fall through to in-memory
    }
  }
  const graph = buildInMemoryGraph(req.params.id);
  return res.json({ ...graph, source: "in-memory" });
});

export default router;
