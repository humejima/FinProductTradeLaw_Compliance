import http from "node:http";
import app from "./app";
import { logger } from "./lib/logger";
import { initNeo4j } from "./lib/neo4j";
import { initNeo4jSeed } from "./lib/neo4j-seed";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const LISTEN_TIMEOUT_MS = 10_000;

async function start() {
  // Listen first so the deployment platform sees the port immediately.
  // We obtain the underlying http.Server from app.listen() and await the
  // 'listening' event directly — more reliable than the callback pattern
  // in Express 5 + Node.js 24.
  const server = http.createServer(app);

  const listenPromise = new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(
      () => reject(new Error(`Port ${port} did not open within ${LISTEN_TIMEOUT_MS / 1000}s`)),
      LISTEN_TIMEOUT_MS,
    ),
  );

  server.listen(port);

  await Promise.race([listenPromise, timeoutPromise]);

  // Synchronous write guarantees the message appears in deployment logs even
  // before the pino worker thread has fully initialised.
  process.stdout.write(`Server listening on port ${port}\n`);
  logger.info({ port }, "Server listening");

  // Neo4j init + seed run in the background after the port is open
  initNeo4j()
    .then(() => initNeo4jSeed())
    .catch((err) => {
      logger.error({ err }, "Neo4j init/seed failed — server continues in in-memory mode");
    });
}

start().catch((err) => {
  logger.error({ err }, "Failed to start server");
  process.exit(1);
});
