import { Router, type IRouter } from "express";
import healthRouter from "./health";
import m1Router from "./m1";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/m1", m1Router);

export default router;
