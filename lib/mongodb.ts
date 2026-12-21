import { MongoClient, type Collection } from "mongodb";
import type { OrderLineItem, OrderStatus } from "./order-types";

export interface EncryptedCustomerData {
  name: string;
  phone: string;
  email: string;
  address: string;
  complement: string;
  notes: string;
}

export interface OrderDocument {
  code: string;
  accessToken: string;
  status: OrderStatus;
  firstName: string;
  encryptedCustomer: EncryptedCustomerData;
  regionId: string;
  regionName: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  pixPayload: string;
  createdAt: Date;
  updatedAt: Date;
  paidAt: Date | null;
  pixNotifiedAt: Date | null;
}

interface MongoGlobalCache {
  clientPromise?: Promise<MongoClient>;
  indexesReady?: boolean;
}

const globalForMongo = globalThis as typeof globalThis & {
  __empanadasMongo?: MongoGlobalCache;
};

if (!globalForMongo.__empanadasMongo) {
  globalForMongo.__empanadasMongo = {};
}

const mongoCache = globalForMongo.__empanadasMongo;

function getMongoClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI não configurada.");
  }

  if (!mongoCache.clientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    mongoCache.clientPromise = client.connect().catch((error) => {
      mongoCache.clientPromise = undefined;
      throw error;
    });
  }

  return mongoCache.clientPromise;
}

export async function getOrdersCollection(): Promise<Collection<OrderDocument>> {
  const client = await getMongoClientPromise();
  const dbName = process.env.MONGODB_DB?.trim() || "empanadas_da_re";
  const collection = client.db(dbName).collection<OrderDocument>("orders");

  if (!mongoCache.indexesReady) {
    await Promise.all([
      collection.createIndex({ code: 1 }, { unique: true }),
      collection.createIndex({ createdAt: -1 }),
      collection.createIndex({ status: 1 }),
    ]);
    mongoCache.indexesReady = true;
  }

  return collection;
}
