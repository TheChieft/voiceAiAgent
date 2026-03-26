import { Hono } from "hono";
import { app } from "./app";

const worker = new Hono();
worker.route("/", app);

export default worker;
