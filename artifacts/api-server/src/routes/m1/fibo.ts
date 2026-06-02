import { Router } from "express";
import { fiboClasses } from "../../lib/seed-data";

const router = Router();

router.get("/fibo", (_req, res) => {
  res.json(fiboClasses);
});

router.get("/fibo/classes", (_req, res) => {
  res.json(fiboClasses);
});

router.get("/fibo/:id", (req, res) => {
  const fc = fiboClasses.find((f) => f.id === req.params.id || f.localName === req.params.id);
  if (!fc) return res.status(404).json({ error: "FIBO class not found" });
  return res.json(fc);
});

export default router;
