import { NextResponse } from 'next/server';

// GST Public API: E-Invoice Search IRN
// Spec: GET https://domain-name/commonapi/v1.0/irn/search?irn={}
// Returns IRN registration and cancellation details

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const irn = searchParams.get('irn');

  if (!irn) {
    return NextResponse.json({
      error: { error_cd: "GEN5001", message: "Missing Mandatory Params" }
    }, { status: 400 });
  }

  if (irn.length < 10) {
    return NextResponse.json({
      error: { error_cd: "EINVAV9005", message: "Invalid IRN" }
    }, { status: 400 });
  }

  // Mock: generate realistic response
  const isCancelled = irn.charCodeAt(0) % 3 === 0;

  return NextResponse.json({
    irn: irn,
    regirp: "NIC",
    cnclirp: isCancelled ? "NIC" : "",
    status: isCancelled ? "CNL" : "ACT",
    regtime: "2024-12-15 10:30:00",
    cncltime: isCancelled ? "2024-12-20 14:00:00" : ""
  });
}
