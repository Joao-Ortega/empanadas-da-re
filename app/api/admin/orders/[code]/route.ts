import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated, setAdminSessionCookie } from "@/lib/admin-auth";
import { getOrdersCollection } from "@/lib/mongodb";
import { ORDER_STATUS_LIST, type OrderStatus } from "@/lib/order-types";

const patchSchema = z.object({
  status: z.enum(ORDER_STATUS_LIST as [OrderStatus, ...OrderStatus[]]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  await setAdminSessionCookie();

  const { code } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status inválido." }, { status: 400 });
  }

  try {
    const collection = await getOrdersCollection();
    const upperCode = code.toUpperCase();
    const existing = await collection.findOne({ code: upperCode });

    if (!existing) {
      return NextResponse.json(
        { error: "Pedido não encontrado." },
        { status: 404 }
      );
    }

    const now = new Date();
    const nextStatus = parsed.data.status;
    const paidAt =
      nextStatus === "paid" && !existing.paidAt ? now : existing.paidAt;

    await collection.updateOne(
      { code: upperCode },
      {
        $set: {
          status: nextStatus,
          updatedAt: now,
          paidAt,
        },
      }
    );

    return NextResponse.json({
      ok: true,
      status: nextStatus,
      updatedAt: now.toISOString(),
      paidAt: paidAt ? paidAt.toISOString() : null,
    });
  } catch (error) {
    console.error("Erro ao atualizar status do pedido:", error);
    return NextResponse.json(
      { error: "Não foi possível atualizar o status." },
      { status: 500 }
    );
  }
}
