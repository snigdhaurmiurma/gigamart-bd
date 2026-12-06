import { NextRequest, NextResponse } from "next/server";
import {
  dbDeleteOrder,
  dbGetOrderById,
  dbGetProducts,
  dbUpdateOrderStatus,
  normalizeBdPhone,
} from "@/lib/db";
import { getCustomerSession, requireAdmin } from "@/lib/customerSession";
import { OrderStatus } from "@/data/catalog";

const VALID_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Returned",
];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const status = body.status as OrderStatus;
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ ok: false, error: "Invalid order status." }, { status: 400 });
    }

    const admin = requireAdmin(req);
    if (!admin) {
      // Allow logged-in customer to cancel ONLY their own non-delivered order
      const cust = getCustomerSession(req);
      const existing = await dbGetOrderById(id);
      if (!cust || !existing || status !== "Cancelled") {
        return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
      }
      const samePhone = normalizeBdPhone(existing.phone) === normalizeBdPhone(cust.phone);
      const sameEmail =
        Boolean(existing.email) &&
        existing.email!.toLowerCase() === cust.email.toLowerCase();
      if ((!samePhone && !sameEmail) || existing.status === "Delivered") {
        return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
      }
    }

    const order = await dbUpdateOrderStatus(id, status);
    if (!order) {
      return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
    }
    const products = await dbGetProducts();
    return NextResponse.json({ ok: true, order, products });
  } catch (err) {
    console.error("PATCH /api/orders/[id] error:", err);
    return NextResponse.json({ ok: false, error: "Failed to update order." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!requireAdmin(req)) {
      return NextResponse.json({ ok: false, error: "Admin login required." }, { status: 401 });
    }
    const { id } = await context.params;
    await dbDeleteOrder(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/orders/[id] error:", err);
    return NextResponse.json({ ok: false, error: "Failed to delete order." }, { status: 500 });
  }
}
