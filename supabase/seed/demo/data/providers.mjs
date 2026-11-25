import { CAT } from './categories.mjs'

// Capability profiles (one per provider account) and the requirement posts on
// the demand side for Repair & Services, Job Work and Packers & Movers.

// ============================================================================ Repair & services
export const SERVICE_PROVIDERS = [
  {
    owner: 'sri-durga-cnc-services', daysAgo: 77,
    title: 'CNC Machine Repair, PM & Control Retrofits',
    description: 'Breakdown support within 24 hours across Bangalore for CNC lathes, VMCs and HMCs. Fanuc, Siemens and Mitsubishi control diagnostics, servo and spindle drive repair, ballscrew replacement, and retrofitting old machines with new controls. Preventive maintenance contracts available.',
    categories: [CAT.CNC_TURNING, CAT.VMC, CAT.HMC, CAT.LATHE]
  },
  {
    owner: 'voltech-automation', daysAgo: 63,
    title: 'PLC, VFD & Servo Drive Repair and Panel Building',
    description: 'Card-level repair of VFDs, servo drives and PLC modules (Siemens, Allen-Bradley, Delta, Mitsubishi). PLC/HMI programming and modification, new MCC and PLC panels, and machine electrical rewiring. Workshop in Yeshwanthpur, on-site support available.',
    categories: [CAT.INJECTION_BLOW_MOLDING, CAT.PACKAGING, CAT.FOOD_PACKAGING_MACHINE, CAT.METAL_WORKING]
  },
  {
    owner: 'aircare-compressor', daysAgo: 56,
    title: 'Air Compressor AMC, Overhaul & Spares',
    description: 'AMC and breakdown service for screw and reciprocating compressors (ELGi, Atlas Copco, Kaeser, Ingersoll Rand), air dryers and chillers. Airend overhaul, compressed air leak audits, and filters, oils and kits in stock.',
    categories: [CAT.INDUSTRIAL_COMPRESSOR, CAT.RECIPROCATING_COMPRESSOR, CAT.INDUSTRIAL_CHILLER]
  },
  {
    owner: 'accumeasure-calibration', daysAgo: 52,
    title: 'Instrument Calibration – Lab & On-Site',
    description: 'Calibration of vernier calipers, micrometers, height gauges, slip gauges, pressure gauges, torque wrenches and thermocouples, with traceable certificates. On-site calibration for gauge rooms with 50+ instruments. Turnaround in 3 working days for lab jobs.',
    categories: [CAT.METAL_WORKING_OTHERS, CAT.OTHER_MACHINES_ALL]
  },
  {
    owner: 'spindlecare-engineering', daysAgo: 46,
    title: 'Machine Tool Spindle Repair & Dynamic Balancing',
    description: 'Spindle rebuilding with precision bearing replacement, run-out correction under 2 microns, dynamic balancing and test running at speed. Covers VMC, HMC, turning centre and grinder spindles. Pickup and drop across Bangalore.',
    categories: [CAT.VMC, CAT.HMC, CAT.CNC_TURNING, CAT.GRINDING_MACHINE]
  }
]

