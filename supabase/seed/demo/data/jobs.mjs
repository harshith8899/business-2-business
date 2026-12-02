import { CAT } from './categories.mjs'

// job_posts (employers) and job_seeker_profiles (individuals). Each seeker has a
// `resume` block that make-resumes.mjs renders into assets/resumes/<owner>.pdf;
// build.mjs then points resume_url at the public `resumes` bucket URL.
// job_category values must be in JOB_CATEGORIES (src/lib/constants.js).

export const JOB_POSTS = [
  {
    key: 'job-cnc-turning-operator', owner: 'shree-ganesh-precision', jobCategory: 'Operator', categoryId: CAT.CNC_TURNING, daysAgo: 2,
    title: 'CNC Turning Operator – Fanuc (2 Openings, Shift Work)',
    description: `We are looking for 2 CNC turning operators for our Bommasandra unit.

• ITI Turner/Machinist with 2+ years on CNC turning centres
• Able to load programs, set offsets and inspect with a vernier, micrometer and bore gauge
• Rotational shifts (6 am – 2 pm / 2 pm – 10 pm)

Salary: ₹18,000 – ₹24,000 per month + PF, ESI, attendance bonus and canteen.`
  },
  {
    key: 'job-vmc-programmer', owner: 'shree-ganesh-precision', jobCategory: 'Programmer', categoryId: CAT.VMC, daysAgo: 6,
    title: 'VMC Programmer & Setter – Mastercam',
    description: `Experienced VMC programmer and setter for valve body and pump housing jobs.

• 4+ years on VMCs with Fanuc/Siemens controls
• Mastercam or Fusion 360 CAM, plus manual programming for simple jobs
• Fixture set-up, tool selection and first-piece approval

Salary: ₹32,000 – ₹42,000 per month depending on experience. General shift.`
  },
  {
    key: 'job-maintenance-electrician', owner: 'kaveri-auto-components', jobCategory: 'Technician', categoryId: CAT.POWER_PRESS, daysAgo: 4,
    title: 'Maintenance Electrician – Press Shop (ITI / Diploma)',
    description: `Maintenance electrician for a press shop with 40+ power presses.

• ITI Electrician or Diploma (EEE) with 3–8 years of factory maintenance
• Motor control circuits, VFDs, basic PLC fault finding, panel wiring
• Ready to work in shifts and attend breakdowns

Salary: ₹22,000 – ₹30,000 per month + overtime. Company transport from Electronic City and Hosur Road.`
  },
  {
    key: 'job-quality-inspector', owner: 'kaveri-auto-components', jobCategory: 'Other', categoryId: null, daysAgo: 11,
    title: 'Quality Inspector – Sheet Metal & Machined Parts',
    description: `Quality inspector for incoming, in-process and final inspection.

• Diploma Mechanical, 2–5 years in an automotive supplier
• Comfortable with height gauge, profile projector and CMM basics
• Knowledge of PPAP, control plans and 8D reports is a plus

Salary: ₹20,000 – ₹28,000 per month. KIADB Attibele.`
  },
  {
    key: 'job-imm-operator', owner: 'navya-polymers', jobCategory: 'Operator', categoryId: CAT.INJECTION_BLOW_MOLDING, daysAgo: 8,
    title: 'Injection Moulding Machine Operator',
    description: `Operators needed for 80–250 T injection moulding machines.

• 1–3 years of moulding experience; freshers with ITI can apply
• Mould loading, basic process setting and visual inspection
• Rotational shifts

Salary: ₹15,000 – ₹19,000 per month + PF/ESI. Free accommodation for candidates from outside Bangalore. Nelamangala.`
  },
  {
    key: 'job-tig-mig-welder', owner: 'vinayaka-sheet-metal', jobCategory: 'Other', categoryId: CAT.WELDING_CUTTING, daysAgo: 14,
    title: 'TIG / MIG Welder – Sheet Metal Fabrication',
    description: `Welders for sheet metal enclosures and frames.

• 3+ years of TIG welding on SS (1–3 mm) and MIG on MS
• Can read fabrication drawings and use fixtures
• Grinding and finishing of welds

Salary: ₹20,000 – ₹27,000 per month. Bidadi Industrial Area.`
  },
  {
    key: 'job-forklift-driver', owner: 'hoskote-logistics-parks', jobCategory: 'Driver', categoryId: CAT.MATERIAL_HANDLING_MACHINERY, daysAgo: 5,
    title: 'Forklift Operator / Driver – Warehouse (Hoskote)',
    description: `Forklift operators for a Grade-A warehouse.

• Valid forklift licence; HMV licence preferred
• 2+ years on diesel and electric reach-truck forklifts
• Day and night shifts

Salary: ₹19,000 – ₹23,000 per month + shift allowance and free transport from KR Puram.`
  },
  {
    key: 'job-cnc-service-engineer', owner: 'sri-durga-cnc-services', jobCategory: 'Technician', categoryId: CAT.CNC_TURNING, daysAgo: 10,
    title: 'CNC Field Service Engineer – Bangalore',
    description: `Field service engineer for CNC breakdown and PM visits at customer sites.

• Diploma/B.E. (Mechatronics, EEE or Mechanical) with 2+ years of CNC service
• Fanuc/Siemens alarm diagnosis, servo and spindle drive troubleshooting
• Two-wheeler and licence required; travel within Bangalore

Salary: ₹28,000 – ₹40,000 per month + travel allowance and incentives.`
  },
  {
    key: 'job-packing-helpers', owner: 'bhoomi-flexi-packaging', jobCategory: 'Helper / Labour', categoryId: null, daysAgo: 3,
    title: 'Packing Helpers – Day Shift (6 Openings)',
    description: `Helpers for pouch packing, carton packing and loading.

• No experience needed; basic reading of labels
• Day shift, 9 am – 6 pm, Monday to Saturday

Salary: ₹13,500 per month + PF/ESI and lunch. Jigani (moving to Bommasandra next quarter).`
  },
  {
    key: 'job-fixture-design-engineer', owner: 'precitech-cnc', jobCategory: 'Designer', categoryId: CAT.VMC, daysAgo: 16,
    title: 'Design Engineer – Fixtures & Jigs (SolidWorks)',
    description: `Design engineer to design machining fixtures and inspection gauges.

• B.E./Diploma Mechanical with 2–5 years in fixture or tool design
• SolidWorks 3D and 2D detailing, GD&T, tolerance stack-up
• Hydraulic fixture experience is a plus

Salary: ₹30,000 – ₹45,000 per month. Peenya 3rd Phase.`
  },
  {
    key: 'job-tool-room-fitter', owner: 'kaveri-auto-components', jobCategory: 'Mechanic', categoryId: CAT.POWER_PRESS, daysAgo: 20,
    title: 'Tool Room Fitter / Press Tool Maintenance',
    description: `Fitter to maintain progressive and blanking press tools.

• ITI Fitter/Tool & Die maker with 3+ years in press tool maintenance
• Punch and die sharpening, shimming, tool setting on presses

Salary: ₹21,000 – ₹28,000 per month + overtime. KIADB Attibele.`
  }
]

