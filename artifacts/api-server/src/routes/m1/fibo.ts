import { Router } from "express";
import { fiboClasses } from "../../lib/seed-data";
import { runCypher, isNeo4jConnected } from "../../lib/neo4j";
import { clearAndReseed } from "../../lib/neo4j-seed";

const router = Router();

// GET /fibo  and  GET /fibo/classes — list all FiboClass nodes
router.get("/fibo", async (req, res) => {
  if (isNeo4jConnected()) {
    try {
      const records = await runCypher<{
        fiboUri: string; localName: string; japaneseLabel: string;
        englishLabel: string; fiboModule: string; usageType: string;
        definition: string; m1Usage: string;
      }>(`MATCH (n:FiboClass) RETURN
            n.fiboUri       AS fiboUri,
            n.localName     AS localName,
            n.japaneseLabel AS japaneseLabel,
            n.englishLabel  AS englishLabel,
            n.fiboModule    AS fiboModule,
            n.usageType     AS usageType,
            n.definition    AS definition,
            n.m1Usage       AS m1Usage
          ORDER BY n.fiboModule, n.localName`);
      if (records.length > 0) {
        return res.json(records.map((r, i) => ({ id: `fc-neo-${String(i + 1).padStart(2, "0")}`, ...r, source: "neo4j" })));
      }
    } catch (err) {
      req.log.warn({ err }, "Neo4j FiboClass query failed — falling back to in-memory");
    }
  }
  return res.json(fiboClasses);
});

router.get("/fibo/classes", async (req, res) => {
  if (isNeo4jConnected()) {
    try {
      const records = await runCypher<{
        fiboUri: string; localName: string; japaneseLabel: string;
        englishLabel: string; fiboModule: string; usageType: string;
        definition: string; m1Usage: string;
      }>(`MATCH (n:FiboClass) RETURN
            n.fiboUri       AS fiboUri,
            n.localName     AS localName,
            n.japaneseLabel AS japaneseLabel,
            n.englishLabel  AS englishLabel,
            n.fiboModule    AS fiboModule,
            n.usageType     AS usageType,
            n.definition    AS definition,
            n.m1Usage       AS m1Usage
          ORDER BY n.fiboModule, n.localName`);
      if (records.length > 0) {
        return res.json(records.map((r, i) => ({ id: `fc-neo-${String(i + 1).padStart(2, "0")}`, ...r, source: "neo4j" })));
      }
    } catch (err) {
      req.log.warn({ err }, "Neo4j FiboClass/classes query failed — falling back to in-memory");
    }
  }
  return res.json(fiboClasses);
});

// GET /fibo/hierarchy — FIBO class hierarchy (SUB_CLASS_OF relationships)
router.get("/fibo/hierarchy", async (_req, res) => {
  if (isNeo4jConnected()) {
    try {
      const records = await runCypher<{ child: string; parent: string; childLabel: string; parentLabel: string }>(
        `MATCH (child:FiboClass)-[:SUB_CLASS_OF]->(parent:FiboClass)
         RETURN child.localName AS child, parent.localName AS parent,
                child.japaneseLabel AS childLabel, parent.japaneseLabel AS parentLabel
         ORDER BY parent.localName, child.localName`
      );
      return res.json({ hierarchy: records, source: "neo4j" });
    } catch (_) { /* fall through */ }
  }
  return res.json({ hierarchy: [], source: "in-memory" });
});

// GET /fibo/stats — graph statistics
router.get("/fibo/stats", async (_req, res) => {
  if (isNeo4jConnected()) {
    try {
      const [counts] = await runCypher<{
        customers: number; instruments: number; solicitations: number;
        assessments: number; violations: number; alerts: number;
        fiboClasses: number; swrlRules: number; relationships: number;
      }>(`MATCH (n) WITH n
          WITH
            sum(CASE WHEN n:CustomerAccountHolder THEN 1 ELSE 0 END) AS customers,
            sum(CASE WHEN n:FinancialInstrument    THEN 1 ELSE 0 END) AS instruments,
            sum(CASE WHEN n:SolicitationRecord     THEN 1 ELSE 0 END) AS solicitations,
            sum(CASE WHEN n:SuitabilityAssessment  THEN 1 ELSE 0 END) AS assessments,
            sum(CASE WHEN n:SuitabilityViolation   THEN 1 ELSE 0 END) AS violations,
            sum(CASE WHEN n:ComplianceAlert        THEN 1 ELSE 0 END) AS alerts,
            sum(CASE WHEN n:FiboClass              THEN 1 ELSE 0 END) AS fiboClasses,
            sum(CASE WHEN n:SwrlRule               THEN 1 ELSE 0 END) AS swrlRules
          RETURN customers, instruments, solicitations, assessments,
                 violations, alerts, fiboClasses, swrlRules`);
      const [relCount] = await runCypher<{ relationships: number }>(
        `MATCH ()-[r]->() RETURN count(r) AS relationships`
      );
      return res.json({ ...counts, relationships: relCount?.relationships ?? 0, source: "neo4j" });
    } catch (_) { /* fall through */ }
  }
  return res.json({
    customers: 6, instruments: 8, solicitations: 6,
    assessments: 0, violations: 0, alerts: 0,
    fiboClasses: fiboClasses.length, swrlRules: 16,
    relationships: 0, source: "in-memory"
  });
});

