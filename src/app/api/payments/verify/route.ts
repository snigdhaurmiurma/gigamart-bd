import { NextRequest, NextResponse } from "next/server";

function luhnCheck(cardDigits: string): boolean {
  const clean = cardDigits.replace(/\D/g, "");
  if (clean.length < 13 || clean.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = clean.length - 1; i >= 0; i--) {
    let digit = Number(clean[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      sessionId,
      method,
      amount,
      walletNumber,
      otp,
      pin,
      cardNumber,
      cardExpiry,
      cardCvv,
      cardName,
    } = body;

    if (!sessionId || !method || !amount) {
      return NextResponse.json(
        { ok: false, error: "Missing payment verification fields." },
        { status: 400 }
      );
    }

    // Mobile Financial Services (bKash / Nagad / Rocket) validation
    if (method === "bkash" || method === "nagad" || method === "rocket") {
      const cleanedPhone = String(walletNumber || "").replace(/\D/g, "");
      if (!/^01[3-9]\d{8}$/.test(cleanedPhone)) {
        return NextResponse.json(
          {
            ok: false,
            error: "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।",
          },
          { status: 400 }
        );
      }

      if (String(otp || "").trim().length !== 6) {
        return NextResponse.json(
          { ok: false, error: "৬ সংখ্যার ভেরিফিকেশন কোড (OTP) দিন (ডেমো: 123456)।" },
          { status: 400 }
        );
      }

      const pinStr = String(pin || "").trim();
      const expectedMin = method === "nagad" ? 4 : 4;
      if (pinStr.length < expectedMin || !/^\d+$/.test(pinStr)) {
        return NextResponse.json(
          { ok: false, error: "সঠিক সংখ্যার PIN দিন।" },
          { status: 400 }
        );
      }
    }

    // Debit / Credit Card (SSLCommerz) validation
    if (method === "card") {
      const cleanCard = String(cardNumber || "").replace(/\D/g, "");
      if (!luhnCheck(cleanCard)) {
        return NextResponse.json(
          { ok: false, error: "Invalid card number. Please check the card digits or use the test card button." },
          { status: 400 }
        );
      }
      if (!/^\d{2}\/\d{2}$/.test(String(cardExpiry || "").trim())) {
        return NextResponse.json(
          { ok: false, error: "Enter valid expiry in MM/YY format." },
          { status: 400 }
        );
      }
      if (!/^\d{3,4}$/.test(String(cardCvv || "").trim())) {
        return NextResponse.json(
          { ok: false, error: "Enter valid 3 or 4 digit CVV." },
          { status: 400 }
        );
      }
      if (!String(cardName || "").trim()) {
        return NextResponse.json(
          { ok: false, error: "Enter cardholder name." },
          { status: 400 }
        );
      }
      if (String(otp || "").trim().length !== 6) {
        return NextResponse.json(
          { ok: false, error: "Enter 6-digit 3D-Secure OTP (demo: 123456)." },
          { status: 400 }
        );
      }
    }

    const prefixMap: Record<string, string> = {
      bkash: "BKX",
      nagad: "NGD",
      rocket: "RKT",
      card: "SSL",
    };

    const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const transactionId = `${prefixMap[method] || "GMP"}${Date.now()
      .toString()
      .slice(-5)}${randomCode}`;

    return NextResponse.json({
      ok: true,
      status: "PAID",
      transactionId,
      sessionId,
      method,
      amount: Math.round(Number(amount)),
      paidAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payment verification failed. Please retry." },
      { status: 500 }
    );
  }
}
