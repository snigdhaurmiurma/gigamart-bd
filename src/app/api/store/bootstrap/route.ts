import { NextRequest, NextResponse } from "next/server";
import {
  dbGetAddressesByOwner,
  dbGetAllCustomers,
  dbGetAllOrders,
  dbGetCategories,
  dbGetMessages,
  dbGetOrdersForCustomer,
  dbGetProducts,
  dbGetReviews,
  dbHealth,
  dbFindCustomerById,
  normalizeBdPhone,
  sanitizeDbError,
  toPublicCustomer,
} from "@/lib/db";
import { getCustomerSession, requireAdmin } from "@/lib/customerSession";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get("scope");
    const sessionOnly = scope === "session";

    const [categories, products, reviews, health] = sessionOnly
      ? [undefined, undefined, undefined, await dbHealth()]
      : await Promise.all([
          dbGetCategories(),
          dbGetProducts(),
          dbGetReviews(),
          dbHealth(),
        ]);

    const adminSession = requireAdmin(req);
    const custSession = getCustomerSession(req);

    let user = null;
    let addresses: Awaited<ReturnType<typeof dbGetAddressesByOwner>> = [];
    let orders: Awaited<ReturnType<typeof dbGetAllOrders>> = [];
    let customers: Awaited<ReturnType<typeof dbGetAllCustomers>> = [];
    let contactMessages: Awaited<ReturnType<typeof dbGetMessages>> = [];

    if (custSession) {
      const found = await dbFindCustomerById(custSession.id);
      if (found) {
        user = toPublicCustomer(found);
        const ownerKey = normalizeBdPhone(found.phone) || found.email.toLowerCase();
        addresses = await dbGetAddressesByOwner(ownerKey);
        if (!adminSession) {
          orders = await dbGetOrdersForCustomer(found.phone, found.email);
        }
      }
    }

    if (adminSession) {
      const [allOrders, allCustomers, allMessages] = await Promise.all([
        dbGetAllOrders(),
        dbGetAllCustomers(),
        dbGetMessages(),
      ]);
      orders = allOrders;
      customers = allCustomers;
      contactMessages = allMessages;
    }

    return NextResponse.json(
      {
        ok: true,
        ...(categories ? { categories } : {}),
        ...(products ? { products } : {}),
        ...(reviews ? { reviews } : {}),
        user,
        addresses,
        orders,
        customers,
        contactMessages,
        dbHealth: health,
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    console.error("Bootstrap DB error:", err);
    const diag = sanitizeDbError(err);
    return NextResponse.json(
      { ok: false, error: "Failed to load database state.", code: diag.code, detail: diag.detail },
      { status: 500 }
    );
  }
}
