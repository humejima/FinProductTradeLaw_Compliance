import neo4j, { type Driver, type Session } from "neo4j-driver";
import { logger } from "./logger";

let driver: Driver | null = null;
let _connected = false;

export function isNeo4jConnected(): boolean {
  return _connected;
}

export async function initNeo4j(): Promise<void> {
  const uri = process.env.NEO4J_URI;
  const user = process.env.NEO4J_USER ?? "neo4j";
  const password = process.env.NEO4J_PASSWORD;
  const database = process.env.NEO4J_DATABASE;

  if (!uri || !password) {
    logger.warn("NEO4J_URI or NEO4J_PASSWORD not set — running without Neo4j (in-memory mode)");
    return;
  }

  try {
    driver = neo4j.driver(uri, neo4j.auth.basic(user, password));
    await driver.verifyConnectivity({ database });
    _connected = true;
    logger.info({ uri, database }, "Neo4j connected");
  } catch (err) {
    logger.warn({ err }, "Neo4j connection failed — falling back to in-memory mode");
    driver = null;
    _connected = false;
  }
}

export function getDriver(): Driver | null {
  return driver;
}

export function getDatabase(): string {
  return process.env.NEO4J_DATABASE ?? "neo4j";
}

export async function runCypher<T = Record<string, unknown>>(
  cypher: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  if (!driver || !_connected) return [];
  const session: Session = driver.session({ database: getDatabase() });
  try {
    const result = await session.run(cypher, params);
    return result.records.map((r) => r.toObject() as T);
  } finally {
    await session.close();
  }
}

export async function closeNeo4j(): Promise<void> {
  if (driver) {
    await driver.close();
    driver = null;
    _connected = false;
  }
}
