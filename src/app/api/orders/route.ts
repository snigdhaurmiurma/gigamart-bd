import { NextRequest, NextResponse } from "next/server";
import {
  dbCreateOrder,
  dbFindCustomerById,
  dbGetAddressesByOwner,
  dbGetAllOrders,
  dbGetOrderById,
  dbGetOrdersForCustomer,
  dbGetProducts,
  normalizeBdPhone,
} from "@/lib/db";
import { getCustomerSession, requireAdmin } from "@/lib/customerSession";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const idParam = req.nextUrl.searchParams.get("id");
    if (idParam) {
      const order = await dbGetOrderById(idParam);
      if (!order) {
        return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
      }
      return NextResponse.json({ ok: true, order });
    }

    const admin = requireAdmin(req);
    if (admin) {
      const orders = await dbGetAllOrders();
      return NextResponse.json({ ok: true, orders });
    }

    const cust = getCustomerSession(req);
    if (!cust) {
      return NextResponse.json({ ok: true, orders: [] });
    }
    const orders = await dbGetOrdersForCustomer(cust.phone, cust.email);
    return NextResponse.json({ ok: true, orders });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ ok: false, error: "Failed to load orders." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const custSession = getCustomerSession(req);
    if (!custSession) {
      return NextResponse.json(
        { ok: false, error: "Please sign in to place an order." },
        { status: 401 }
      );
    }

    const body = await req.json();
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const custRec = await dbFindCustomerById(custSession.id);
    const ownerKey = custRec
      ? normalizeBdPhone(custRec.phone) || custRec.email.toLowerCase()
      : normalizeBdPhone(custSession.phone) || custSession.email.toLowerCase();

    const order = await dbCreateOrder({
      customerName: String(body.customerName || custRec?.name || ""),
      phone: String(body.phone || custRec?.phone || ""),
      email: body.email ? String(body.email) : custRec?.email,
      address: String(body.address || ""),
      deliveryZone: body.deliveryZone || "inside-dhaka",
      deliveryCharge: Number(body.deliveryCharge || 0),
      paymentMethod: body.paymentMethod || "cod",
      paymentStatus: body.paymentStatus || "Pending COD",
      paidAt: body.paidAt ? String(body.paidAt) : undefined,
      trxId: body.trxId ? String(body.trxId) : undefined,
      couponCode: body.couponCode ? String(body.couponCode) : undefined,
      discountAmount: Number(body.discountAmount || 0),
      items: body.items,
      ownerKey,
    });

    const [products, addresses] = await Promise.all([
      dbGetProducts(),
      dbGetAddressesByOwner(ownerKey),
    ]);

    return NextResponse.json({ ok: true, order, products, addresses });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ ok: false, error: "Unable to place order." }, { status: 500 });
  }
}
