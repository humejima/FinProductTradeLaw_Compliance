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

async function start() {
  // Listen first so the deployment platform sees the port immediately
  await new Promise<void>((resolve, reject) => {
    app.listen(port, (err) => {
      if (err) {
        logger.error({ err }, "Error listening on port");
        reject(err);
        return;
      }
      logger.info({ port }, "Server listening");
      resolve();
    });
  });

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
