// Business Services (service_types / service_type must be in BUSINESS_SERVICE_TYPES)
// and Investors (sectors must be in INVESTMENT_SECTORS) — src/lib/constants.js.

export const BUSINESS_PROVIDERS = [
  {
    owner: 'rao-iyer-ca', daysAgo: 72,
    title: 'Rao & Iyer Chartered Accountants',
    serviceTypes: ['Audit', 'Tax Services'],
    description: 'Statutory audit, tax audit (Sec 44AB), income tax returns and ROC filings for private limited companies and LLPs. 18 years with manufacturing clients — inventory valuation, costing and bank stock audits included. Fixed annual fees agreed upfront.'
  },
  {
    owner: 'bridgeport-exim', daysAgo: 51,
    title: 'BridgePort Exim Consultants',
    serviceTypes: ['Import-Export Advice', 'Import-Export Services'],
    description: 'Help for manufacturers starting to export or import: IEC and RCMC registration, HS code classification, export incentives (RoDTEP, duty drawback), Letter of Credit documents, and customs clearance through partner CHAs at Bangalore ICD, KIA air cargo and Chennai port.'
  },
  {
    owner: 'complyright-gst', daysAgo: 39,
    title: 'ComplyRight GST & Tax Desk',
    serviceTypes: ['Tax Services', 'Other'],
    description: 'Monthly GST returns, GSTR-2B reconciliation, e-invoice and e-way bill set-up, TDS returns and bookkeeping in Tally on fixed monthly retainers from ₹6,000. Also handle GST notices and refund applications for exporters.'
  }
]

export const BUSINESS_REQUIREMENTS = [
  {
    key: 'bs-first-export-germany', owner: 'shree-ganesh-precision', serviceType: 'Import-Export Advice', daysAgo: 3,
    title: 'First Export Order to Germany – Need Documentation Help',
    description: 'We have our first export order (machined pump parts, approx ₹18 lakh) for a customer in Germany. Need help with IEC/RCMC, export invoice and packing list, certificate of origin, RoDTEP claims and choosing between sea and air freight.'
  },
  {
    key: 'bs-gstr9-reconciliation', owner: 'navya-polymers', serviceType: 'Tax Services', daysAgo: 9,
    title: 'GST Reconciliation and Annual Return (GSTR-9) for FY 2025-26',
    description: 'Need a consultant to reconcile our books with GSTR-2B and GSTR-1 for the full year, sort out mismatches with 3 suppliers, and file GSTR-9 and 9C. Turnover around ₹14 Cr. Data is in Tally Prime.'
  },
  {
    key: 'bs-startup-statutory-audit', owner: 'ecoleaf-biopack', serviceType: 'Audit', daysAgo: 6,
    title: 'Statutory Audit for a Pvt Ltd Startup (First Year)',
    description: 'We incorporated as a private limited company last year and need our first statutory audit, ROC filings (AOC-4, MGT-7A) and income tax return. Low transaction volume; looking for a fixed-fee CA firm in south Bangalore.'
  },
  {
    key: 'bs-import-used-cnc-japan', owner: 'peenya-machine-tools', serviceType: 'Import-Export Services', daysAgo: 15,
    title: 'Customs Clearance for Used CNC Machines Imported from Japan',
    description: 'Importing 3 used CNC machines from Japan to Chennai port. Need a CHA to handle the bill of entry, chartered engineer certificate for second-hand capital goods, duty calculation and transport to Bangalore.'
  },
  {
    key: 'bs-tax-tds-retainer', owner: 'bhoomi-flexi-packaging', serviceType: 'Tax Services', daysAgo: 21,
    title: 'Monthly Retainer for TDS, Advance Tax and Accounts',
    description: 'Looking for a firm to handle monthly TDS payments and quarterly returns, advance tax estimates, and bookkeeping review for a ₹9 Cr packaging company. Prefer someone who can visit our Jigani office once a month.'
  }
]

