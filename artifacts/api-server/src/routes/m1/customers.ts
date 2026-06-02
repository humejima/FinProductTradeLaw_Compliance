import { Router } from "express";
import { customerStore, generateId, type Customer } from "../../lib/seed-data";

const router = Router();

router.get("/customers", (_req, res) => {
  res.json(Array.from(customerStore.values()));
});

router.post("/customers", (req, res) => {
  const body = req.body as Omit<Customer, "id" | "createdAt" | "intermediateClasses">;
  const id = `cust-${generateId().slice(0, 8)}`;
  const customerId = `C-${String(customerStore.size + 1).padStart(5, "0")}`;

  // Compute intermediate classes
  const intermediateClasses: string[] = [];
  if (body.ageBand === "Age75Plus") intermediateClasses.push("ElderlyCustomerAccountHolder");
  if (body.financialAssetBand === "AssetLt3M") intermediateClasses.push("LowAssetAccountHolder");
  const hasDeriveExp = body.experienceBands?.some(
    (e) =>
      (e.category === "CatDerivative" || e.category === "CatStructured" || e.category === "CatCrypto") &&
      e.band !== "ExpNone"
  );
  if (!hasDeriveExp) intermediateClasses.push("LowDerivativeExperienceAccountHolder");
  if (
    (body.riskToleranceBand === "RiskTolNone" && body.investmentObjective === "ObjPreserve") ||
    (body.riskToleranceBand === "RiskTolLow" && body.investmentObjective === "ObjStable")
  ) {
    intermediateClasses.push("CapitalPreservationAccountHolder");
  }

  const customer: Customer = {
    id,
    customerId,
    ...body,
    intermediateClasses,
    createdAt: new Date().toISOString(),
  };
  customerStore.set(id, customer);
  req.log.info({ customerId }, "Customer created");
  res.status(201).json(customer);
});

router.get("/customers/:id", (req, res) => {
  const c = customerStore.get(req.params.id) ?? [...customerStore.values()].find((c) => c.customerId === req.params.id);
  if (!c) return res.status(404).json({ error: "Customer not found" });
  return res.json(c);
});

router.put("/customers/:id", (req, res) => {
  const c = customerStore.get(req.params.id);
  if (!c) return res.status(404).json({ error: "Customer not found" });
  const body = req.body as Partial<Customer>;

  // Recompute intermediate classes
  const updated = { ...c, ...body };
  const intermediateClasses: string[] = [];
  if (updated.ageBand === "Age75Plus") intermediateClasses.push("ElderlyCustomerAccountHolder");
  if (updated.financialAssetBand === "AssetLt3M") intermediateClasses.push("LowAssetAccountHolder");
  const hasDeriveExp = updated.experienceBands?.some(
    (e) =>
      (e.category === "CatDerivative" || e.category === "CatStructured" || e.category === "CatCrypto") &&
      e.band !== "ExpNone"
  );
  if (!hasDeriveExp) intermediateClasses.push("LowDerivativeExperienceAccountHolder");
  if (
    (updated.riskToleranceBand === "RiskTolNone" && updated.investmentObjective === "ObjPreserve") ||
    (updated.riskToleranceBand === "RiskTolLow" && updated.investmentObjective === "ObjStable")
  ) {
    intermediateClasses.push("CapitalPreservationAccountHolder");
  }
  updated.intermediateClasses = intermediateClasses;

  customerStore.set(req.params.id, updated);
  req.log.info({ id: req.params.id }, "Customer updated");
  return res.json(updated);
});

export default router;
