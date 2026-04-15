import { NextResponse } from 'next/server';

// GST Public API: GET PREFERENCE (QRMP)
// Spec: GET https://domain-name/commonapi/v1.0/returns?gstin={}&fy={}&action=GETPREF
// Returns quarterly/monthly filing preference for a taxpayer

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const gstin = searchParams.get('gstin');
  const fy = searchParams.get('fy');

  if (!gstin || !fy) {
    return NextResponse.json({
      error: { error_cd: "GEN5001", message: "Missing Mandatory Params" }
    }, { status: 400 });
  }

  // Simulate different preferences based on GSTIN hash
  const hash = gstin.charCodeAt(2) + gstin.charCodeAt(3);
  const isQuarterly = hash % 3 === 0;

  return NextResponse.json({
    response: [
      { quarter: "Q1", preference: isQuarterly ? "Q" : "M" },
      { quarter: "Q2", preference: isQuarterly ? "Q" : "M" },
      { quarter: "Q3", preference: "Q" },
      { quarter: "Q4", preference: "Q" },
    ]
  });
}
