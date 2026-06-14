import { Router, type IRouter } from "express";
import healthRouter from "./health";
import m1Router from "./m1";
import m2Router from "./m2";
import m3Router from "./m3";
import b1Router from "./b1";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/m1", m1Router);
router.use("/m2", m2Router);
router.use("/m3", m3Router);
router.use("/b1", b1Router);

export default router;