// GET /fibo/swrl-rules — SwrlRule nodes from Neo4j
router.get("/fibo/swrl-rules", async (req, res) => {
  if (isNeo4jConnected()) {
    try {
      const records = await runCypher<{
        ruleId: string; ruleType: string; ruleName: string; description: string;
        legalBasis: string; severity: string; requiredAction: string;
        triggerCondition: string; inferenceResult: string; fireCount: number;
        fiboReferences: string[];
      }>(`MATCH (r:SwrlRule)
          RETURN r.ruleId AS ruleId, r.ruleType AS ruleType,
                 r.ruleName AS ruleName, r.description AS description,
                 r.legalBasis AS legalBasis, r.severity AS severity,
                 r.requiredAction AS requiredAction,
                 r.triggerCondition AS triggerCondition,
                 r.inferenceResult AS inferenceResult,
                 r.fireCount AS fireCount,
                 r.fiboReferences AS fiboReferences
          ORDER BY r.ruleId`);
      if (records.length > 0) {
        return res.json(records.map((r) => ({ ...r, source: "neo4j" })));
      }
    } catch (err) {
      req.log.warn({ err }, "Neo4j SwrlRule query failed");
    }
  }
  return res.json([]);
});

// GET /fibo/violations — SuitabilityViolation nodes from Neo4j
router.get("/fibo/violations", async (req, res) => {
  if (isNeo4jConnected()) {
    try {
      const records = await runCypher<{
        violationId: string; violationCode: string; severity: string;
        detectedAt: string; status: string; requiredAction: string;
        legalBasis: string; ruleId: string;
        customerName: string; customerId: string;
        instrumentName: string; instrumentId: string;
        solicitationId: string;
      }>(`MATCH (c:CustomerAccountHolder)-[:HAS_SOLICITATION_RECORD]->(s:SolicitationRecord)
              -[:SOLICITS_INSTRUMENT]->(fi:FinancialInstrument),
              (s)-[:HAS_ASSESSMENT]->(a:SuitabilityAssessment)
              -[:FLAGS_VIOLATION]->(v:SuitabilityViolation)
          RETURN v.violationId AS violationId, v.violationCode AS violationCode,
                 v.severity AS severity, v.detectedAt AS detectedAt,
                 v.status AS status, v.requiredAction AS requiredAction,
                 v.legalBasis AS legalBasis, v.ruleId AS ruleId,
                 c.name AS customerName, c.customerId AS customerId,
                 fi.instrumentName AS instrumentName, fi.instrumentId AS instrumentId,
                 s.solicitationId AS solicitationId
          ORDER BY v.detectedAt DESC`);
      if (records.length > 0) {
        return res.json(records.map((r) => ({ ...r, source: "neo4j" })));
      }
    } catch (err) {
      req.log.warn({ err }, "Neo4j violations query failed");
    }
  }
  return res.json([]);
});

// POST /fibo/reseed — trigger a full Neo4j re-seed (admin use)
router.post("/fibo/reseed", async (req, res) => {
  try {
    const result = await clearAndReseed();
    req.log.info(result, "Neo4j re-seed triggered");
    return res.json(result);
  } catch (err) {
    req.log.error({ err }, "Neo4j re-seed failed");
    return res.status(500).json({ error: "Re-seed failed", detail: String(err) });
  }
});

// GET /fibo/:id — single FiboClass by localName or URI
router.get("/fibo/:id", async (req, res) => {
  if (isNeo4jConnected()) {
    try {
      const [record] = await runCypher<{
        fiboUri: string; localName: string; japaneseLabel: string;
        englishLabel: string; fiboModule: string; usageType: string;
        definition: string; m1Usage: string;
      }>(`MATCH (n:FiboClass)
          WHERE n.localName = $id OR n.fiboUri = $id
          RETURN n.fiboUri AS fiboUri, n.localName AS localName,
                 n.japaneseLabel AS japaneseLabel, n.englishLabel AS englishLabel,
                 n.fiboModule AS fiboModule, n.usageType AS usageType,
                 n.definition AS definition, n.m1Usage AS m1Usage
          LIMIT 1`,
        { id: req.params.id }
      );
      if (record) {
        return res.json({ ...record, source: "neo4j" });
      }
    } catch (_) { /* fall through */ }
  }

  const fc = fiboClasses.find((f) => f.id === req.params.id || f.localName === req.params.id);
  if (!fc) return res.status(404).json({ error: "FIBO class not found" });
  return res.json(fc);
});

export default router;