export const SERVICE_REQUIREMENTS = [
  {
    key: 'svc-fanuc-spindle-alarm', owner: 'shree-ganesh-precision', categoryId: CAT.CNC_TURNING, daysAgo: 1,
    title: 'Turning Centre Stopped with Spindle Alarm SP9031 – Urgent',
    description: 'Our Fanuc 0i-TD turning centre throws SP9031 (position error) when the spindle accelerates past 2,500 rpm. Encoder cable already checked. Need an engineer on site at Bommasandra today or tomorrow.'
  },
  {
    key: 'svc-imm-hydraulic-leak', owner: 'navya-polymers', categoryId: CAT.INJECTION_BLOW_MOLDING, daysAgo: 4,
    title: 'Hydraulic Leak & Pump Noise on 250 T Moulding Machine',
    description: 'Oil leak at the clamp cylinder and a loud pump noise at high pressure on a 250 T machine. Need diagnosis, seal kit replacement and pump check. Nelamangala.'
  },
  {
    key: 'svc-pouch-machine-amc', owner: 'bhoomi-flexi-packaging', categoryId: CAT.FOOD_PACKAGING_MACHINE, daysAgo: 9,
    title: 'AMC for 4 Collar-Type Pouch Packing Machines',
    description: 'Looking for an annual maintenance contract for 4 pouch packing machines (PLC + servo film pull). Quarterly preventive visits and breakdown response within 8 hours. Jigani now, Bommasandra from next quarter.'
  },
  {
    key: 'svc-gauge-calibration', owner: 'kaveri-auto-components', categoryId: CAT.METAL_WORKING_OTHERS, daysAgo: 13,
    title: 'Annual Calibration of 120 Gauges and Instruments',
    description: 'Need on-site calibration of around 120 instruments — calipers, micrometers, bore gauges, height gauge, plug and ring gauges, and torque wrenches. Certificates must meet IATF audit requirements. KIADB Attibele.'
  },
  {
    key: 'svc-lathe-retrofit', owner: 'peenya-machine-tools', categoryId: CAT.LATHE, daysAgo: 18,
    title: 'Retrofit an Old CNC Lathe with a New Fanuc or Siemens Control',
    description: 'We have a 2006 CNC lathe with an obsolete control and failing drives. Looking for a complete retrofit — control, servo motors, drives and wiring — with commissioning. Please share options and timelines.'
  },
  {
    key: 'svc-press-brake-cylinder', owner: 'vinayaka-sheet-metal', categoryId: CAT.PRESS_BRAKE, daysAgo: 22,
    title: 'Press Brake Hydraulic Cylinder Reseal and Synchronisation',
    description: 'The 100 T press brake ram drifts down and goes out of parallel. Need the cylinders resealed and torsion-bar synchronisation set. Bidadi; can schedule over a weekend.'
  },
  {
    key: 'svc-panel-wiring', owner: 'ecoleaf-biopack', categoryId: CAT.OTHER_MACHINES_ALL, daysAgo: 7,
    title: 'Electrical Panel and Wiring for a New Unit (60 HP Load)',
    description: 'Setting up a new unit with 6 hydraulic plate machines, a dryer and lighting — approx 60 HP connected load. Need a main LT panel, cabling and earthing done, and help with the BESCOM inspection.'
  },
  {
    key: 'svc-dg-overhaul', owner: 'hoskote-logistics-parks', categoryId: CAT.GEN_10_100_KVA, daysAgo: 29,
    title: '62.5 kVA DG Set – Starting Problem and Top Overhaul',
    description: 'Our 62.5 kVA backup DG set (the one we are keeping) is hard to start and smokes on load. Need diagnosis, injector and pump calibration, and a top overhaul quote. Warehouse at Hoskote.'
  }
]

// ============================================================================ Job work
export const JOBWORK_VENDORS = [
  {
    owner: 'vinayaka-sheet-metal', daysAgo: 71,
    title: 'Laser Cutting, CNC Bending & Sheet Metal Fabrication',
    description: '4 kW fibre laser (3 x 1.5 m bed, up to 16 mm MS / 8 mm SS), CNC press brakes up to 3.2 m and a welding bay. Panels, enclosures, brackets and frames from prototype to 10,000 pcs/month. Bidadi, with daily delivery to Bangalore.',
    categories: [CAT.LASER_CUTTING, CAT.PRESS_BRAKE, CAT.SHEARING, CAT.WELDING_CUTTING]
  },
  {
    owner: 'precitech-cnc', daysAgo: 68,
    title: 'CNC Turning & VMC Machining Job Work',
    description: 'Turned and milled parts in steel, stainless, aluminium and brass, from 5 mm to 350 mm dia. 6 turning centres, 4 VMCs (up to 1,000 mm X travel), and CMM inspection reports with every batch. Peenya 3rd Phase.',
    categories: [CAT.CNC_TURNING, CAT.CNC_MILLING, CAT.VMC]
  },
  {
    owner: 'ananya-coating', daysAgo: 54,
    title: 'Shot Blasting, Pre-Treatment & Powder Coating',
    description: 'Shot blasting, 7-tank phosphating and powder coating in any RAL shade, including textured and epoxy-polyester finishes. Oven takes parts up to 6 m long. Salt-spray test reports on request. Bommasandra.',
    categories: [CAT.SHOT_BLASTING, CAT.HEAT_TREATMENT_OTHERS]
  },
  {
    owner: 'laxmi-heat-treaters', daysAgo: 60,
    title: 'Induction Hardening, Carburising & Hardening-Tempering',
    description: 'Induction hardening of shafts and pins up to 1.2 m, gas carburising and sealed-quench hardening and tempering. Hardness, case depth and microstructure reports for every lot. Peenya 1st Stage.',
    categories: [CAT.HEAT_TREATMENT_OTHERS]
  },
  {
    owner: 'bharath-gear-works', daysAgo: 82,
    title: 'Gear Hobbing & Gear Manufacturing Job Work',
    description: 'Spur and helical gear hobbing up to module 8 and 600 mm dia, worm wheels, splines and sprockets. Customer-supplied blanks or complete gears from raw material. Rajajinagar Industrial Estate.',
    categories: [CAT.HOBBING, CAT.LATHE]
  }
]

