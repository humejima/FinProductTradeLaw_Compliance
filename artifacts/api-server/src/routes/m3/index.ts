import { Router } from "express";
import dashboardRouter from "./dashboard";
import advertisementsRouter from "./advertisements";
import violationsRouter from "./violations";

const m3Router = Router();

m3Router.use(dashboardRouter);
m3Router.use(advertisementsRouter);
m3Router.use(violationsRouter);

export default m3Router;
