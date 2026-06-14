import { Router } from "express";
import customersRouter from "./customers";

const b1Router = Router();

b1Router.use(customersRouter);

export default b1Router;
