import { NextResponse } from 'next/server';

// GST Public API: Online Verification of GSTIN (v1.0)
// Spec: GET https://domain-name/commonapi/v1.0/tpstatus?gstin={}&action=TP
// Lightweight status check returning just validity + state

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const gstin = searchParams.get('gstin');

  if (!gstin) {
    return NextResponse.json({
      error: { error_cd: "GEN5001", message: "Missing Mandatory Params" }
    }, { status: 400 });
  }

  const STATE_MAP: Record<string, string> = {
    '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab',
    '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi',
    '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar',
    '19': 'West Bengal', '22': 'Chhattisgarh', '24': 'Gujarat',
    '27': 'Maharashtra', '29': 'Karnataka', '32': 'Kerala',
    '33': 'Tamil Nadu', '36': 'Telangana', '37': 'Andhra Pradesh',
  };

  if (gstin.length >= 15) {
    const sc = gstin.substring(0, 2);
    return NextResponse.json({
      gstin: gstin,
      stateCode: sc,
      stateName: STATE_MAP[sc] || "Unknown",
      status: "Active",
      validGstin: true
    });
  }

  return NextResponse.json({
    error: { error_cd: "SWEB9035", message: "Invalid GSTIN / UID" }
  }, { status: 400 });
}
