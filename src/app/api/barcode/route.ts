import { NextRequest, NextResponse } from "next/server";
import { lookupBarcode } from "@/lib/open-food-facts";

export async function GET(request: NextRequest) {
  const barcode = request.nextUrl.searchParams.get("barcode") || "";
  if (!barcode) {
    return NextResponse.json({ error: "Missing barcode" }, { status: 400 });
  }

  try {
    const product = await lookupBarcode(barcode);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: "Lookup failed" }, { status: 502 });
  }
}