export const INVESTORS = [
  {
    owner: 'deccan-mfg-angels', daysAgo: 48,
    title: 'Deccan Manufacturing Angels',
    sectors: ['Manufacturing', 'Engineering & Machinery', 'Export & Trade'],
    description: 'Angel network of plant owners and engineering founders. We invest ₹25 lakh to ₹2 Cr per deal in manufacturing businesses with early revenue, and members help with customers, vendors and plant set-up. Monthly pitch sessions in Koramangala.'
  },
  {
    owner: 'prakash-mehta', daysAgo: 37,
    title: 'Prakash Mehta – Angel Investor',
    sectors: ['Manufacturing', 'Agriculture & Food', 'Export & Trade'],
    description: 'Ex-founder of a packaging machinery company. I invest my own money (₹10–50 lakh per deal) in food processing, sustainable packaging and export-oriented SMEs, and stay closely involved in operations for the first year.'
  },
  {
    owner: 'kanaka-family-office', daysAgo: 29,
    title: 'Kanaka Family Office',
    sectors: ['Real Estate & Infrastructure', 'Energy & Utilities', 'Manufacturing'],
    description: 'Growth capital of ₹2–10 Cr for profitable manufacturing businesses, plus lease-back funding for industrial sheds and rooftop solar projects for factories. Prefer businesses with 3+ years of audited financials.'
  }
]

export const FUNDING_REQUIREMENTS = [
  {
    key: 'fund-ecoleaf-seed', owner: 'ecoleaf-biopack', daysAgo: 4,
    title: 'Seed Funding of ₹60 Lakh – Areca Leaf & Bagasse Tableware Unit',
    description: `Stage: Pilot unit running, ₹4.2 lakh monthly revenue from 11 caterers and 2 cloud kitchens.
Raising: ₹60 lakh for equity.
Use of funds: 6 more hydraulic plate machines, a bagasse moulding line, and working capital for raw material stocking during the leaf season.
Team: 2 founders (food technology + operations), 9 workers.`
  },
  {
    key: 'fund-navya-expansion', owner: 'navya-polymers', daysAgo: 11,
    title: '₹1.5 Cr to Add 2 Injection Moulding Machines for a New Switchgear Order',
    description: `Running business: 9 machines, FY25 turnover ₹14 Cr, profitable for 6 years.
Requirement: ₹1.5 Cr as debt or structured equity to buy 2 x 250 T servo machines and moulds.
Reason: confirmed 3-year supply order from an electrical switchgear brand worth around ₹6 Cr a year.
Open to a revenue-linked repayment structure.`
  },
  {
    key: 'fund-bhoomi-rotogravure', owner: 'bhoomi-flexi-packaging', daysAgo: 18,
    title: '₹2 Cr Growth Capital for an In-House Rotogravure Printing Line',
    description: `We outsource printing today, which takes 30% of our margin and adds 10 days of lead time.
Raising: ₹2 Cr for an 8-colour rotogravure press and cylinder storage at our new Bommasandra unit.
Current turnover: ₹9 Cr, 45 FMCG and spice brand customers.
Looking for an investor with packaging industry experience.`
  },
  {
    key: 'fund-precitech-5axis', owner: 'precitech-cnc', daysAgo: 23,
    title: '₹40 Lakh Working Capital and Part Funding for a 5-Axis VMC',
    description: `Job shop with 10 CNC machines and steady orders from 3 aerospace and medical customers.
Need: ₹40 lakh — ₹25 lakh down payment for a 5-axis VMC (balance through a bank loan) and ₹15 lakh working capital.
Expected new revenue: ₹1.2 Cr a year from 5-axis parts we turn away today.`
  },
  {
    key: 'fund-laxmi-sealed-quench', owner: 'laxmi-heat-treaters', daysAgo: 30,
    title: '₹80 Lakh for a Sealed Quench Furnace',
    description: `Heat treatment shop running at 90% capacity for 2 years.
Raising: ₹80 lakh to install a sealed quench furnace with endo gas generator to take on carburising work for auto component makers in Hosur and Bangalore.
Open to equity or a 4-year loan.`
  }
]
