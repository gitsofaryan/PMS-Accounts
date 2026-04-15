import { NextResponse } from 'next/server';

// GST Public API: View and Track Returns (v1.0)
// Spec: GET https://domain-name/commonapi/v1.0/returns?gstin={}&fy={}&type={}
// Returns filing history for a taxpayer in a financial year

const RETURN_TYPES = ['GSTR1', 'GSTR3B', 'GSTR9', 'GSTR9C'];
const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

function generateReturnsForFY(gstin: string, fy: string) {
  const [startYear] = fy.split('-').map(Number);
  const results: any[] = [];
  
  // Generate GSTR-1 and GSTR-3B for each month
  for (let m = 0; m < 12; m++) {
    const year = m < 9 ? startYear : startYear + 1;
    const month = ((m + 4) % 12) || 12;
    const taxPeriod = `${String(month).padStart(2, '0')}${year}`;
    const monthLabel = MONTHS[m];
    
    // Pseudo-random filing based on gstin hash
    const hash = gstin.charCodeAt(2) + m;
    const isFiled = hash % 5 !== 0; // ~80% filed
    const filingDay = 10 + (hash % 15);
    const filingDate = isFiled ? `${filingDay}-${String(month).padStart(2, '0')}-${year}` : '';

    results.push({
      return_type: 'GSTR1',
      tax_period: taxPeriod,
      month_label: `${monthLabel} ${year}`,
      date_of_filing: filingDate,
      status: isFiled ? 'Filed' : 'Not Filed',
      arn: isFiled ? `AA${gstin.substring(2, 8)}${taxPeriod}` : '',
      valid: isFiled ? 'Y' : 'N'
    });

    results.push({
      return_type: 'GSTR3B',
      tax_period: taxPeriod,
      month_label: `${monthLabel} ${year}`,
      date_of_filing: filingDate ? `${filingDay + 5}-${String(month).padStart(2, '0')}-${year}` : '',
      status: isFiled ? 'Filed' : 'Not Filed',
      arn: isFiled ? `AB${gstin.substring(2, 8)}${taxPeriod}` : '',
      valid: isFiled ? 'Y' : 'N'
    });
  }

  // Add annual returns
  results.push({
    return_type: 'GSTR9',
    tax_period: `${startYear}${startYear + 1}`,
    month_label: `FY ${startYear}-${startYear + 1}`,
    date_of_filing: '',
    status: 'Not Filed',
    arn: '',
    valid: 'N'
  });

  return results;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const gstin = searchParams.get('gstin');
  const fy = searchParams.get('fy');

  if (!gstin || !fy) {
    return NextResponse.json({
      status_cd: "0",
      error: { error_cd: "GEN5001", message: "Missing Mandatory Params: gstin, fy" }
    }, { status: 400 });
  }

  if (gstin.length < 15) {
    return NextResponse.json({
      status_cd: "0",
      error: { error_cd: "SWEB9035", message: "Invalid GSTIN / UID" }
    }, { status: 400 });
  }

  const data = generateReturnsForFY(gstin, fy);

  return NextResponse.json({
    status_cd: "1",
    gstin: gstin,
    fy: fy,
    data: data
  });
}
