import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated, setAdminSessionCookie } from "@/lib/admin-auth";
import { decryptText } from "@/lib/crypto";
import { getOrdersCollection } from "@/lib/mongodb";
import {
  ORDER_STATUS_LIST,
  type AdminOrderDTO,
  type OrderStatus,
} from "@/lib/order-types";

function safeDecrypt(value: string): string {
  try {
    return decryptText(value);
  } catch {
    return "[erro ao descriptografar]";
  }
}

export async function GET(request: NextRequest) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  await setAdminSessionCookie();

  const statusParam = request.nextUrl.searchParams.get("status")?.trim() ?? "";
  const validStatus = ORDER_STATUS_LIST.includes(statusParam as OrderStatus)
    ? (statusParam as OrderStatus)
    : null;

  try {
    const collection = await getOrdersCollection();
    const filter = validStatus ? { status: validStatus } : {};
    const docs = await collection
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    const orders: AdminOrderDTO[] = docs.map((doc) => ({
      code: doc.code,
      status: doc.status,
      customerName: safeDecrypt(doc.encryptedCustomer.name) || doc.firstName,
      phone: safeDecrypt(doc.encryptedCustomer.phone),
      email: safeDecrypt(doc.encryptedCustomer.email),
      regionName: doc.regionName,
      address: safeDecrypt(doc.encryptedCustomer.address),
      complement: safeDecrypt(doc.encryptedCustomer.complement),
      notes: safeDecrypt(doc.encryptedCustomer.notes),
      items: doc.items,
      subtotal: doc.subtotal,
      deliveryFee: doc.deliveryFee,
      total: doc.total,
      pixPayload: doc.pixPayload,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
      paidAt: doc.paidAt ? doc.paidAt.toISOString() : null,
      pixNotifiedAt: doc.pixNotifiedAt
        ? doc.pixNotifiedAt.toISOString()
        : null,
    }));

    return NextResponse.json(
      { orders },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Erro ao listar pedidos no admin:", error);
    return NextResponse.json(
      { error: "Erro ao consultar pedidos no banco de dados." },
      { status: 500 }
    );
  }
}
