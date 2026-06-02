import { Router } from "express";
import { articles } from "../../lib/seed-data";

const router = Router();

router.get("/articles", (_req, res) => {
  res.json(articles);
});

router.get("/articles/:id", (req, res) => {
  const article = articles.find((a) => a.id === req.params.id);
  if (!article) return res.status(404).json({ error: "Article not found" });
  return res.json(article);
});

export default router;
