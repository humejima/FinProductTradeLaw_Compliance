import { Router, type IRouter } from "express";
import healthRouter from "./health";
import m1Router from "./m1";
import m2Router from "./m2";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/m1", m1Router);
router.use("/m2", m2Router);

export default router;
