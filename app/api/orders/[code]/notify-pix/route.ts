import { NextResponse } from "next/server";
import { z } from "zod";
import { decryptText, timingSafeEqualStr } from "@/lib/crypto";
import { getOrdersCollection } from "@/lib/mongodb";
import { getSiteOriginFromRequest, notifyPixDeclared } from "@/lib/notify";

const notifySchema = z.object({
  token: z.string().min(1),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const parsed = notifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Token inválido." }, { status: 400 });
  }

  try {
    const collection = await getOrdersCollection();
    const upperCode = code.toUpperCase();
    const doc = await collection.findOne({ code: upperCode });

    if (!doc || !timingSafeEqualStr(parsed.data.token, doc.accessToken)) {
      return NextResponse.json(
        { error: "Pedido não encontrado." },
        { status: 404 }
      );
    }

    if (doc.status !== "awaiting_pix") {
      return NextResponse.json({ ok: true, status: doc.status });
    }

    const now = new Date();
    await collection.updateOne(
      { code: upperCode, status: "awaiting_pix" },
      {
        $set: {
          status: "pix_notified",
          pixNotifiedAt: now,
          updatedAt: now,
        },
      }
    );

    let customerName = doc.firstName;
    try {
      customerName = decryptText(doc.encryptedCustomer.name) || doc.firstName;
    } catch {
      customerName = doc.firstName;
    }

    await notifyPixDeclared({
      code: doc.code,
      customerName,
      regionName: doc.regionName,
      items: doc.items,
      total: doc.total,
      bankLabel: process.env.PIX_BANK_LABEL?.trim() || null,
      siteOrigin: getSiteOriginFromRequest(request),
    });

    return NextResponse.json({ ok: true, status: "pix_notified" });
  } catch (error) {
    console.error("Erro ao notificar pagamento Pix:", error);
    return NextResponse.json(
      { error: "Não foi possível enviar o aviso agora." },
      { status: 500 }
    );
  }
}
