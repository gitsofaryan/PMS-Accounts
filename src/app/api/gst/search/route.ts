import { NextResponse } from 'next/server';

// GST Public API: Search Taxpayer (v1.3)
// Spec: GET https://api-domain-name/commonapi/v1.3/search?gstin={}&action=TP
// Returns full taxpayer details: legal name, trade name, address, nature of business, etc.

const MOCK_TAXPAYERS: Record<string, any> = {
  '22AAAAA0000A1Z5': {
    stjCd: "CG003",
    lgnm: "ACME INDUSTRIES LTD",
    stj: "WARD-3, RAIPUR",
    dty: "Regular",
    cxdt: "",
    gstin: "22AAAAA0000A1Z5",
    einvoiceStatus: "No",
    nba: ["Factory / Manufacturing", "Wholesale Business"],
    lstupdt: "01/07/2017",
    rgdt: "01/07/2017",
    ctb: "Private Limited Company",
    sts: "Active",
    ctjCd: "CG004",
    ctj: "RAIPUR CENTRAL",
    tradeNam: "ACME INDUSTRIES",
    adadr: [],
    pradr: {
      addr: {
        bnm: "ACME TOWER", st: "STATION ROAD", loc: "RAIPUR",
        bno: "42", stcd: "Chhattisgarh", flno: "GROUND FLOOR",
        lt: "21.2514", lg: "81.6296", pncd: "492001"
      },
      ntr: ["Factory / Manufacturing"]
    }
  },
  '29AJIPA1572ER2M': {
    stjCd: "KA029",
    lgnm: "ANGAD JASBIRSINGH ARORA",
    stj: "KORAMANGALA",
    dty: "Regular",
    cxdt: "",
    gstin: "29AJIPA1572ER2M",
    einvoiceStatus: "Yes",
    nba: ["Office / Sale Office", "Retail Business"],
    lstupdt: "19/03/2018",
    rgdt: "19/03/2018",
    ctb: "Proprietorship",
    sts: "Active",
    ctjCd: "KA030",
    ctj: "BENGALURU SOUTH",
    tradeNam: "ARORA ENTERPRISES",
    adadr: [],
    pradr: {
      addr: {
        bnm: "PRESTIGE TOWERS", st: "80 FEET ROAD", loc: "KORAMANGALA",
        bno: "18", stcd: "Karnataka", flno: "3RD FLOOR",
        lt: "12.9352", lg: "77.6245", pncd: "560034"
      },
      ntr: ["Retail Business"]
    }
  },
  '05ABNTY3290P8ZA': {
    stjCd: "AP003",
    lgnm: "MS CORPORATION",
    stj: "BCP KODIKONDA",
    dty: "Regular",
    cxdt: "",
    gstin: "05ABNTY3290P8ZA",
    einvoiceStatus: "Yes",
    nba: ["Bonded Warehouse", "EOU / STP / EHTP", "Factory / Manufacturing"],
    lstupdt: "05/01/2017",
    rgdt: "05/05/2017",
    ctb: "Foreign LLP",
    sts: "Provisional",
    ctjCd: "AP004",
    ctj: "BCP THUMMAKUNTA",
    tradeNam: "ALTON PLASTIC PRIVATE LTD",
    adadr: [{
      addr: {
        bnm: "ELPHINSTONE BUILDING", st: "10, VEER NARIMAN ROAD", loc: "FORT",
        bno: "10", stcd: "Rajasthan", flno: "1ST FLOOR",
        lt: "74.2179", lg: "27.0238", pncd: "400001"
      },
      ntr: ["Wholesale Business"]
    }],
    pradr: {
      addr: {
        bnm: "KATGARA HOUSE", st: "15, L JAGMOHANDAS MARG", loc: "MALABAR HILL",
        bno: "5", stcd: "Maharashtra", flno: "4TH FLOOR",
        lt: "74.2179", lg: "27.0238", pncd: "400006"
      },
      ntr: ["Wholesale Business"]
    }
  },
  '08ADIPA5715B1Z3': {
    stjCd: "RJ008",
    lgnm: "DEEPAK KUMAR SHARMA",
    stj: "WARD-5, JAIPUR",
    dty: "Regular",
    cxdt: "",
    gstin: "08ADIPA5715B1Z3",
    einvoiceStatus: "No",
    nba: ["Office / Sale Office", "Retail Business"],
    lstupdt: "01/07/2017",
    rgdt: "01/07/2017",
    ctb: "Proprietorship",
    sts: "Active",
    ctjCd: "RJ009",
    ctj: "JAIPUR CENTRAL",
    tradeNam: "SHARMA TRADERS",
    adadr: [],
    pradr: {
      addr: {
        bnm: "SHARMA COMPLEX", st: "MI ROAD", loc: "MANSAROVAR",
        bno: "110", stcd: "Rajasthan", flno: "GROUND FLOOR",
        lt: "26.9124", lg: "75.7873", pncd: "302020"
      },
      ntr: ["Retail Business"]
    }
  }
};

const STATE_NAMES: Record<string, string> = {
  '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab',
  '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana',
  '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
  '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh',
  '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram',
  '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam',
  '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha',
  '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
  '27': 'Maharashtra', '29': 'Karnataka', '32': 'Kerala',
  '33': 'Tamil Nadu', '36': 'Telangana', '37': 'Andhra Pradesh',
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const gstin = searchParams.get('gstin');

  if (!gstin) {
    return NextResponse.json({
      status_cd: "0",
      error: { error_cd: "GEN5001", message: "Missing Mandatory Params" }
    }, { status: 400 });
  }

  // Return known taxpayer
  if (MOCK_TAXPAYERS[gstin]) {
    return NextResponse.json(MOCK_TAXPAYERS[gstin]);
  }

  // Generate a plausible mock for any valid-format GSTIN
  if (gstin.length >= 15) {
    const stateCode = gstin.substring(0, 2);
    const pan = gstin.substring(2, 12);
    return NextResponse.json({
      stjCd: `${stateCode}003`,
      lgnm: `MOCK ENTERPRISE ${pan}`,
      stj: "MOCK JURISDICTION",
      dty: "Regular",
      cxdt: "",
      gstin: gstin,
      einvoiceStatus: "No",
      nba: ["Office / Sale Office"],
      lstupdt: "01/01/2020",
      rgdt: "01/01/2020",
      ctb: "Proprietorship",
      sts: "Active",
      ctjCd: `${stateCode}004`,
      ctj: "MOCK CENTRAL",
      tradeNam: `MOCK TRADE ${pan}`,
      adadr: [],
      pradr: {
        addr: {
          bnm: "MOCK BUILDING", st: "MOCK STREET", loc: "MOCK CITY",
          bno: "1", stcd: STATE_NAMES[stateCode] || "Unknown", flno: "1ST FLOOR",
          lt: "20.0", lg: "77.0", pncd: "400001"
        },
        ntr: ["Office / Sale Office"]
      }
    });
  }

  return NextResponse.json({
    status_cd: "0",
    error: { error_cd: "FO8007", message: "Invalid GSTIN/UIN" }
  }, { status: 400 });
}
