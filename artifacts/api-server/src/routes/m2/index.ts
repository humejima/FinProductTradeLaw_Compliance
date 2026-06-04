import { Router } from "express";
import dashboardRouter from "./dashboard";
import explanationsRouter from "./explanations";
import violationsRouter from "./violations";

const m2Router = Router();

m2Router.use(dashboardRouter);
m2Router.use(explanationsRouter);
m2Router.use(violationsRouter);

export default m2Router;
