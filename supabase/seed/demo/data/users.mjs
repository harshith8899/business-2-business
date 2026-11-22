// Demo accounts. Every account is clearly a demo login (demo+<key>@example.com,
// no password set), but the business details are written to read like a real
// Bangalore SME so the listings around them look genuine.
//
// `name` becomes both auth full_name and profiles.company_name (individuals use
// their own name, same as 016_seed_mock_data.sql). `joinedDaysAgo` back-dates
// the account so activity feeds don't all say "just now".

const BLR = { city: 'Bangalore', state: 'Karnataka' }

export const USERS = [
  // ---------------------------------------------------------------- Marketplace / manufacturers
  {
    key: 'peenya-machine-tools', name: 'Peenya Machine Tools Traders', ...BLR, joinedDaysAgo: 88,
    interests: ['marketplace'], website: 'www.peenyamachinetools.in',
    about: 'Buy, sell and exchange of used CNC and conventional machine tools since 2004. Showroom and stock yard at Peenya 2nd Stage — every machine is shown under power before dispatch.'
  },
  {
    key: 'shree-ganesh-precision', name: 'Shree Ganesh Precision Engineering', ...BLR, joinedDaysAgo: 80,
    interests: ['marketplace', 'jobs', 'jobwork', 'services'], website: null,
    about: 'Precision turned and milled components for pumps, valves and textile machinery. 14 CNC machines, 2 shifts, Bommasandra Industrial Area. Exporting to Europe from this year.'
  },
  {
    key: 'kaveri-auto-components', name: 'Kaveri Auto Components Pvt Ltd', ...BLR, joinedDaysAgo: 76,
    interests: ['marketplace', 'jobs', 'jobwork', 'services'], website: 'www.kaveriautocomponents.com',
    about: 'Tier-2 supplier of sheet metal pressings and machined brackets to two-wheeler OEMs. IATF 16949 shop with 40+ power presses at KIADB Attibele.'
  },
  {
    key: 'bhoomi-flexi-packaging', name: 'Bhoomi Flexi Packaging', ...BLR, joinedDaysAgo: 70,
    interests: ['marketplace', 'services'], website: null,
    about: 'Printed laminates, stand-up pouches and pouch packing for spice and snack brands. Unit at Jigani Industrial Area, moving to a bigger facility in Bommasandra.'
  },
  {
    key: 'navya-polymers', name: 'Navya Polymers', ...BLR, joinedDaysAgo: 66,
    interests: ['marketplace', 'services', 'jobwork'], website: 'www.navyapolymers.in',
    about: 'Injection moulded engineering plastic parts for electrical switchgear and appliances. 9 machines from 80 to 250 ton at Nelamangala.'
  },
  {
    key: 'rajajinagar-tools', name: 'Rajajinagar Tools & Hardware Co', ...BLR, joinedDaysAgo: 85,
    interests: ['marketplace'], website: null,
    about: 'Cutting tools, measuring instruments, power tools and workshop consumables. Stockist for leading brands, same-day delivery across Rajajinagar, Peenya and Yeshwanthpur.'
  },
  {
    key: 'sai-ram-scrap', name: 'Sai Ram Metal Scrap Traders', ...BLR, joinedDaysAgo: 62,
    interests: ['marketplace'], website: null,
    about: 'Ferrous and non-ferrous scrap buyers on Mysore Road. Weighbridge on site, own trucks, payment on the day of pickup. Lifting from factories across Bangalore.'
  },
  {
    key: 'greenloop-ewaste', name: 'GreenLoop E-Waste Recyclers', ...BLR, joinedDaysAgo: 58,
    interests: ['marketplace'], website: 'www.greenloopewaste.in',
    about: 'Collection, dismantling and recycling of IT and electrical e-waste for offices and factories. Recycling yard at KIADB Hoskote; certificates of recycling issued for every lot.'
  },
  {
    key: 'northgate-realty', name: 'Northgate Industrial Realty', ...BLR, joinedDaysAgo: 74,
    interests: ['marketplace'], website: 'www.northgaterealty.in',
    about: 'Industrial and warehousing property advisors for north and south Bangalore — Doddaballapur, Nelamangala, Bommasandra, Harohalli. Sheds, plots and built-to-suit factories.'
  },
  {
    key: 'hoskote-logistics-parks', name: 'Hoskote Logistics Parks LLP', ...BLR, joinedDaysAgo: 50,
    interests: ['marketplace', 'jobs'], website: null,
    about: 'Owner-operator of Grade-A warehousing and cold storage on the Old Madras Road (NH-75) corridor at Hoskote.'
  },
  {
    key: 'ecoleaf-biopack', name: 'EcoLeaf Biopack', ...BLR, joinedDaysAgo: 34,
    interests: ['marketplace', 'services', 'jobwork'], website: null,
    about: 'Early-stage maker of areca leaf and bagasse plates for caterers and food delivery brands. Pilot unit on Kanakapura Road, scaling up in 2026.'
  },

  // ---------------------------------------------------------------- Job work vendors
  {
    key: 'vinayaka-sheet-metal', name: 'Vinayaka Sheet Metal Industries', ...BLR, joinedDaysAgo: 72,
    interests: ['marketplace', 'jobwork', 'jobs'], website: null,
    about: 'Laser cutting, CNC bending and fabrication of sheet metal enclosures, panels and brackets. 4 kW fibre laser and 3 press brakes at Bidadi Industrial Area.'
  },
  {
    key: 'precitech-cnc', name: 'Precitech CNC Job Works', ...BLR, joinedDaysAgo: 69,
    interests: ['jobwork', 'jobs'], website: null,
    about: 'CNC turning and VMC job work for prototypes and batch production. 6 turning centres, 4 VMCs and a CMM room in Peenya 3rd Phase.'
  },
  {
    key: 'ananya-coating', name: 'Ananya Powder Coating & Surface Treatment', ...BLR, joinedDaysAgo: 55,
    interests: ['jobwork'], website: null,
    about: 'Shot blasting, 7-tank pre-treatment and powder coating for machine frames, panels and automotive parts. Oven size 6 m x 2 m x 2 m, Bommasandra.'
  },
  {
    key: 'laxmi-heat-treaters', name: 'Laxmi Heat Treaters', ...BLR, joinedDaysAgo: 61,
    interests: ['jobwork'], website: null,
    about: 'Induction hardening, case carburising, hardening and tempering of steel components. In-house hardness and microstructure testing, Peenya 1st Stage.'
  },
  {
    key: 'bharath-gear-works', name: 'Bharath Gear Works', ...BLR, joinedDaysAgo: 83,
    interests: ['marketplace', 'jobwork'], website: null,
    about: 'Spur, helical and worm gear manufacturing and gear hobbing job work up to module 8. Running since 1991 at Rajajinagar Industrial Estate.'
  },

  // ---------------------------------------------------------------- Repair & service providers
  {
    key: 'sri-durga-cnc-services', name: 'Sri Durga CNC Services', ...BLR, joinedDaysAgo: 78,
    interests: ['services', 'jobs'], website: 'www.sridurgacnc.in',
    about: 'Breakdown repair, preventive maintenance and control retrofits for CNC lathes and machining centres. Fanuc, Siemens and Mitsubishi trained engineers. Based in Peenya.'
  },
  {
    key: 'voltech-automation', name: 'Voltech Automation & Controls', ...BLR, joinedDaysAgo: 64,
    interests: ['services'], website: 'www.voltechautomation.in',
    about: 'PLC programming, VFD and servo drive repair, and control panel building for packaging, plastics and machine-tool users. Workshop in Yeshwanthpur.'
  },
  {
    key: 'aircare-compressor', name: 'AirCare Compressor Services', ...BLR, joinedDaysAgo: 57,
    interests: ['services'], website: null,
    about: 'AMC, overhauls and genuine-equivalent spares for screw and reciprocating air compressors, dryers and chillers. 24x7 breakdown team in Bommasandra.'
  },
  {
    key: 'accumeasure-calibration', name: 'Accumeasure Calibration Lab', ...BLR, joinedDaysAgo: 53,
    interests: ['services'], website: 'www.accumeasure.in',
    about: 'Calibration of dimensional, pressure, torque and temperature instruments. Lab in Electronic City plus on-site calibration with traceable master equipment.'
  },
  {
    key: 'spindlecare-engineering', name: 'SpindleCare Engineering', ...BLR, joinedDaysAgo: 47,
    interests: ['services'], website: null,
    about: 'Repair and rebuilding of machine-tool spindles — bearing replacement, dynamic balancing and run-out correction for VMC, HMC, lathe and grinder spindles.'
  },

  // ---------------------------------------------------------------- Packers & movers
  {
    key: 'hydrolift-movers', name: 'HydroLift Machine Movers', ...BLR, joinedDaysAgo: 68,
    interests: [], website: null,
    about: 'Machine shifting with hydraulic jacks, skates and our own 25 T crane. Experienced rigging crew for CNC machines, presses and moulding machines. Peenya.'
  },
  {
    key: 'karnataka-industrial-shifting', name: 'Karnataka Industrial Shifting Co', ...BLR, joinedDaysAgo: 59,
    interests: [], website: 'www.kishifting.in',
    about: 'Complete factory and workshop relocation — dismantling, packing, transport and re-installation, with a single point of contact for the whole move.'
  },
  {
    key: 'speedway-cranes', name: 'Speedway Cranes & Rigging', ...BLR, joinedDaysAgo: 45,
    interests: [], website: null,
    about: 'Hydra and mobile crane hire from 12 T to 80 T, trailers and forklifts, with operators. Serving Bangalore industrial areas from Hebbal and Hoskote yards.'
  },

  // ---------------------------------------------------------------- Business services
  {
    key: 'rao-iyer-ca', name: 'Rao & Iyer Chartered Accountants', ...BLR, joinedDaysAgo: 73,
    interests: [], website: 'www.raoiyerca.in',
    about: 'Statutory and tax audit, income tax and company law compliance for manufacturing SMEs and startups. Offices in Jayanagar and Peenya.'
  },
  {
    key: 'bridgeport-exim', name: 'BridgePort Exim Consultants', ...BLR, joinedDaysAgo: 52,
    interests: [], website: 'www.bridgeportexim.in',
    about: 'Export-import advisory, IEC and RCMC registration, export documentation, and customs clearance through our CHA partners at Bangalore ICD and Chennai port.'
  },
  {
    key: 'complyright-gst', name: 'ComplyRight GST & Tax Desk', ...BLR, joinedDaysAgo: 40,
    interests: [], website: null,
    about: 'GST returns and reconciliation, e-invoicing setup, TDS filings and accounting support on monthly retainers for small manufacturers. Malleshwaram.'
  },

  // ---------------------------------------------------------------- Investors
  {
    key: 'deccan-mfg-angels', name: 'Deccan Manufacturing Angels', ...BLR, joinedDaysAgo: 49,
    interests: [], website: 'www.deccanmfgangels.in',
    about: 'A network of 30+ founders and plant owners from Bangalore who invest in early-stage manufacturing and engineering businesses. Koramangala.'
  },
  {
    key: 'prakash-mehta', name: 'Prakash Mehta', ...BLR, joinedDaysAgo: 38,
    interests: [], website: null,
    about: 'Former founder of a packaging machinery company, now investing personally in food processing, packaging and export-focused SMEs.'
  },
  {
    key: 'kanaka-family-office', name: 'Kanaka Family Office', ...BLR, joinedDaysAgo: 30,
    interests: [], website: null,
    about: 'Family office investing in industrial real estate, rooftop solar and established manufacturing businesses looking for growth capital.'
  },

  // ---------------------------------------------------------------- Job seekers (individuals)
  {
    key: 'ravi-kumar-h', name: 'Ravi Kumar H', ...BLR, joinedDaysAgo: 41,
    interests: ['jobs'], website: null,
    about: 'CNC turning operator, ITI Turner, 5 years on Fanuc and Siemens controls. Lives in Peenya.'
  },
  {
    key: 'mohammed-irfan', name: 'Mohammed Irfan', ...BLR, joinedDaysAgo: 36,
    interests: ['jobs'], website: null,
    about: 'VMC programmer and setter, 7 years. Mastercam and manual G-code. Based near Bommasandra.'
  },
  {
    key: 'lakshminarayana-b', name: 'Lakshminarayana B', ...BLR, joinedDaysAgo: 44,
    interests: ['jobs'], website: null,
    about: 'Maintenance electrician, Diploma in Electrical Engineering, 11 years in press shops and moulding plants. Jigani.'
  },
  {
    key: 'pradeep-gowda-k', name: 'Pradeep Gowda K', ...BLR, joinedDaysAgo: 29,
    interests: ['jobs'], website: null,
    about: 'MIG/TIG welder and sheet metal fabricator, 6 years. Stainless steel and MS. Bidadi.'
  },
  {
    key: 'santosh-patil', name: 'Santosh Patil', ...BLR, joinedDaysAgo: 26,
    interests: ['jobs'], website: null,
    about: 'Quality inspector, 4 years, CMM and gauge-based inspection of machined and sheet metal parts. Electronic City.'
  },
  {
    key: 'kavya-srinivas', name: 'Kavya Srinivas', ...BLR, joinedDaysAgo: 22,
    interests: ['jobs'], website: null,
    about: 'Mechanical design engineer (B.E.), 3 years designing fixtures and sheet metal parts in SolidWorks. Rajajinagar.'
  },
  {
    key: 'arun-prasad-m', name: 'Arun Prasad M', ...BLR, joinedDaysAgo: 33,
    interests: ['jobs'], website: null,
    about: 'Forklift operator and driver, 8 years in warehouses, HMV licence. Hoskote.'
  },
  {
    key: 'manoj-shetty', name: 'Manoj Shetty', ...BLR, joinedDaysAgo: 39,
    interests: ['jobs'], website: null,
    about: 'CNC setter and shift in-charge, 9 years in turning and VMC shops. Peenya.'
  },
  {
    key: 'divya-ramesh', name: 'Divya Ramesh', ...BLR, joinedDaysAgo: 18,
    interests: ['jobs'], website: null,
    about: 'Production planning and stores executive, B.Com with 2 years in an auto components plant. Tally and SAP B1. Yeshwanthpur.'
  },
  {
    key: 'basavaraj-hadapad', name: 'Basavaraj Hadapad', ...BLR, joinedDaysAgo: 12,
    interests: ['jobs'], website: null,
    about: 'ITI Fitter who has just finished a one-year apprenticeship in a gear manufacturing unit. Looking for a first full-time job.'
  }
]
