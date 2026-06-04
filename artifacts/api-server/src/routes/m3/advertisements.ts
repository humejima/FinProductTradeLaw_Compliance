import { Router } from "express";
import { advertisementStore } from "../../lib/seed-data-m3";

const router = Router();

router.get("/advertisements", (req, res) => {
  res.json(Array.from(advertisementStore.values()));
});

router.get("/advertisements/:id", (req, res) => {
  const ad = advertisementStore.get(req.params.id);
  if (!ad) return res.status(404).json({ error: "Not found" });
  res.json(ad);
});

export default router;
