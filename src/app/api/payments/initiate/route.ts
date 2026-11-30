import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      method,
      amount,
      customerName,
      phone,
      email,
      address,
    }: {
      method: "bkash" | "nagad" | "rocket" | "card";
      amount: number;
      customerName: string;
      phone: string;
      email?: string;
      address: string;
    } = body;

    if (!method || !amount || amount <= 0 || !customerName || !phone) {
      return NextResponse.json(
        { ok: false, error: "Invalid payment initiation payload." },
        { status: 400 }
      );
    }

    const sessionId = `GM-PAY-${method.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

    // If real SSLCommerz credentials are configured on Vercel, initiate a real hosted checkout session
    const storeId = process.env.SSLCZ_STORE_ID;
    const storePass = process.env.SSLCZ_STORE_PASSWD;
    const isLive = process.env.SSLCZ_IS_LIVE === "true";

    if (method === "card" && storeId && storePass) {
      const origin = req.nextUrl.origin;
      const sslEndpoint = isLive
        ? "https://securepay.sslcommerz.com/gwprocess/v4/api.php"
        : "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";

      const params = new URLSearchParams({
        store_id: storeId,
        store_passwd: storePass,
        total_amount: String(Math.round(amount)),
        currency: "BDT",
        tran_id: sessionId,
        success_url: `${origin}/checkout?ssl_status=success&trx=${sessionId}`,
        fail_url: `${origin}/checkout?ssl_status=fail`,
        cancel_url: `${origin}/checkout?ssl_status=cancel`,
        cus_name: customerName,
        cus_email: email || "customer@gigamartbd.com",
        cus_add1: address || "Dhaka, Bangladesh",
        cus_city: "Dhaka",
        cus_country: "Bangladesh",
        cus_phone: phone,
        shipping_method: "Courier",
        product_name: "GigaMart BD Order",
        product_category: "Ecommerce",
        product_profile: "general",
      });

      const sslRes = await fetch(sslEndpoint, {
        method: "POST",
        body: params,
      });
      const sslData = await sslRes.json();

      if (sslData?.status === "SUCCESS" && sslData?.GatewayPageURL) {
        return NextResponse.json({
          ok: true,
          mode: "live_redirect",
          sessionId,
          gatewayUrl: sslData.GatewayPageURL,
        });
      }
    }

    // Default interactive gateway session (works immediately out of the box with zero env vars)
    const demoOtp = "123456";
    return NextResponse.json({
      ok: true,
      mode: "interactive_gateway",
      sessionId,
      method,
      amount: Math.round(amount),
      currency: "BDT",
      merchantName: "GigaMart BD Official",
      demoOtpHint: demoOtp,
      expiresInSeconds: 300,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not initiate payment session." },
      { status: 500 }
    );
  }
}
