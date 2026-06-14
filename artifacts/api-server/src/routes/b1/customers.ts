import { Router } from "express";
import {
  corporateCustomerStore,
  corporateCustomers,
  generateId,
  type CorporateCustomer,
} from "../../lib/seed-data";
import { runCypher, isNeo4jConnected } from "../../lib/neo4j";

const router = Router();

// ── Neo4j helpers ─────────────────────────────────────────────────────────────

async function getCorpCustomersFromNeo4j(): Promise<CorporateCustomer[] | null> {
  if (!isNeo4jConnected()) return null;
  try {
    type Row = {
      corporateId: string;
      companyName: string;
      industry: string;
      capital: string;
      employees: number;
      hq: string;
      rank: string;
      isProfessional: boolean;
      isHedgePurpose: boolean;
      derivativeExp: string;
      riskTolBand: string;
      creditLineApproved: boolean;
      latestProduct: string;
      fiboClass: string;
      intermediateClasses: string[];
      hedgePurposeVerified: boolean;
      solicitationConsentDate: string | null;
      consentStatus: string;
      violations: number;
      status: string;
      registeredDate: string;
      createdAt: string;
    };
    const rows = await runCypher<Row>(
      `MATCH (n:CorporateCustomer)
       RETURN
         n.corporateId            AS corporateId,
         n.companyName            AS companyName,
         n.industry               AS industry,
         n.capital                AS capital,
         n.employees              AS employees,
         n.hq                     AS hq,
         n.rank                   AS rank,
         n.isProfessional         AS isProfessional,
         n.isHedgePurpose         AS isHedgePurpose,
         n.derivativeExp          AS derivativeExp,
         n.riskTolBand            AS riskTolBand,
         n.creditLineApproved     AS creditLineApproved,
         n.latestProduct          AS latestProduct,
         n.fiboClass              AS fiboClass,
         n.intermediateClasses    AS intermediateClasses,
         n.hedgePurposeVerified   AS hedgePurposeVerified,
         n.solicitationConsentDate AS solicitationConsentDate,
         n.consentStatus          AS consentStatus,
         n.violations             AS violations,
         n.status                 AS status,
         n.registeredDate         AS registeredDate,
         n.createdAt              AS createdAt
       ORDER BY n.createdAt`
    );
    if (rows.length === 0) return null;
    return rows.map((r) => ({
      id: `cc-${r.corporateId.toLowerCase()}`,
      corporateId: r.corporateId,
      companyName: r.companyName,
      industry: r.industry,
      capital: r.capital,
      employees: typeof r.employees === "object" ? Number((r.employees as { low?: number; toNumber?: () => number }).toNumber?.() ?? (r.employees as { low: number }).low) : r.employees,
      hq: r.hq,
      rank: r.rank as "A" | "B" | "C",
      isProfessional: r.isProfessional,
      isHedgePurpose: r.isHedgePurpose,
      derivativeExp: r.derivativeExp as CorporateCustomer["derivativeExp"],
      riskTolBand: r.riskTolBand as CorporateCustomer["riskTolBand"],
      creditLineApproved: r.creditLineApproved,
      latestProduct: r.latestProduct,
      fiboClass: r.fiboClass,
      intermediateClasses: r.intermediateClasses ?? [],
      suitabilityProfile: {
        hedgePurposeVerified: r.hedgePurposeVerified,
        solicitationConsentDate: r.solicitationConsentDate ?? null,
        consentStatus: r.consentStatus as "confirmed" | "pending" | "refused",
      },
      violations: typeof r.violations === "object" ? Number((r.violations as { low?: number; toNumber?: () => number }).toNumber?.() ?? (r.violations as { low: number }).low) : r.violations,
      status: r.status as "ok" | "warning" | "alert",
      registeredDate: r.registeredDate,
      createdAt: r.createdAt,
    }));
  } catch {
    return null;
  }
}

