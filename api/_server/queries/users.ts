import type { User, InsertUser } from "../../../db/schema.js";
import { getDb } from "./connection.js";
import { env } from "../lib/env.js";

function mapUser(doc: any): User | undefined {
  if (!doc) return undefined;
  return {
    id: doc._id.toString(),
    unionId: doc.unionId,
    name: doc.name,
    email: doc.email,
    password: doc.password,
    avatar: doc.avatar,
    role: doc.role || "user",
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    lastSignInAt: doc.lastSignInAt,
  };
}

export async function findUserByUnionId(unionId: string): Promise<User | undefined> {
  const doc = await getDb().collection("users").findOne({ unionId });
  return mapUser(doc);
}

export async function upsertUser(data: InsertUser) {
  const values = { ...data };
  const updateSet: any = {
    lastSignInAt: new Date(),
    updatedAt: new Date(),
    ...data,
  };

  if (
    values.role === undefined &&
    values.unionId &&
    values.unionId === env.ownerUnionId
  ) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  delete values.id;
  delete updateSet.id;

  await getDb()
    .collection("users")
    .updateOne(
      { unionId: data.unionId },
      {
        $set: updateSet,
        $setOnInsert: {
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
}