export const JOBWORK_REQUIREMENTS = [
  {
    key: 'jw-laser-bending-brackets', owner: 'kaveri-auto-components', categoryId: CAT.LASER_CUTTING, daysAgo: 3,
    title: 'Laser Cutting + Bending of 2 mm CRCA Brackets – 5,000 pcs/month',
    description: 'Regular requirement for 6 bracket part numbers in 2 mm CRCA, laser cut and bent, with deburring. Around 5,000 pcs a month in total. Drawings and samples available. Vendor within 25 km of Attibele preferred.'
  },
  {
    key: 'jw-induction-hardening', owner: 'shree-ganesh-precision', categoryId: CAT.HEAT_TREATMENT_OTHERS, daysAgo: 6,
    title: 'Induction Hardening of EN8 Shafts – HRC 50–55',
    description: '1,200 EN8 pump shafts (25 mm dia x 280 mm) need induction hardening on the bearing seats to HRC 50–55, case depth 1.5–2 mm. Hardness report required with each lot. Bommasandra.'
  },
  {
    key: 'jw-mould-inserts-vmc', owner: 'navya-polymers', categoryId: CAT.VMC, daysAgo: 10,
    title: 'VMC Machining of Mould Inserts in P20 and H13',
    description: 'Looking for a tool room vendor to machine core and cavity inserts for 2 new moulds (P20 and H13). 3D models will be shared. Tolerance ±0.01 mm on critical areas; EDM vendor tie-up a plus.'
  },
  {
    key: 'jw-powder-coating-frames', owner: 'bhoomi-flexi-packaging', categoryId: CAT.SHOT_BLASTING, daysAgo: 14,
    title: 'Powder Coating of Machine Frames – RAL 7035',
    description: 'Need shot blasting and powder coating of 12 MS machine frames (up to 2.5 m long) in RAL 7035 light grey, 60–80 micron. Pickup and drop needed from Jigani.'
  },
  {
    key: 'jw-press-frame-fabrication', owner: 'ecoleaf-biopack', categoryId: CAT.WELDING_CUTTING, daysAgo: 8,
    title: 'Fabrication of 3 Hydraulic Press Frames in MS Plate',
    description: 'Need 3 press frames fabricated from 20–25 mm MS plate as per our drawings, with stress relieving and machining of the platen faces. Kanakapura Road.'
  },
  {
    key: 'jw-aluminium-bushes', owner: 'kaveri-auto-components', categoryId: CAT.CNC_TURNING, daysAgo: 19,
    title: 'CNC Turning of Aluminium Bushes – 20,000 pcs',
    description: '6061-T6 aluminium bushes, 18 mm OD x 12 mm ID x 22 mm long, ±0.02 mm on the bore. Bar-fed turning centre preferred. 20,000 pcs over 2 months, with PPAP documents.'
  },
  {
    key: 'jw-spur-gear-hobbing', owner: 'peenya-machine-tools', categoryId: CAT.HOBBING, daysAgo: 24,
    title: 'Spur Gear Hobbing – Module 3, 40 Pieces',
    description: 'Replacement gears for a reconditioned machine: 40 spur gears, module 3, 42 teeth, EN19 blanks supplied by us. Hardening not required.'
  },
  {
    key: 'jw-cylindrical-grinding', owner: 'navya-polymers', categoryId: CAT.CYLINDRICAL_GRINDER, daysAgo: 33,
    title: 'Cylindrical Grinding of Hardened Ejector Pins and Guide Pillars',
    description: 'Around 300 pieces of hardened ejector pins and guide pillars (8–30 mm dia) to be ground to h6 tolerance with Ra 0.4 finish. Regular monthly work for the right vendor.'
  }
]

// ============================================================================ Packers & movers
export const MOVERS = [
  {
    owner: 'hydrolift-movers', daysAgo: 67,
    title: 'HydroLift Machine Movers',
    description: 'Shifting of CNC machines, presses and moulding machines with hydraulic jacks, machine skates, a 25 T crane and low-bed trailers. Insured moves, levelling at the new site, and coordination with the machine supplier for re-commissioning.',
    categories: [CAT.METAL_WORKING, CAT.SHEET_METAL, CAT.PLASTIC_PROCESSING]
  },
  {
    owner: 'karnataka-industrial-shifting', daysAgo: 58,
    title: 'Karnataka Industrial Shifting Co',
    description: 'Complete factory and workshop relocation — dismantling, numbering and packing, transport, re-installation and electrical reconnection. Weekend moves to save production days. Packaging, food and light engineering units are our speciality.',
    categories: [CAT.PACKAGING, CAT.FOOD_PROCESSING, CAT.METAL_WORKING]
  },
  {
    owner: 'speedway-cranes', daysAgo: 44,
    title: 'Speedway Cranes & Rigging',
    description: 'Hydra cranes (12–14 T), mobile cranes up to 80 T, trailers and 3–5 T forklifts on hire with experienced operators. DG sets, transformers, construction equipment and heavy machine loading and unloading.',
    categories: [CAT.CONSTRUCTION, CAT.MATERIAL_HANDLING, CAT.GENERATORS]
  }
]