export const JOB_SEEKERS = [
  {
    owner: 'ravi-kumar-h', experienceYears: 5, daysAgo: 40,
    headline: 'CNC Turning Operator – 5 Years, Fanuc & Siemens',
    about: 'ITI Turner with 5 years running CNC turning centres in auto components and pump industries. I can load programs, set work and tool offsets, change inserts, and inspect parts with vernier, micrometer and bore gauge. Comfortable with shift work. Looking for a stable job in Peenya or nearby.',
    categories: [CAT.CNC_TURNING, CAT.LATHE],
    resume: {
      summary: 'CNC turning operator with 5 years of experience on Fanuc 0i and Siemens 828D turning centres, producing auto and pump components to drawing tolerances.',
      skills: ['CNC turning (Fanuc 0i-TF, Siemens 828D)', 'Offset setting and insert change', 'Vernier, micrometer, bore gauge', '5S and first-piece inspection', 'Reading engineering drawings'],
      experience: [
        { role: 'CNC Operator', company: 'A precision auto components unit, Peenya', period: '2022 – Present', points: ['Run 2 Ace Jobber turning centres per shift', 'Hold ±0.02 mm on bearing seats; rejection below 0.5%'] },
        { role: 'Junior CNC Operator', company: 'A pump components manufacturer, Bommasandra', period: '2020 – 2022', points: ['Loading/unloading, deburring and inspection', 'Trained on offset setting and tool changes'] }
      ],
      education: ['ITI – Turner, Govt ITI Hosur Road (2019)', 'SSLC, Karnataka State Board (2017)'],
      languages: 'Kannada, Hindi, basic English'
    }
  },
  {
    owner: 'mohammed-irfan', experienceYears: 7, daysAgo: 35,
    headline: 'VMC Programmer & Setter – 7 Years, Mastercam',
    about: 'VMC programmer and setter with 7 years in valve, pump and aerospace sub-contract machining. I write CAM programs in Mastercam, prove out new jobs, design simple fixtures and train operators. Looking for a senior setter or programmer role in south Bangalore.',
    categories: [CAT.VMC, CAT.CNC_MILLING, CAT.HMC],
    resume: {
      summary: 'VMC programmer and setter with 7 years of experience in 3-axis and 4th-axis machining, new job development and operator training.',
      skills: ['Mastercam 2D/3D, Fusion 360 CAM', 'Manual G-code (Fanuc, Siemens)', 'Fixture set-up and 4th-axis work', 'Cycle time reduction', 'GD&T basics, CMM report reading'],
      experience: [
        { role: 'VMC Programmer & Setter', company: 'A valve manufacturer, Bommasandra', period: '2021 – Present', points: ['Programmed 120+ new parts on 6 VMCs', 'Cut cycle time on the main valve body by 18%'] },
        { role: 'VMC Setter', company: 'An aerospace sub-contractor, Peenya', period: '2018 – 2021', points: ['Set-up and proof-out of aluminium aerospace brackets', 'First-article inspection with the QA team'] }
      ],
      education: ['Diploma in Tool & Die Making, NTTF Bangalore (2018)'],
      languages: 'Urdu, Kannada, Hindi, English'
    }
  },
  {
    owner: 'lakshminarayana-b', experienceYears: 11, daysAgo: 43,
    headline: 'Maintenance Electrician – 11 Years, Press & Moulding Plants',
    about: 'Diploma electrical engineer with 11 years of breakdown and preventive maintenance in press shops and injection moulding plants. Experienced with motor controls, VFDs, PLC fault finding (Siemens/Delta) and HT/LT panel maintenance. Holder of a supervisor licence.',
    categories: [CAT.POWER_PRESS, CAT.INJECTION_BLOW_MOLDING, CAT.INDUSTRIAL_COMPRESSOR],
    resume: {
      summary: 'Maintenance electrician with 11 years in automotive press shops and plastics plants, focused on reducing breakdown time and running preventive maintenance schedules.',
      skills: ['Motor control and star-delta circuits', 'VFD set-up and fault finding', 'PLC troubleshooting (Siemens S7-200, Delta)', 'HT/LT panel maintenance', 'Electrical supervisor licence'],
      experience: [
        { role: 'Senior Maintenance Electrician', company: 'An automotive pressings unit, Jigani', period: '2017 – Present', points: ['Maintain 35 power presses and 2 robotic welding cells', 'Brought monthly breakdown hours down from 60 to 22'] },
        { role: 'Maintenance Electrician', company: 'An injection moulding plant, Nelamangala', period: '2014 – 2017', points: ['Heater band, thermocouple and drive repairs on 18 machines'] }
      ],
      education: ['Diploma in Electrical & Electronics Engineering, Govt Polytechnic (2013)'],
      languages: 'Kannada, Telugu, English'
    }
  },
  {
    owner: 'pradeep-gowda-k', experienceYears: 6, daysAgo: 28,
    headline: 'MIG / TIG Welder & Sheet Metal Fabricator – 6 Years',
    about: 'Welder and fabricator with 6 years of TIG welding on stainless steel and MIG on mild steel for enclosures, food machinery and structural frames. I can read fabrication drawings, set up fixtures and finish welds to food-grade standards.',
    categories: [CAT.WELDING_CUTTING, CAT.SHEARING, CAT.PRESS_BRAKE],
    resume: {
      summary: 'Welder and sheet metal fabricator with 6 years in SS food machinery and MS enclosures.',
      skills: ['TIG welding – SS 304/316 (1–3 mm)', 'MIG welding – MS', 'Fabrication drawing reading', 'Grinding and food-grade weld finishing', 'Basic press brake operation'],
      experience: [
        { role: 'Fabricator – Welder', company: 'A food processing machinery maker, Bidadi', period: '2021 – Present', points: ['TIG welding of SS hoppers, conveyors and frames', 'Train 2 junior welders'] },
        { role: 'MIG Welder', company: 'A panel and enclosure fabricator, Peenya', period: '2019 – 2021', points: ['Welding of MS electrical enclosures and frames'] }
      ],
      education: ['ITI – Welder, Govt ITI Ramanagara (2018)'],
      languages: 'Kannada, Hindi'
    }
  },
  {
    owner: 'santosh-patil', experienceYears: 4, daysAgo: 25,
    headline: 'Quality Inspector – CMM & Gauges, 4 Years',
    about: 'Quality inspector with 4 years in automotive and precision machining companies. I handle incoming, in-process and final inspection, CMM programming for simple parts, and prepare PPAP and inspection reports. Familiar with IATF 16949 audits.',
    categories: [CAT.METAL_WORKING_OTHERS, CAT.CNC_TURNING, CAT.VMC],
    resume: {
      summary: 'Quality inspector with 4 years in IATF 16949 automotive suppliers, experienced in CMM inspection and PPAP documentation.',
      skills: ['CMM (Zeiss Calypso basics)', 'Height gauge, profile projector, surface roughness tester', 'PPAP, control plan, 8D', 'GD&T interpretation', 'MS Excel reports'],
      experience: [
        { role: 'Quality Inspector', company: 'An automotive machined components supplier, Electronic City', period: '2022 – Present', points: ['Final and layout inspection for 40+ part numbers', 'Prepared PPAP files for 6 new parts'] },
        { role: 'Quality Trainee', company: 'A sheet metal pressings unit, Attibele', period: '2021 – 2022', points: ['In-process inspection and gauge calibration records'] }
      ],
      education: ['Diploma in Mechanical Engineering, KLE Polytechnic, Belagavi (2021)'],
      languages: 'Kannada, Marathi, Hindi, English'
    }
  },
  {
    owner: 'kavya-srinivas', experienceYears: 3, daysAgo: 21,
    headline: 'Mechanical Design Engineer – SolidWorks, Fixtures & Sheet Metal',
    about: 'B.E. mechanical engineer with 3 years designing machining fixtures, inspection gauges and sheet metal enclosures in SolidWorks. I take parts from concept to released 2D drawings with GD&T, and work closely with the shop floor during trials.',
    categories: [CAT.VMC, CAT.LASER_CUTTING, CAT.METAL_WORKING_OTHERS],
    resume: {
      summary: 'Mechanical design engineer with 3 years of fixture, gauge and sheet metal design for machining and fabrication companies.',
      skills: ['SolidWorks (part, assembly, sheet metal, drawings)', 'AutoCAD', 'GD&T and tolerance stack-up', 'Hydraulic and manual fixture design', 'BOM preparation'],
      experience: [
        { role: 'Design Engineer', company: 'A fixture and SPM manufacturer, Peenya', period: '2023 – Present', points: ['Designed 35+ machining fixtures for VMC and HMC', 'Released drawings with GD&T and BOMs'] },
        { role: 'Graduate Engineer Trainee', company: 'A sheet metal enclosure company, Bommasandra', period: '2022 – 2023', points: ['Sheet metal enclosure design and flat patterns for laser cutting'] }
      ],
      education: ['B.E. Mechanical Engineering, Visvesvaraya Technological University (2022)'],
      languages: 'Kannada, English, Hindi'
    }
  },
  {
    owner: 'arun-prasad-m', experienceYears: 8, daysAgo: 32,
    headline: 'Forklift Operator & HMV Driver – 8 Years',
    about: 'Forklift operator and heavy vehicle driver with 8 years in warehouses and a logistics company. I have run diesel, electric and reach-truck forklifts, and I hold a valid HMV licence with a clean record. Prefer jobs around Hoskote, KR Puram or Whitefield.',
    categories: [CAT.MATERIAL_HANDLING_MACHINERY, CAT.MATERIAL_HANDLING],
    resume: {
      summary: 'Forklift operator and HMV driver with 8 years in warehousing and logistics, with no accidents on record.',
      skills: ['Diesel, electric and reach-truck forklifts', 'HMV licence (valid till 2031)', 'Racking and FIFO stock handling', 'Loading and unloading of containers', 'Basic WMS scanning'],
      experience: [
        { role: 'Forklift Operator', company: 'A third-party logistics warehouse, Hoskote', period: '2020 – Present', points: ['Operate reach trucks up to 10 m racking height', 'Handle 25+ container unloads per week'] },
        { role: 'Driver', company: 'A transport company, KR Puram', period: '2017 – 2020', points: ['Drove 10-wheeler trucks on Bangalore–Chennai and Bangalore–Hyderabad routes'] }
      ],
      education: ['SSLC, Karnataka State Board (2014)', 'Forklift operator certification (2017)'],
      languages: 'Tamil, Kannada, Hindi'
    }
  },
  {
    owner: 'manoj-shetty', experienceYears: 9, daysAgo: 38,
    headline: 'CNC Setter & Shift In-Charge – 9 Years, Turning & VMC',
    about: 'CNC setter and shift in-charge with 9 years across turning and VMC shops. I handle job set-ups, shift planning for 12 machines and 15 operators, and first-piece approval, and I train new operators. Looking for a supervisor role.',
    categories: [CAT.CNC_TURNING, CAT.VMC, CAT.CNC_MILLING],
    resume: {
      summary: 'CNC setter and shift in-charge with 9 years of experience running turning and VMC sections, managing operators and meeting daily output targets.',
      skills: ['Set-up of turning centres and VMCs', 'Shift planning and manpower allocation', 'Tool life and insert cost control', 'Operator training', 'Daily production reporting'],
      experience: [
        { role: 'Shift In-Charge – CNC', company: 'A hydraulic components manufacturer, Peenya', period: '2020 – Present', points: ['Run a shift of 12 machines and 15 operators', 'Raised OEE from 61% to 74% in 18 months'] },
        { role: 'CNC Setter', company: 'An auto components unit, Peenya', period: '2015 – 2020', points: ['Set-up and proof-out of new jobs on 8 turning centres'] }
      ],
      education: ['ITI – Machinist, Govt ITI Peenya (2014)'],
      languages: 'Tulu, Kannada, Hindi, English'
    }
  },
  {
    owner: 'divya-ramesh', experienceYears: 2, daysAgo: 17,
    headline: 'Production Planning & Stores Executive – 2 Years, SAP B1',
    about: 'B.Com graduate with 2 years in production planning and stores at an auto components plant. I prepare daily production plans, track raw material, raise purchase requisitions and manage GRN and stock entries in SAP Business One and Tally.',
    categories: [CAT.METAL_WORKING_OTHERS],
    resume: {
      summary: 'Production planning and stores executive with 2 years of experience in an auto components plant, comfortable with ERP-based stock and planning work.',
      skills: ['SAP Business One (stock, GRN, production orders)', 'Tally Prime', 'MS Excel – pivot tables, VLOOKUP', 'Daily production planning', 'Inventory audits'],
      experience: [
        { role: 'PPC & Stores Executive', company: 'An auto components plant, Yeshwanthpur', period: '2024 – Present', points: ['Daily plan for 3 lines based on customer schedules', 'Cut stock mismatch at audit from 4% to under 1%'] }
      ],
      education: ['B.Com, Bangalore University (2023)'],
      languages: 'Kannada, English, Hindi'
    }
  },
  {
    owner: 'basavaraj-hadapad', experienceYears: 1, daysAgo: 11,
    headline: 'ITI Fitter – Apprenticeship Completed, Looking for First Job',
    about: 'ITI Fitter who has finished a one-year apprenticeship at a gear manufacturing unit, working on fitting, assembly, drilling and basic lathe work. Hard-working and ready for shift work. Looking for a fitter or assembly job anywhere in Bangalore.',
    categories: [CAT.HOBBING, CAT.LATHE, CAT.RADIAL_DRILLING],
    resume: {
      summary: 'ITI Fitter with one year of apprenticeship in gear manufacturing, trained in fitting, assembly and basic machining.',
      skills: ['Bench fitting and assembly', 'Radial drilling and tapping', 'Basic conventional lathe operation', 'Measuring with vernier and micrometer', 'Safety and 5S'],
      experience: [
        { role: 'Apprentice – Fitter', company: 'A gear manufacturing unit, Rajajinagar', period: '2025 – 2026', points: ['Assembly of gearboxes and fitting of keys and bearings', 'Drilling and tapping of gear blanks'] }
      ],
      education: ['ITI – Fitter, Govt ITI Vijayapura (2025)', 'SSLC, Karnataka State Board (2023)'],
      languages: 'Kannada, Hindi'
    }
  }
]
