import { MongoClient, Db } from "mongodb";
import { env } from "../lib/env.js";

let client: MongoClient;
let dbInstance: Db;

export function getDb(): Db {
  if (!dbInstance) {
    const url = env.databaseUrl || "mongodb://localhost:27017/digital-port";
    client = new MongoClient(url);
    dbInstance = client.db();
  }
  return dbInstance;
}