const BLR_ROUTE = { pickupCity: 'Bangalore', pickupState: 'Karnataka', dropCity: 'Bangalore', dropState: 'Karnataka' }

export const MOVER_REQUIREMENTS = [
  {
    key: 'pm-vmc-peenya-to-buyer', owner: 'peenya-machine-tools', requestType: 'MACHINE_LIFTING', categoryId: CAT.VMC,
    quantity: 1, weight: 6.5, weightUnit: 'TONNE', urgency: 'NEXT_2_WEEKS', daysAgo: 2, ...BLR_ROUTE,
    title: 'Shift a VMC from Peenya to a Buyer in Bommasandra',
    description: 'One BFW VMC (approx 6.5 T) to be loaded at our Peenya yard, transported and placed at the buyer\'s shop floor in Bommasandra. Crane needed at the pickup; jacks and skates at the drop (no crane access inside).'
  },
  {
    key: 'pm-imm-unload', owner: 'navya-polymers', requestType: 'MACHINE_LIFTING', categoryId: CAT.INJECTION_BLOW_MOLDING,
    quantity: 1, weight: 7, weightUnit: 'TONNE', urgency: 'THIS_WEEK', daysAgo: 1, ...BLR_ROUTE,
    title: 'Unload and Position a 150 T Injection Moulding Machine',
    description: 'A newly bought 150 T moulding machine arrives on a trailer at our Nelamangala plant this week. Need a crane to unload and a rigging crew to move it 40 m inside and level it on the foundation.'
  },
  {
    key: 'pm-press-brake-bay-change', owner: 'vinayaka-sheet-metal', requestType: 'MACHINE_LIFTING', categoryId: CAT.PRESS_BRAKE,
    quantity: 1, weight: 8, weightUnit: 'TONNE', urgency: 'FLEXIBLE', daysAgo: 16, ...BLR_ROUTE,
    title: 'Move a 100 T Press Brake to Another Bay in Our Unit',
    description: 'Relocating a 100 T x 3.2 m press brake about 60 m within our Bidadi unit to a new bay. The shed has no EOT crane — needs jacks, skates and a skilled crew. Can be done on a Sunday.'
  },
  {
    key: 'pm-three-power-presses', owner: 'kaveri-auto-components', requestType: 'MACHINE_LIFTING', categoryId: CAT.POWER_PRESS,
    quantity: 3, weight: 12, weightUnit: 'TONNE', urgency: 'NEXT_2_WEEKS', daysAgo: 5, ...BLR_ROUTE,
    title: 'Shift 3 Power Presses (100–200 T) to Our New Plant',
    description: 'Three C-frame power presses (heaviest is about 12 T) moving from our Attibele plant to a new plant 8 km away. Need crane, trailer and foundation bolting at the new site. Moving one press per day is fine.'
  },
  {
    key: 'pm-packaging-unit-move', owner: 'bhoomi-flexi-packaging', requestType: 'SHOP_LIFTING', categoryId: null,
    quantity: 6, weight: null, weightUnit: null, urgency: 'NEXT_2_WEEKS', daysAgo: 4, ...BLR_ROUTE,
    title: 'Relocate Our Packaging Unit from Jigani to Bommasandra',
    description: 'Shifting a 6,000 sq ft unit: 4 pouch machines, 1 lamination machine, 1 slitter, racking, around 15 T of film rolls, and office furniture. Want it done over a weekend with re-installation and electrical reconnection.'
  },
  {
    key: 'pm-small-workshop-move', owner: 'ecoleaf-biopack', requestType: 'SHOP_LIFTING', categoryId: null,
    quantity: 4, weight: null, weightUnit: null, urgency: 'FLEXIBLE', daysAgo: 12, ...BLR_ROUTE,
    title: 'Move a Small Workshop – 4 Machines and Raw Material',
    description: 'Moving our pilot unit to a bigger shed on Kanakapura Road: 4 hydraulic plate machines (around 800 kg each), a dryer, and about 2 T of raw areca sheaths. One truck and a loading crew should do it.'
  }
]
