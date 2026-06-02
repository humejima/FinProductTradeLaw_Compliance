import { Router } from "express";
import dashboardRouter from "./dashboard";
import articlesRouter from "./articles";
import requirementsRouter from "./requirements";
import swrlRulesRouter from "./swrl-rules";
import customersRouter from "./customers";
import instrumentsRouter from "./instruments";
import solicitationsRouter from "./solicitations";
import inferenceRouter from "./inference";
import violationsRouter from "./violations";
import alertsRouter from "./alerts";
import graphRouter from "./graph";
import fiboRouter from "./fibo";

const m1Router = Router();

m1Router.use(dashboardRouter);
m1Router.use(articlesRouter);
m1Router.use(requirementsRouter);
m1Router.use(swrlRulesRouter);
m1Router.use(customersRouter);
m1Router.use(instrumentsRouter);
m1Router.use(solicitationsRouter);
m1Router.use(inferenceRouter);
m1Router.use(violationsRouter);
m1Router.use(alertsRouter);
m1Router.use(graphRouter);
m1Router.use(fiboRouter);

export default m1Router;