async function getCorpCustomerByIdFromNeo4j(
  corporateId: string
): Promise<CorporateCustomer | null> {
  if (!isNeo4jConnected()) return null;
  try {
    type Row = {
      corporateId: string;
      companyName: string;
      industry: string;
      capital: string;
      employees: { low: number; toNumber?: () => number } | number;
      hq: string;
      rank: string;
      isProfessional: boolean;
      isHedgePurpose: boolean;
      derivativeExp: string;
      riskTolBand: string;
      creditLineApproved: boolean;
      latestProduct: string;
      fiboClass: string;
      intermediateClasses: string[];
      hedgePurposeVerified: boolean;
      solicitationConsentDate: string | null;
      consentStatus: string;
      violations: { low: number; toNumber?: () => number } | number;
      status: string;
      registeredDate: string;
      createdAt: string;
    };
    const rows = await runCypher<Row>(
      `MATCH (n:CorporateCustomer {corporateId: $corporateId})
       RETURN
         n.corporateId            AS corporateId,
         n.companyName            AS companyName,
         n.industry               AS industry,
         n.capital                AS capital,
         n.employees              AS employees,
         n.hq                     AS hq,
         n.rank                   AS rank,
         n.isProfessional         AS isProfessional,
         n.isHedgePurpose         AS isHedgePurpose,
         n.derivativeExp          AS derivativeExp,
         n.riskTolBand            AS riskTolBand,
         n.creditLineApproved     AS creditLineApproved,
         n.latestProduct          AS latestProduct,
         n.fiboClass              AS fiboClass,
         n.intermediateClasses    AS intermediateClasses,
         n.hedgePurposeVerified   AS hedgePurposeVerified,
         n.solicitationConsentDate AS solicitationConsentDate,
         n.consentStatus          AS consentStatus,
         n.violations             AS violations,
         n.status                 AS status,
         n.registeredDate         AS registeredDate,
         n.createdAt              AS createdAt`,
      { corporateId }
    );
    if (rows.length === 0) return null;
    const r = rows[0]!;
    const toNum = (v: { low: number; toNumber?: () => number } | number) =>
      typeof v === "object" ? (v.toNumber?.() ?? v.low) : v;
    return {
      id: `cc-${r.corporateId.toLowerCase()}`,
      corporateId: r.corporateId,
      companyName: r.companyName,
      industry: r.industry,
      capital: r.capital,
      employees: toNum(r.employees as { low: number; toNumber?: () => number } | number),
      hq: r.hq,
      rank: r.rank as "A" | "B" | "C",
      isProfessional: r.isProfessional,
      isHedgePurpose: r.isHedgePurpose,
      derivativeExp: r.derivativeExp as CorporateCustomer["derivativeExp"],
      riskTolBand: r.riskTolBand as CorporateCustomer["riskTolBand"],
      creditLineApproved: r.creditLineApproved,
      latestProduct: r.latestProduct,
      fiboClass: r.fiboClass,
      intermediateClasses: r.intermediateClasses ?? [],
      suitabilityProfile: {
        hedgePurposeVerified: r.hedgePurposeVerified,
        solicitationConsentDate: r.solicitationConsentDate ?? null,
        consentStatus: r.consentStatus as "confirmed" | "pending" | "refused",
      },
      violations: toNum(r.violations as { low: number; toNumber?: () => number } | number),
      status: r.status as "ok" | "warning" | "alert",
      registeredDate: r.registeredDate,
      createdAt: r.createdAt,
    };
  } catch {
    return null;
  }
}

// ── Routes ────────────────────────────────────────────────────────────────────

router.get("/customers", async (req, res) => {
  const neo4jData = await getCorpCustomersFromNeo4j();
  if (neo4jData) {
    return res.json({
      data: neo4jData,
      source: "neo4j",
      total: neo4jData.length,
    });
  }
  const data = Array.from(corporateCustomerStore.values());
  return res.json({ data, source: "memory", total: data.length });
});

router.post("/customers", (req, res) => {
  const body = req.body as Omit<CorporateCustomer, "id" | "createdAt">;
  const id = `cc-${generateId().slice(0, 8)}`;
  const corporateId = `CC-B1-${String(corporateCustomerStore.size + 1).padStart(3, "0")}`;

  const intermediateClasses: string[] = ["CorporateAccountHolder"];
  if (body.derivativeExp === "ExpNone" || body.derivativeExp === "ExpLow") {
    intermediateClasses.push("LowDerivativeExpAccountHolder");
  }
  if (body.isProfessional) intermediateClasses.push("ProfessionalInvestorAccountHolder");

  const customer: CorporateCustomer = {
    ...body,
    id,
    corporateId,
    intermediateClasses,
    createdAt: new Date().toISOString(),
  };
  corporateCustomerStore.set(id, customer);
  req.log.info({ corporateId }, "CorporateCustomer created");
  return res.status(201).json(customer);
});

router.get("/customers/:id", async (req, res) => {
  const paramId = req.params.id;

  // Try Neo4j first
  const neo4jCustomer = await getCorpCustomerByIdFromNeo4j(paramId.toUpperCase());
  if (neo4jCustomer) {
    return res.json({ data: neo4jCustomer, source: "neo4j" });
  }

  // In-memory fallback: lookup by id or corporateId
  const c =
    corporateCustomerStore.get(paramId) ??
    [...corporateCustomerStore.values()].find(
      (c) => c.corporateId === paramId || c.corporateId === paramId.toUpperCase()
    );
  if (!c) return res.status(404).json({ error: "Corporate customer not found" });
  return res.json({ data: c, source: "memory" });
});

router.get("/stats", async (_req, res) => {
  const data = await getCorpCustomersFromNeo4j() ?? Array.from(corporateCustomerStore.values());
  const source = isNeo4jConnected() ? "neo4j" : "memory";

  return res.json({
    source,
    total: data.length,
    withViolations: data.filter((c) => c.violations > 0).length,
    professional: data.filter((c) => c.isProfessional).length,
    hedgePurpose: data.filter((c) => c.isHedgePurpose).length,
    alertCount: data.filter((c) => c.status === "alert").length,
    warningCount: data.filter((c) => c.status === "warning").length,
    okCount: data.filter((c) => c.status === "ok").length,
    byRank: {
      A: data.filter((c) => c.rank === "A").length,
      B: data.filter((c) => c.rank === "B").length,
      C: data.filter((c) => c.rank === "C").length,
    },
    fiboInstances: {
      CorporateCustomer: data.length,
      CorporateAccountHolder: data.length,
      ProfessionalInvestorAccountHolder: data.filter((c) => c.isProfessional).length,
      LowDerivativeExpAccountHolder: data.filter(
        (c) => c.derivativeExp === "ExpNone" || c.derivativeExp === "ExpLow"
      ).length,
    },
  });
});

export default router;
