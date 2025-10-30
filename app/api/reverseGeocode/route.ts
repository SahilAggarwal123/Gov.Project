import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon) {
    return NextResponse.json({ error: "Missing coordinates" }, { status: 400 });
  }

  try {
    const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;

    const res = await fetch(nominatimUrl, {
      headers: {
        "User-Agent": "MGNREGA-Dashboard/1.0 (yourname@example.com)",
        "Accept-Language": "en", // optional but helps with consistent results
      },
    });

    if (!res.ok) throw new Error("Failed to fetch from Nominatim");

    const data = await res.json();

    const state =
      data.address?.state ||
      data.address?.region ||
      data.address?.state_district ||
      "";
    const district =
      data.address?.county ||
      data.address?.city_district ||
      data.address?.suburb ||
      data.address?.city ||
      data.address?.village ||
      "";

    if (!state) {
      return NextResponse.json(
        { error: "Could not determine location from coordinates" },
        { status: 404 }
      );
    }

    return NextResponse.json({ state, district });
  } catch (err) {
    console.error("Reverse geocode error:", err);
    return NextResponse.json(
      { error: "Failed to fetch from Nominatim" },
      { status: 500 }
    );
  }
}
