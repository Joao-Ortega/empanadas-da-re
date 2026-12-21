import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqualStr } from "@/lib/crypto";
import { getOrdersCollection } from "@/lib/mongodb";
import type { PublicOrderDTO } from "@/lib/order-types";
import { generatePixQrDataUrl } from "@/lib/pix";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const token = request.nextUrl.searchParams.get("t")?.trim() ?? "";

  if (!code || !token) {
    return NextResponse.json(
      { error: "Pedido não encontrado." },
      { status: 404 }
    );
  }

  try {
    const collection = await getOrdersCollection();
    const doc = await collection.findOne({ code: code.toUpperCase() });

    if (!doc || !timingSafeEqualStr(token, doc.accessToken)) {
      return NextResponse.json(
        { error: "Pedido não encontrado." },
        { status: 404 }
      );
    }

    const pixQrDataUrl = await generatePixQrDataUrl(doc.pixPayload);
    const pixBankLabel = process.env.PIX_BANK_LABEL?.trim() || null;

    const payload: PublicOrderDTO = {
      code: doc.code,
      status: doc.status,
      firstName: doc.firstName,
      regionName: doc.regionName,
      items: doc.items,
      subtotal: doc.subtotal,
      deliveryFee: doc.deliveryFee,
      total: doc.total,
      pixPayload: doc.pixPayload,
      pixQrDataUrl,
      pixBankLabel,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
      paidAt: doc.paidAt ? doc.paidAt.toISOString() : null,
      pixNotifiedAt: doc.pixNotifiedAt
        ? doc.pixNotifiedAt.toISOString()
        : null,
    };

    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Erro ao consultar pedido:", error);
    return NextResponse.json(
      { error: "Não foi possível carregar os dados do pedido." },
      { status: 500 }
    );
  }
}
