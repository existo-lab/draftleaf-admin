import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://dwifxrrmlyd9yumxeexzqot9.204.44.71.176.sslip.io"
).replace(/\/$/, "");

async function proxy(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const search = req.nextUrl.search || "";
  const targetUrl = `${BACKEND_URL}/api/${path.join("/")}${search}`;

  const headers = new Headers();
  const contentType = req.headers.get("content-type");
  const auth = req.headers.get("authorization");
  const adminKey = req.headers.get("x-admin-key");
  if (contentType) headers.set("content-type", contentType);
  if (auth) headers.set("authorization", auth);
  if (adminKey) headers.set("x-admin-key", adminKey);

  const method = req.method;
  const body = method !== "GET" && method !== "HEAD" ? await req.text() : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method,
      headers,
      body,
      cache: "no-store",
    });
    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") || "application/json",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Backend proxy error" },
      { status: 502 }
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
