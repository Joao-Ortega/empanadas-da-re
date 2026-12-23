import { NextResponse } from "next/server";
import { z } from "zod";
import {
  MENU_ITEMS,
  MIN_ORDER_TOTAL_UNITS,
  MIN_QUANTITY_PER_FLAVOR,
  calculateCartTotals,
} from "@/data/empanadas";
import {
  encryptText,
  generateAccessToken,
  generateOrderCode,
} from "@/lib/crypto";
import { getOrdersCollection } from "@/lib/mongodb";
import { getSiteOriginFromRequest, notifyNewPixOrder } from "@/lib/notify";
import { buildPixPayload } from "@/lib/pix";

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        itemId: z.number().int().positive(),
        quantity: z
          .number()
          .int()
          .min(
            MIN_QUANTITY_PER_FLAVOR,
            `O pedido mínimo é de ${MIN_QUANTITY_PER_FLAVOR} unidades por sabor.`
          )
          .max(100),
      })
    )
    .min(1, "Adicione ao menos uma empanada ao pedido.")
    .max(20),
  customer: z.object({
    name: z.string().trim().min(2, "Informe seu nome completo.").max(120),
    phone: z
      .string()
      .trim()
      .refine(
        (val) => val.replace(/\D/g, "").length >= 10,
        "Informe um WhatsApp válido com DDD."
      ),
    email: z
      .string()
      .trim()
      .max(160)
      .optional()
      .default("")
      .refine(
        (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        "Informe um e-mail válido."
      ),
    regionId: z.string().trim().min(1, "Selecione sua região de entrega."),
    address: z
      .string()
      .trim()
      .min(6, "Informe seu endereço completo.")
      .max(260),
    complement: z.string().trim().max(160).optional().default(""),
    notes: z.string().trim().max(400).optional().default(""),
  }),
});

function hasRequiredServerConfig(): string[] {
  const missing: string[] = [];
  if (!process.env.MONGODB_URI?.trim()) missing.push("MONGODB_URI");
  if (!process.env.PIX_KEY?.trim()) missing.push("PIX_KEY");
  const encKey = process.env.ORDER_ENCRYPTION_KEY?.trim() ?? "";
  if (!/^[0-9a-fA-F]{64}$/.test(encKey)) missing.push("ORDER_ENCRYPTION_KEY");
  return missing;
}

export async function POST(request: Request) {
  const missing = hasRequiredServerConfig();
  if (missing.length > 0) {
    return NextResponse.json(
      {
        error:
          "O pagamento via Pix online ainda está em configuração no servidor. Você pode concluir seu pedido normalmente pelo WhatsApp!",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dados do pedido inválidos." },
      { status: 400 }
    );
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message ?? "Verifique os dados informados." },
      { status: 400 }
    );
  }

  const { items, customer } = parsed.data;
  const hasUnavailableItem = items.some((entry) => {
    const found = MENU_ITEMS.find((candidate) => candidate.id === entry.itemId);
    return !found || found.comingSoon;
  });
  if (hasUnavailableItem) {
    return NextResponse.json(
      { error: "Um ou mais sabores escolhidos ainda não estão disponíveis." },
      { status: 400 }
    );
  }

  const totals = calculateCartTotals(items, customer.regionId);

  if (totals.items.length === 0 || totals.subtotal <= 0) {
    return NextResponse.json(
      { error: "Seu carrinho está vazio ou contém itens inválidos." },
      { status: 400 }
    );
  }

  if (totals.itemCount < MIN_ORDER_TOTAL_UNITS) {
    return NextResponse.json(
      {
        error: `O pedido mínimo é de ${MIN_ORDER_TOTAL_UNITS} empanadas no total (mínimo de ${MIN_QUANTITY_PER_FLAVOR} unidades por sabor).`,
      },
      { status: 400 }
    );
  }

  if (!totals.region) {
    return NextResponse.json(
      { error: "Região de entrega inválida." },
      { status: 400 }
    );
  }

  if (totals.region.isCustom || totals.deliveryFee === null) {
    return NextResponse.json(
      {
        error:
          "Para 'Outra Região', finalize pelo WhatsApp para combinarmos o valor exato do frete.",
      },
      { status: 400 }
    );
  }

  try {
    const collection = await getOrdersCollection();
    const now = new Date();
    const firstName = customer.name.split(/\s+/)[0] || "Cliente";

    const lineItems = totals.items.map(({ item, quantity, lineTotal }) => ({
      itemId: item.id,
      name: item.name,
      unitPrice: item.price,
      quantity,
      lineTotal,
    }));

    const encryptedCustomer = {
      name: encryptText(customer.name),
      phone: encryptText(customer.phone),
      email: encryptText(customer.email),
      address: encryptText(customer.address),
      complement: encryptText(customer.complement),
      notes: encryptText(customer.notes),
    };

    const pixKey = process.env.PIX_KEY!.trim();
    const merchantName =
      process.env.PIX_MERCHANT_NAME?.trim() || "EMPANADAS DA RE";
    const merchantCity = process.env.PIX_MERCHANT_CITY?.trim() || "BRASILIA";
    const pixBankLabel = process.env.PIX_BANK_LABEL?.trim() || null;

    let code = "";
    let accessToken = "";
    let pixPayload = "";
    let inserted = false;

    for (let attempt = 0; attempt < 4; attempt += 1) {
      code = generateOrderCode();
      accessToken = generateAccessToken();
      pixPayload = buildPixPayload({
        pixKey,
        merchantName,
        merchantCity,
        amount: totals.total,
        txid: code,
      });

      try {
        await collection.insertOne({
          code,
          accessToken,
          status: "awaiting_pix",
          firstName,
          encryptedCustomer,
          regionId: totals.region.id,
          regionName: totals.region.name,
          items: lineItems,
          subtotal: totals.subtotal,
          deliveryFee: totals.deliveryFee,
          total: totals.total,
          pixPayload,
          createdAt: now,
          updatedAt: now,
          paidAt: null,
          pixNotifiedAt: null,
        });
        inserted = true;
        break;
      } catch (err) {
        const mongoErr = err as { code?: number };
        if (mongoErr?.code !== 11000) throw err;
      }
    }

    if (!inserted) {
      throw new Error("Não foi possível gerar um código de pedido único.");
    }

    await notifyNewPixOrder({
      code,
      customerName: customer.name,
      regionName: totals.region.name,
      items: lineItems,
      total: totals.total,
      bankLabel: pixBankLabel,
      siteOrigin: getSiteOriginFromRequest(request),
    });

    return NextResponse.json({ code, accessToken }, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar pedido Pix:", error);
    return NextResponse.json(
      {
        error:
          "Não foi possível registrar seu pedido agora. Tente novamente ou finalize pelo WhatsApp.",
      },
      { status: 500 }
    );
  }
}
