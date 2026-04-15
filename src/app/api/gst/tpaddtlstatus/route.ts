import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const gstin = searchParams.get('gstin');
  
  if (!gstin) {
    return NextResponse.json({
      error: { error_cd: "GEN5001", message: "Missing Mandatory Params: gstin" }
    }, { status: 400 });
  }

  // Simulated DB of valid GSTINs for mock purposes
  if (gstin === '22AAAAA0000A1Z5') {
    return NextResponse.json({
      gstin: "22AAAAA0000A1Z5",
      stateCode: "22",
      stateName: "Chhattisgarh",
      status: "Active",
      validGstin: true,
      pan: "AAAAA0000A",
      bussNature: "SPO",
      regStartDate: "01/07/2017",
      legalName: "ACME INDUSTRIES LTD"
    });
  }
  
  if (gstin === '29AJIPA1572ER2M') {
    return NextResponse.json({
      "gstin": "29AJIPA1572ER2M",
      "stateCode": "29",
      "stateName": "Karnataka",
      "status": "Active",
      "validGstin": true,
      "pan": "AJIPA1572E",
      "bussNature": "SPO",
      "regStartDate": "19/03/2018",
      "legalName": "ANGAD JASBIRSINGH ARORA"
    });
  }

  // Fallback valid mock response for any other format for testing
  if (gstin.length >= 15) {
     return NextResponse.json({
      gstin: gstin,
      stateCode: gstin.substring(0, 2),
      stateName: "Mock State",
      status: "Active",
      validGstin: true,
      pan: gstin.substring(2, 12),
      bussNature: "Services",
      regStartDate: "10/10/2020",
      legalName: `MOCK ENTERPRISE FOR ${gstin}`
    });
  }

  return NextResponse.json({
    error: { error_cd: "FO8007", message: "Invalid GSTIN" }
  }, { status: 400 });
}
