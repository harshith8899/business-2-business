import { CAT } from './categories.mjs'

// marketplace_listings. Photos are picked up from assets/photos/<key>-<n>.jpg at
// build time (see build.mjs); `photoQuery` is only what fetch-photos.py searched
// Wikimedia Commons for. Requirement posts carry no photos, as in real usage.
//
// Machinery SELL descriptions use the "Label: value" spec lines that
// ListingForm's spec-suggestion chips produce (Make / Model / Year / …).

export const LISTINGS = [
  // ======================================================================= MACHINERY — SELL
  {
    key: 'haas-sl20', owner: 'peenya-machine-tools', section: 'MACHINERY', intent: 'SELL',
    categoryId: CAT.CNC_TURNING, condition: 'USED', price: 1250000, quantity: 1, daysAgo: 3,
    advertisedDaysAgo: 1, photoQuery: 'CNC lathe turning center',
    title: 'Haas SL-20 CNC Turning Centre with Tailstock & Tool Presetter',
    description: `Make: Haas
Model: SL-20
Year: 2008
Control: Haas CNC
Chuck: 8" hydraulic, 10-station turret
Max cutting dia / length: 260 mm / 500 mm
Power: 20 HP vector drive
Weight: approx 3,600 kg
Imported used machine, fully reconditioned in our workshop — new turret seals and spindle belts. Tailstock and tool presetter included. Can be shown under power at our Peenya 2nd Stage yard; loading on buyer's account.`
  },
  {
    key: 'bfw-vmc-850', owner: 'peenya-machine-tools', section: 'MACHINERY', intent: 'SELL',
    categoryId: CAT.VMC, condition: 'USED', price: 2250000, quantity: 1, daysAgo: 6,
    advertisedDaysAgo: 2, photoQuery: 'vertical machining center',
    title: 'BFW VMC 850 Vertical Machining Centre with 24-Tool ATC',
    description: `Make: BFW
Model: BMV 45 TC24 (850 class)
Year: 2014
Control: Siemens 828D
Travel X/Y/Z: 800 / 500 / 500 mm
Spindle: BT40, 8,000 rpm
Weight: approx 6,500 kg
Running in production till last month, replaced by a 5-axis machine. Ballscrews and way covers in good condition, all manuals and electrical drawings available. Inspection by appointment, Peenya.`
  },
  {
    key: 'hmt-nh22-lathe', owner: 'bharath-gear-works', section: 'MACHINERY', intent: 'SELL',
    categoryId: CAT.LATHE, condition: 'USED', price: 185000, quantity: 1, daysAgo: 9,
    photoQuery: 'engine lathe machine shop',
    title: 'HMT NH22 All-Geared Lathe – 6 ft Bed',
    description: `Make: HMT
Model: NH22
Year: 1998
Bed length: 6 ft (1,500 mm between centres)
Power: 7.5 HP
Weight: approx 2,100 kg
Comes with 3-jaw and 4-jaw chucks, steady rest, follow rest and tool post. Gearbox and apron in good working order, slight bed wear near the chuck. Selling as we are moving to CNC. Rajajinagar Industrial Estate.`
  },
  {
    key: 'press-brake-33t', owner: 'vinayaka-sheet-metal', section: 'MACHINERY', intent: 'SELL',
    categoryId: CAT.PRESS_BRAKE, condition: 'USED', price: 425000, quantity: 1, daysAgo: 12,
    photoQuery: 'press brake machine',
    title: 'Compact Hydraulic Press Brake 33 Ton x 5 ft',
    description: `Make: Tommy Industrial
Model: TIHB33-5
Year: 2019
Capacity: 33 ton, 1,600 mm bending length
Control: NC with motorised back gauge, foot pedal
Weight: approx 2,300 kg
Used only for small brackets and clips, around 4 hours a day. Selling because we have moved small-part bending to our CNC press brakes. Comes with one punch and a 4-way die. Bidadi Industrial Area — can help with loading.`
  },
  {
    key: 'radial-drill-40mm', owner: 'shree-ganesh-precision', section: 'MACHINERY', intent: 'SELL',
    categoryId: CAT.RADIAL_DRILLING, condition: 'USED', price: 165000, quantity: 1, daysAgo: 15,
    photoQuery: 'radial drilling machine',
    title: 'Batliboi Radial Drilling Machine – 40 mm Capacity',
    description: `Make: Batliboi
Model: BR-40
Year: 2009
Drilling capacity: 40 mm in steel
Arm length: 1,000 mm
Power: 3 HP
Weight: approx 1,800 kg
Fully working, all gear speeds and auto-feed functional. Box table included. Available at our Bommasandra unit.`
  },
  {
    key: 'proth-surface-grinder', owner: 'peenya-machine-tools', section: 'MACHINERY', intent: 'SELL',
    categoryId: CAT.SURFACE_GRINDER, condition: 'USED', price: 285000, quantity: 1, daysAgo: 18,
    photoQuery: 'surface grinder machine',
    title: 'Proth Hydraulic Surface Grinder with Magnetic Chuck',
    description: `Make: Proth (Taiwan)
Table size: 250 x 500 mm
Magnetic chuck: electro-permanent, with demagnetiser
Feeds: hydraulic table, auto cross-feed
Year: 2011
Weight: approx 1,500 kg
Came out of a tool room in Bommasandra. Spindle runs quiet, new wheel fitted and wheel flange included. Ideal for die and fixture plates. Peenya 2nd Stage.`
  },
  {
    key: 'borche-imm-robot', owner: 'navya-polymers', section: 'MACHINERY', intent: 'SELL',
    categoryId: CAT.INJECTION_BLOW_MOLDING, condition: 'USED', price: 2350000, quantity: 1, daysAgo: 21,
    photoQuery: 'injection molding machine',
    title: 'Borche Servo Injection Moulding Machine with Picker Robot & Conveyor',
    description: `Make: Borche
Clamping force: 160 ton (servo hydraulic)
Year: 2017
Robot: 3-axis traverse sprue/part picker
Extras: take-off conveyor and safety guarding
Weight: approx 6,500 kg
Running in production now — can be seen at our Nelamangala plant. Moulds not included. We are moving to two bigger machines for a switchgear order.`
  },
  {
    key: 'elgi-screw-compressor', owner: 'kaveri-auto-components', section: 'MACHINERY', intent: 'SELL',
    categoryId: CAT.INDUSTRIAL_COMPRESSOR, condition: 'USED', price: 245000, quantity: 1, daysAgo: 24,
    photoQuery: 'screw air compressor industrial',
    title: 'ELGi 15 HP Screw Air Compressor with Dryer & Tank',
    description: `Make: ELGi
Model: EG 11
Year: 2019
Power: 11 kW (15 HP)
FAD: 62 cfm at 7.5 bar
Running hours: 14,200
Sold with a refrigerated air dryer and a 500 litre receiver tank. Serviced on schedule by the authorised dealer, records available. Replaced by a bigger centralised system. KIADB Attibele.`
  },
  {
    key: 'multihead-vffs-line', owner: 'bhoomi-flexi-packaging', section: 'MACHINERY', intent: 'SELL',
    categoryId: CAT.FOOD_PACKAGING_MACHINE, condition: 'USED', price: 1450000, quantity: 1, daysAgo: 27,
    photoQuery: 'vertical form fill seal packaging machine',
    title: 'Multihead Weigher + VFFS Pouch Packing Line for Snacks',
    description: `Line: 10-head multihead weigher on a SS platform, VFFS pillow-pouch machine and rotary collection table
Year: 2020
Speed: up to 50 pouches/min (namkeen, chips, dry fruits)
Pouch size: 50 g – 1 kg
Power: 6 kW
Used for 2 years on a snack contract that has ended. Complete line with spare former. The photo was taken at the trade fair where we bought it. Jigani — can be seen before we move.`
  },
  {
    key: 'kirloskar-dg-82kva', owner: 'hoskote-logistics-parks', section: 'MACHINERY', intent: 'SELL',
    categoryId: CAT.GEN_10_100_KVA, condition: 'USED', price: 520000, quantity: 1, daysAgo: 30,
    photoQuery: 'diesel generator set silent canopy',
    title: 'Kirloskar 82.5 kVA Silent Diesel Generator',
    description: `Make: Kirloskar
Model: KG1-82.5WS (Green series)
Year: 2017
Output: 82.5 kVA, 3-phase
Running hours: 6,200
Weight: approx 1,900 kg
Acoustic canopy, AMF panel and 3 batteries included. Recently load-tested. Moving to grid plus solar at our warehouse, so this is surplus. Hoskote.`
  },

  // ======================================================================= MACHINERY — REQUIREMENT
  {
    key: 'req-cnc-turning-centres', owner: 'shree-ganesh-precision', section: 'MACHINERY', intent: 'REQUIREMENT',
    categoryId: CAT.CNC_TURNING, condition: 'USED', price: 1200000, quantity: 2, daysAgo: 2, photoQuery: 'CNC lathe',
    title: 'Looking for 2 Used CNC Turning Centres – 8" Chuck, Fanuc',
    description: 'Need two CNC turning centres for an export order. 8" chuck, minimum 250 mm turning dia, Fanuc 0i preferred, 2012 or newer. Budget is per machine. Should be under power for inspection in or around Bangalore; we can arrange our own transport.'
  },
  {
    key: 'req-power-press-200t', owner: 'kaveri-auto-components', section: 'MACHINERY', intent: 'REQUIREMENT',
    categoryId: CAT.POWER_PRESS, condition: null, price: 1500000, quantity: 1, daysAgo: 8, photoQuery: 'mechanical power press',
    title: 'Need 200 Ton Mechanical Power Press (C-Frame or H-Frame)',
    description: 'Required for a new progressive-tool line. 200 ton, bed area at least 1,200 x 800 mm, with pneumatic clutch-brake and safety light curtains. New or used in good condition. Delivery to KIADB Attibele within 6 weeks.'
  },
  {
    key: 'req-industrial-chiller', owner: 'navya-polymers', section: 'MACHINERY', intent: 'REQUIREMENT',
    categoryId: CAT.INDUSTRIAL_CHILLER, condition: 'NEW', price: 350000, quantity: 1, daysAgo: 14, photoQuery: 'industrial chiller',
    title: 'Require 10 TR Air-Cooled Industrial Chiller for Moulding Shop',
    description: 'Looking for a 10 TR air-cooled water chiller to serve 4 injection moulding machines. Scroll compressor, stainless steel tank, outlet temp control ±1 °C. Please quote with installation and one-year warranty. Nelamangala.'
  },
  {
    key: 'req-areca-plate-machine', owner: 'ecoleaf-biopack', section: 'MACHINERY', intent: 'REQUIREMENT',
    categoryId: CAT.OTHER_MACHINES_ALL, condition: 'NEW', price: 250000, quantity: 3, daysAgo: 5, photoQuery: 'areca leaf plates',
    title: 'Need Hydraulic Areca Leaf Plate Making Machines – Double Die',
    description: 'Planning to add 3 hydraulic double-die areca leaf plate machines with 6", 8", 10" and 12" dies. Budget is per machine including dies. Prefer a Karnataka manufacturer who can do installation and operator training at Kanakapura Road.'
  },

  // ======================================================================= TOOLS & ACCESSORIES — SELL
  {
    key: 'mitutoyo-digital-caliper', owner: 'rajajinagar-tools', section: 'TOOLS_ACCESSORIES', intent: 'SELL',
    categoryId: null, condition: 'NEW', price: 2850, quantity: 25, daysAgo: 4,
    photoQuery: 'digital vernier caliper',
    title: 'Mitutoyo Digital Vernier Caliper 0–150 mm (500-196-30)',
    description: 'Genuine Mitutoyo Absolute digimatic caliper, 0–150 mm, 0.01 mm resolution, with case and calibration certificate. Price is per piece, GST bill provided. Dealer and bulk enquiries welcome.'
  },
  {
    key: 'cnmg-carbide-inserts', owner: 'rajajinagar-tools', section: 'TOOLS_ACCESSORIES', intent: 'SELL',
    categoryId: CAT.CNC_TURNING, condition: 'NEW', price: 3200, quantity: 40, daysAgo: 7,
    photoQuery: 'carbide inserts cutting tool',
    title: 'Carbide Turning Inserts CNMG 120408 – Box of 10',
    description: 'CNMG 120408 coated carbide inserts for steel (P25 grade), suitable for medium roughing and finishing. Price per box of 10. Also stock WNMG, DNMG, TNMG and VBMT — ask for the full price list.'
  },
  {
    key: 'bt40-er32-holders', owner: 'rajajinagar-tools', section: 'TOOLS_ACCESSORIES', intent: 'SELL',
    categoryId: CAT.VMC, condition: 'NEW', price: 14500, quantity: 6, daysAgo: 10,
    photoQuery: 'CNC tool holder collet chuck',
    title: 'BT40 ER32 Collet Chuck Tool Holders – Set of 5 with Pull Studs',
    description: 'Balanced BT40-ER32-70 tool holders (G6.3 at 12,000 rpm), set of 5 with pull studs. Fits most VMCs (BFW, Ace, LMW, Jyoti). Price per set; ER32 collet sets available separately.'
  },
  {
    key: 'dewalt-angle-grinder', owner: 'rajajinagar-tools', section: 'TOOLS_ACCESSORIES', intent: 'SELL',
    categoryId: null, condition: 'NEW', price: 3350, quantity: 15, daysAgo: 13,
    photoQuery: 'angle grinder power tool',
    title: 'DeWalt 4" (100 mm) Angle Grinder – Dealer Stock',
    description: '100 mm angle grinder with side handle and guard, 1 year manufacturer warranty. Photo shows our counter demo piece; units sold are new in box. Price per piece with GST invoice; free delivery in Rajajinagar, Peenya and Yeshwanthpur for 3 or more.'
  },
  {
    key: 'dial-indicator-mag-stand', owner: 'rajajinagar-tools', section: 'TOOLS_ACCESSORIES', intent: 'SELL',
    categoryId: null, condition: 'NEW', price: 2400, quantity: 12, daysAgo: 19,
    photoQuery: 'dial indicator magnetic base',
    title: 'Dial Indicator 0–10 mm with Magnetic Base Stand',
    description: 'Plunger dial gauge 0–10 mm x 0.01 mm with 60 kg-pull magnetic base and fine adjustment. Good for lathe and VMC set-up and run-out checks. Price per set.'
  },
  {
    key: 'lathe-chuck-200mm', owner: 'peenya-machine-tools', section: 'TOOLS_ACCESSORIES', intent: 'SELL',
    categoryId: CAT.LATHE, condition: 'USED', price: 9500, quantity: 2, daysAgo: 16,
    photoQuery: 'lathe chuck three jaw',
    title: '3-Jaw Self-Centring Lathe Chuck 200 mm with Key – Used',
    description: 'Removed from a conventional lathe we sold. 200 mm (8") 3-jaw chuck rated to 2,500 rpm, with chuck key and reversible jaws. Run-out under 0.05 mm. Back plate not included. Price per chuck, Peenya.'
  },
  {
    key: 'gear-hob-set', owner: 'bharath-gear-works', section: 'TOOLS_ACCESSORIES', intent: 'SELL',
    categoryId: CAT.HOBBING, condition: 'USED', price: 18000, quantity: 1, daysAgo: 23,
    photoQuery: 'gear hob cutter',
    title: 'HSS Gear Hob Cutters Module 1 to 4 – Set of 6',
    description: 'Surplus HSS single-start hobs, module 1, 1.5, 2, 2.5, 3 and 4, 20° pressure angle, re-sharpened and ready to use. Selling as a set only.'
  },
  {
    key: 'press-brake-tooling', owner: 'vinayaka-sheet-metal', section: 'TOOLS_ACCESSORIES', intent: 'SELL',
    categoryId: CAT.PRESS_BRAKE, condition: 'USED', price: 42000, quantity: 1, daysAgo: 28,
    photoQuery: 'press brake tooling punch die',
    title: 'Press Brake Punch & 4-Way V-Die Set – 3 m Length',
    description: 'Sectional 88° goose-neck punch and 4-way V-die block (V8/V12/V16/V22), total 3,000 mm, Promecam style. Light use, no chipping. Freed up after we moved our 100 T machine to precision-ground tooling. Bidadi.'
  },

  // ======================================================================= TOOLS & ACCESSORIES — REQUIREMENT
  {
    key: 'req-hss-drills-taps', owner: 'shree-ganesh-precision', section: 'TOOLS_ACCESSORIES', intent: 'REQUIREMENT',
    categoryId: null, condition: 'NEW', price: 25000, quantity: 1, daysAgo: 11, photoQuery: 'twist drill bits',
    title: 'Monthly Supply of HSS-Co Drills and Machine Taps',
    description: 'Looking for a dealer to supply HSS-Co drills (3–16 mm) and spiral-point machine taps (M4–M16) every month, approx ₹25,000 per month. Branded only (YG-1, Addison, Totem or equivalent). Delivery to Bommasandra.'
  },
  {
    key: 'req-pneumatic-torque-wrench', owner: 'kaveri-auto-components', section: 'TOOLS_ACCESSORIES', intent: 'REQUIREMENT',
    categoryId: null, condition: 'NEW', price: 60000, quantity: 4, daysAgo: 17, photoQuery: 'pneumatic torque wrench',
    title: 'Looking for Pneumatic Torque Wrenches 10–60 Nm',
    description: 'Need 4 pneumatic shut-off torque wrenches, 10–60 Nm, for an assembly line. Calibration certificate required. Budget is per piece; please share brand and lead time.'
  },
  {
    key: 'req-mould-temp-controller', owner: 'navya-polymers', section: 'TOOLS_ACCESSORIES', intent: 'REQUIREMENT',
    categoryId: CAT.INJECTION_BLOW_MOLDING, condition: null, price: 85000, quantity: 2, daysAgo: 25, photoQuery: 'mold temperature controller',
    title: 'Require Mould Temperature Controllers (Water Type, 9 kW)',
    description: 'Need 2 water-type mould temperature controllers up to 120 °C, 9 kW heater, with digital PID control. New or lightly used. Budget per unit, Nelamangala.'
  },

  // ======================================================================= SCRAP — SELL
  {
    key: 'ms-turning-chips', owner: 'kaveri-auto-components', section: 'SCRAP', intent: 'SELL',
    material: 'MS', shape: 'Metal Chips', weight: 2000, weightUnit: 'KG', price: 64000, daysAgo: 2,
    photoQuery: 'metal turning chips swarf',
    title: 'MS Turning Chips Scrap – 2 Tonnes',
    description: 'Mild steel turning and drilling chips from our machine shop, oil drained, no mixing with cast iron. About 2 tonnes ready now and around 1.5 tonnes generated every month. Asking ₹32/kg. Pickup from KIADB Attibele.'
  },
  {
    key: 'copper-wire-scrap', owner: 'sai-ram-scrap', section: 'SCRAP', intent: 'SELL',
    material: 'Copper', shape: 'Round', weight: 350, weightUnit: 'KG', price: 252000, daysAgo: 5,
    photoQuery: 'copper wire scrap recycling',
    title: 'Bare Bright Copper Wire Scrap – 350 kg',
    description: 'Clean, stripped bright copper wire from motor rewinding, no insulation or tin. 350 kg available. Rate ₹720/kg, weighment at our Mysore Road weighbridge.'
  },
  {
    key: 'crca-sheet-offcuts', owner: 'kaveri-auto-components', section: 'SCRAP', intent: 'SELL',
    material: 'Steel', shape: 'Sheet', weight: 5000, weightUnit: 'KG', price: 190000, daysAgo: 9,
    photoQuery: 'sheet metal scrap offcuts',
    title: 'CRCA Sheet Offcuts & Skeleton Scrap – 5 Tonnes / Month',
    description: 'Press shop skeleton and offcuts of CRCA sheet, 0.8 to 3 mm, clean and oil-free. About 5 tonnes a month on a regular contract. Asking ₹38/kg, ex-factory Attibele. Buyers with GST registration only.'
  },
  {
    key: 'pp-abs-regrind', owner: 'navya-polymers', section: 'SCRAP', intent: 'SELL',
    material: 'Plastic', shape: 'Solid', weight: 800, weightUnit: 'KG', price: 44000, daysAgo: 13,
    photoQuery: 'plastic regrind granules',
    title: 'PP & ABS Runner Scrap / Regrind – 800 kg',
    description: 'Sorted runner and rejected parts — 500 kg natural PP and 300 kg black ABS, ground to 6 mm. Bagged in 25 kg HDPE bags. ₹55/kg average, Nelamangala.'
  },
  {
    key: 'mixed-ewaste-lot', owner: 'greenloop-ewaste', section: 'SCRAP', intent: 'SELL',
    material: 'E-Waste', shape: 'Solid', weight: 600, weightUnit: 'KG', price: 90000, daysAgo: 20,
    photoQuery: 'electronic waste circuit boards pile',
    title: 'Mixed PCB & Electronic Scrap Lot – 600 kg',
    description: 'Dismantled motherboards, SMPS boards and networking cards from corporate IT disposal. Sold only to authorised recyclers or refiners, with documents. Lot price; inspection at KIADB Hoskote.'
  },
  {
    key: 'aluminium-swarf', owner: 'bharath-gear-works', section: 'SCRAP', intent: 'SELL',
    material: 'Aluminium', shape: 'Metal Chips', weight: 450, weightUnit: 'KG', price: 76500, daysAgo: 26,
    photoQuery: 'aluminium chips machining scrap',
    title: 'Aluminium Swarf from CNC Machining – 450 kg',
    description: 'LM6 and 6061 aluminium machining chips, coolant drained, stored indoors. ₹170/kg, Rajajinagar Industrial Estate.'
  },

  // ======================================================================= SCRAP — REQUIREMENT
  {
    key: 'req-brass-scrap', owner: 'sai-ram-scrap', section: 'SCRAP', intent: 'REQUIREMENT',
    material: 'Brass', shape: 'Metal Chips', weight: 1000, weightUnit: 'KG', price: 480000, daysAgo: 4, photoQuery: 'brass scrap',
    title: 'Buying Brass Turnings & Honey Scrap – Up to 1 Tonne',
    description: 'Regular buyer of brass turnings, honey and brass fittings scrap from machine shops. Best market rate, on-the-spot payment, own vehicle for pickup anywhere in Bangalore.'
  },
  {
    key: 'req-it-ewaste', owner: 'greenloop-ewaste', section: 'SCRAP', intent: 'REQUIREMENT',
    material: 'E-Waste', shape: 'Solid', weight: 2000, weightUnit: 'KG', price: null, daysAgo: 10, photoQuery: 'server rack electronic waste',
    title: 'Buying Old Servers, UPS Batteries & IT E-Waste',
    description: 'We buy end-of-life servers, desktops, laptops, UPS units and batteries from offices and factories. Data wiping certificate and recycling certificate provided. Free pickup for lots above 200 kg.'
  },
  {
    key: 'req-cast-iron-scrap', owner: 'sai-ram-scrap', section: 'SCRAP', intent: 'REQUIREMENT',
    material: 'Iron', shape: 'Solid', weight: 10000, weightUnit: 'KG', price: 340000, daysAgo: 22, photoQuery: 'cast iron scrap',
    title: 'Buying Cast Iron Scrap – Old Machines & Heavy Melting',
    description: 'Looking for cast iron scrap from old machine beds, castings and boring. Can dismantle and cut old machines on site. Up to 10 tonnes a month.'
  },

  // ======================================================================= PROPERTY — SELL (offers)
  {
    key: 'shed-doddaballapur', owner: 'northgate-realty', section: 'PROPERTY', intent: 'SELL',
    dealType: 'RENT', propertyType: 'Industrial Shed', areaSqft: 10000, price: 220000, daysAgo: 3,
    photoQuery: 'industrial shed building',
    title: '10,000 sq ft Industrial Shed for Rent – KIADB Doddaballapur',
    description: 'PEB shed on a 20,000 sq ft plot in KIADB Doddaballapur Apparel Park area. 9 m eave height, 150 kVA power sanctioned, 5 T EOT crane girder ready, 2 loading docks and a 1,200 sq ft office block. ₹22/sq ft, 3 months deposit, available immediately.'
  },
  {
    key: 'warehouse-hoskote', owner: 'hoskote-logistics-parks', section: 'PROPERTY', intent: 'SELL',
    dealType: 'RENT', propertyType: 'Warehouse', areaSqft: 45000, price: 1080000, daysAgo: 7,
    advertisedDaysAgo: 3, photoQuery: 'warehouse interior racking',
    title: 'Grade-A Warehouse 45,000 sq ft – Hoskote, NH-75',
    description: 'FM2 floor, 12 m clear height, 8 dock levellers, fire sprinklers and hydrant, 24x7 security. 4 km from Hoskote toll on Old Madras Road. Can be split into 2 units of 22,500 sq ft. ₹24/sq ft per month.'
  },
  {
    key: 'factory-bommasandra-sale', owner: 'northgate-realty', section: 'PROPERTY', intent: 'SELL',
    dealType: 'SALE', propertyType: 'Factory Building', areaSqft: 22000, price: 145000000, daysAgo: 12,
    photoQuery: 'factory building exterior',
    title: 'Running-Condition Factory for Sale – Bommasandra Industrial Area, 1 Acre',
    description: 'KIADB-allotted 1 acre plot with 22,000 sq ft built-up — 16,000 sq ft RCC shop floor and 6,000 sq ft two-floor office. 250 kVA HT connection, borewell, compound wall. Clear title, OC available. Price negotiable.'
  },
  {
    key: 'plot-harohalli', owner: 'northgate-realty', section: 'PROPERTY', intent: 'SELL',
    dealType: 'SALE', propertyType: 'Industrial Plot / Land', areaSqft: 87120, price: 90000000, daysAgo: 19,
    photoQuery: 'vacant land plot',
    title: '2 Acre Industrial Plot for Sale – KIADB Harohalli Phase 2',
    description: 'Corner plot on a 30 m road, fully levelled with compound wall. Power and water lines at the plot boundary. Suitable for engineering, food processing or warehousing. ₹4.5 Cr per acre.'
  },
  {
    key: 'showroom-peenya', owner: 'northgate-realty', section: 'PROPERTY', intent: 'SELL',
    dealType: 'RENT', propertyType: 'Showroom', areaSqft: 1800, price: 75000, daysAgo: 24,
    photoQuery: 'commercial shop front showroom',
    title: 'Ground-Floor Showroom for Rent – Peenya Main Road',
    description: '1,800 sq ft ground-floor showroom with 30 ft frontage on Tumkur Road service lane, near Peenya Industry metro station. Suits machine tool, tools or hardware dealers. Parking for 4 cars.'
  },
  {
    key: 'cold-storage-hoskote', owner: 'hoskote-logistics-parks', section: 'PROPERTY', intent: 'SELL',
    dealType: 'RENT', propertyType: 'Cold Storage', areaSqft: 8000, price: 320000, daysAgo: 31,
    photoQuery: 'cold storage warehouse',
    title: 'Multi-Chamber Cold Storage 8,000 sq ft with Loading Dock – Hoskote',
    description: 'Older single-storey building with a raised loading dock, fully re-insulated in 2023. 4 chambers with independent control from -18 °C to +4 °C, about 600 pallet positions, and DG backup. Suitable for dairy, frozen foods and pharma. Rent includes maintenance of refrigeration.'
  },

  // ======================================================================= PROPERTY — REQUIREMENT
  {
    key: 'req-shed-attibele', owner: 'kaveri-auto-components', section: 'PROPERTY', intent: 'REQUIREMENT',
    dealType: 'RENT', propertyType: 'Industrial Shed', areaSqft: 18000, price: 380000, daysAgo: 6, photoQuery: 'warehouse building India',
    title: 'Need 15,000–20,000 sq ft Shed near Attibele / Hosur Road',
    description: 'Looking for an industrial shed for a new press shop. Minimum 200 kVA power, floor that can take press foundations, 8 m+ height and truck access. Within 10 km of Attibele, possession in 2 months. Owners preferred.'
  },
  {
    key: 'req-small-shed-kanakapura', owner: 'ecoleaf-biopack', section: 'PROPERTY', intent: 'REQUIREMENT',
    dealType: 'RENT', propertyType: 'Industrial Shed', areaSqft: 3000, price: 60000, daysAgo: 15, photoQuery: 'small factory shed',
    title: 'Looking for 3,000 sq ft Shed – Kanakapura Road / Harohalli',
    description: 'Need a small shed with 3-phase power (40 kVA), water and space to dry raw areca sheaths outside. Kanakapura Road, Harohalli or nearby.'
  },
  {
    key: 'req-plot-jigani', owner: 'bhoomi-flexi-packaging', section: 'PROPERTY', intent: 'REQUIREMENT',
    dealType: 'SALE', propertyType: 'Industrial Plot / Land', areaSqft: 43560, price: 60000000, daysAgo: 27, photoQuery: 'empty land plot India',
    title: 'Looking to Buy ½–1 Acre Industrial Plot in Jigani / Anekal',
    description: 'Want to buy a converted industrial plot of ½ to 1 acre in KIADB Jigani, Bommasandra-Jigani Link Road or Anekal. Clear title and road access for 32 ft containers are a must.'
  }
]
