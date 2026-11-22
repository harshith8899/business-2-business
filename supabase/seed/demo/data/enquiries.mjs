// enquiries — exactly one target per row (chk_exactly_one_reference). `to` is
// derived from the target's owner in build.mjs, so it can never disagree.
//
// target.type → column:
//   listing            marketplace_listing_id
//   serviceRequirement service_requirement_id
//   jobworkRequirement jobwork_requirement_id
//   jobPost            job_post_id
//   serviceProvider    service_capability_profile_id
//   jobworkVendor      jobwork_capability_profile_id
//   jobSeeker          job_seeker_profile_id
//   moverRequirement   packers_movers_requirement_id
//   mover              packers_movers_capability_profile_id
//   businessRequirement business_service_requirement_id
//   businessProvider   business_service_capability_profile_id
//   fundingRequirement funding_requirement_id
//   investor           investor_capability_profile_id
// For the profile-type targets, `key` is the provider/seeker's user key.

export const ENQUIRIES = [
  // ------------------------------------------------------------------ Jobs
  { from: 'ravi-kumar-h', target: { type: 'jobPost', key: 'job-cnc-turning-operator' }, daysAgo: 1, isRead: false,
    message: 'Sir, I am an ITI Turner with 5 years on Fanuc turning centres, currently in Peenya. I can join with 15 days notice and I am fine with rotational shifts. My resume is on my profile.' },
  { from: 'manoj-shetty', target: { type: 'jobPost', key: 'job-vmc-programmer' }, daysAgo: 4, isRead: true,
    message: 'I have 9 years in turning and VMC shops, currently shift in-charge. I do set-ups and basic Mastercam programming. Interested in this role if it can grow into a supervisor position.' },
  { from: 'mohammed-irfan', target: { type: 'jobPost', key: 'job-vmc-programmer' }, daysAgo: 3, isRead: false,
    message: 'Hello, I have 7 years as a VMC programmer and setter with Mastercam, working on valve bodies right now in Bommasandra. Would like to apply. Current CTC ₹34,000 per month.' },
  { from: 'lakshminarayana-b', target: { type: 'jobPost', key: 'job-maintenance-electrician' }, daysAgo: 2, isRead: false,
    message: 'I have 11 years of maintenance in press shops including 35 power presses at my current company in Jigani. I hold an electrical supervisor licence. Please let me know a time for an interview.' },
  { from: 'santosh-patil', target: { type: 'jobPost', key: 'job-quality-inspector' }, daysAgo: 8, isRead: true,
    message: 'I am a quality inspector with 4 years in IATF automotive suppliers, with CMM and PPAP experience. Based in Electronic City, I can travel to Attibele easily.' },
  { from: 'arun-prasad-m', target: { type: 'jobPost', key: 'job-forklift-driver' }, daysAgo: 3, isRead: false,
    message: 'I have 8 years as a forklift operator and an HMV licence. I live in Hoskote, so I can join immediately for day or night shift.' },
  { from: 'kavya-srinivas', target: { type: 'jobPost', key: 'job-fixture-design-engineer' }, daysAgo: 12, isRead: true,
    message: 'I design VMC and HMC fixtures in SolidWorks at a Peenya SPM company and have released 35+ fixtures. Happy to share a portfolio of my fixture designs.' },
  { from: 'basavaraj-hadapad', target: { type: 'jobPost', key: 'job-packing-helpers' }, daysAgo: 2, isRead: false,
    message: 'I am an ITI Fitter, just finished my apprenticeship. I am ready to work in the day shift and can start next week.' },
  { from: 'pradeep-gowda-k', target: { type: 'jobPost', key: 'job-tig-mig-welder' }, daysAgo: 10, isRead: true,
    message: 'I do TIG welding on SS 1–3 mm and MIG on MS, 6 years of experience, currently in Bidadi itself. Can come for a welding test any day.' },
  { from: 'shree-ganesh-precision', target: { type: 'jobSeeker', key: 'ravi-kumar-h' }, daysAgo: 1, isRead: false,
    message: 'Hi Ravi, we saw your profile. We have an opening for a CNC turning operator at our Bommasandra unit. Can you come for an interview this Saturday at 10 am?' },
  { from: 'kaveri-auto-components', target: { type: 'jobSeeker', key: 'manoj-shetty' }, daysAgo: 5, isRead: true,
    message: 'We are setting up a new machining line and are looking for a shift in-charge. Your experience with OEE improvement looks relevant. Can we have a call this week?' },

  // ------------------------------------------------------------------ Marketplace
  { from: 'shree-ganesh-precision', target: { type: 'listing', key: 'haas-sl20' }, daysAgo: 2, isRead: true,
    message: 'Interested in the Haas SL-20. Can we see it under power this Thursday? Also, does the price include the tool presetter, and do you have the original manuals?' },
  { from: 'precitech-cnc', target: { type: 'listing', key: 'bfw-vmc-850' }, daysAgo: 4, isRead: false,
    message: 'Is the 4th axis interface wired on this machine? We are looking for a VMC 850 for job work. What is the best price if we pick it up within this month?' },
  { from: 'peenya-machine-tools', target: { type: 'listing', key: 'req-cnc-turning-centres' }, daysAgo: 1, isRead: false,
    message: 'We have a reconditioned Haas SL-20 in stock right now, and can source a Fanuc-control turning centre within 2 weeks. Both can be shown under power at Peenya. Shall we fix a visit?' },
  { from: 'rajajinagar-tools', target: { type: 'listing', key: 'req-pneumatic-torque-wrench' }, daysAgo: 12, isRead: true,
    message: 'We can supply 4 pneumatic shut-off torque wrenches, 10–60 Nm, with calibration certificates, delivered in 10 days. Sending you the brand options and quotation by email.' },
  { from: 'sai-ram-scrap', target: { type: 'listing', key: 'crca-sheet-offcuts' }, daysAgo: 6, isRead: false,
    message: 'We can take the full 5 tonnes every month at ₹38/kg with weighment at your gate, and pay on the same day. Can we sign a 6-month contract?' },
  { from: 'northgate-realty', target: { type: 'listing', key: 'req-shed-attibele' }, daysAgo: 4, isRead: false,
    message: 'We have two options near Attibele: 16,500 sq ft with 250 kVA and 18,000 sq ft PEB with a 10 T crane. Both owners are direct. Can we schedule site visits on Friday?' },
  { from: 'kaveri-auto-components', target: { type: 'listing', key: 'shed-doddaballapur' }, daysAgo: 2, isRead: true,
    message: 'Is the power sanction upgradeable to 250 kVA? We need it for a press shop. Also, would the owner agree to a 9-year lease with a 5% escalation every 3 years?' },
  { from: 'navya-polymers', target: { type: 'listing', key: 'mitutoyo-digital-caliper' }, daysAgo: 3, isRead: true,
    message: 'Need 6 pieces for our QC room. Please share a GST quote with delivery to Nelamangala.' },

  // ------------------------------------------------------------------ Services
  { from: 'sri-durga-cnc-services', target: { type: 'serviceRequirement', key: 'svc-fanuc-spindle-alarm' }, daysAgo: 1, isRead: false,
    message: 'SP9031 at high speed is usually the spindle encoder or the amplifier feedback. Our engineer can be at Bommasandra by 4 pm today with a spare encoder for testing. Visit charge ₹2,500, adjusted against repair.' },
  { from: 'spindlecare-engineering', target: { type: 'serviceRequirement', key: 'svc-fanuc-spindle-alarm' }, daysAgo: 1, isRead: false,
    message: 'If the encoder and drive check out OK, please also check the spindle bearings — a worn bearing can cause this alarm under acceleration. We can do a vibration check on site.' },
  { from: 'voltech-automation', target: { type: 'serviceRequirement', key: 'svc-panel-wiring' }, daysAgo: 5, isRead: true,
    message: 'We can design and build the main LT panel with APFC, do the cabling and earthing, and support you during the BESCOM inspection. A site visit is needed to quote — is Monday OK?' },
  { from: 'aircare-compressor', target: { type: 'serviceRequirement', key: 'svc-pouch-machine-amc' }, daysAgo: 7, isRead: false,
    message: 'We mainly do compressors, but our sister team handles packaging machine AMCs. We can also cover the compressor feeding your packing line under the same contract.' },
  { from: 'kaveri-auto-components', target: { type: 'serviceProvider', key: 'accumeasure-calibration' }, daysAgo: 11, isRead: true,
    message: 'We have about 120 instruments due for calibration next month. Can you do it on site at Attibele over 2 days? Please share your per-instrument rates.' },

  // ------------------------------------------------------------------ Job work
  { from: 'vinayaka-sheet-metal', target: { type: 'jobworkRequirement', key: 'jw-laser-bending-brackets' }, daysAgo: 2, isRead: false,
    message: 'We already supply similar CRCA brackets to two auto suppliers. 5,000 pcs a month is comfortable for our 4 kW laser. Please share the drawings and we will quote within 2 days.' },
  { from: 'laxmi-heat-treaters', target: { type: 'jobworkRequirement', key: 'jw-induction-hardening' }, daysAgo: 5, isRead: true,
    message: 'EN8 shafts at HRC 50–55 with 1.5–2 mm case depth are routine for us. Rate ₹14 per shaft including hardness report; first lot of 200 in 3 days.' },
  { from: 'navya-polymers', target: { type: 'jobworkVendor', key: 'precitech-cnc' }, daysAgo: 9, isRead: true,
    message: 'Do you take mould insert machining in P20 and H13? We have 2 new moulds coming up and want to start with a trial insert.' },
  { from: 'ananya-coating', target: { type: 'jobworkRequirement', key: 'jw-powder-coating-frames' }, daysAgo: 12, isRead: false,
    message: 'We can coat all 12 frames in RAL 7035 within 4 days, including shot blasting and pickup/drop from Jigani. Approx ₹3,800 per frame, final price after seeing sizes.' },

  // ------------------------------------------------------------------ Packers & movers
  { from: 'hydrolift-movers', target: { type: 'moverRequirement', key: 'pm-vmc-peenya-to-buyer' }, daysAgo: 1, isRead: false,
    message: 'We can do it with a 25 T crane at Peenya, a low-bed trailer, and jacks and skates at Bommasandra. ₹38,000 all-inclusive with transit insurance. Available any day next week.' },
  { from: 'speedway-cranes', target: { type: 'moverRequirement', key: 'pm-imm-unload' }, daysAgo: 1, isRead: true,
    message: 'A 40 T mobile crane will be needed for the unloading. We can send it with a rigging crew of 4 on the day the trailer arrives — just give us 24 hours notice.' },
  { from: 'bhoomi-flexi-packaging', target: { type: 'mover', key: 'karnataka-industrial-shifting' }, daysAgo: 3, isRead: false,
    message: 'We want to move our full packaging unit from Jigani to Bommasandra over one weekend. Can you visit the site this week to quote?' },

  // ------------------------------------------------------------------ Business services
  { from: 'bridgeport-exim', target: { type: 'businessRequirement', key: 'bs-first-export-germany' }, daysAgo: 2, isRead: false,
    message: 'Congratulations on the first export order! We can get your IEC and RCMC in about a week and prepare the full document set. A fixed fee of ₹35,000 for this shipment, including RoDTEP filing.' },
  { from: 'rao-iyer-ca', target: { type: 'businessRequirement', key: 'bs-startup-statutory-audit' }, daysAgo: 4, isRead: true,
    message: 'We audit several early-stage private limited companies. For a first-year low-volume company, our fixed fee for the audit, AOC-4, MGT-7A and ITR is ₹45,000.' },
  { from: 'navya-polymers', target: { type: 'businessProvider', key: 'complyright-gst' }, daysAgo: 8, isRead: true,
    message: 'We need help with GSTR-9 and 9C for this year and maybe a monthly retainer after that. Can you visit our Nelamangala office?' },

  // ------------------------------------------------------------------ Investors
  { from: 'deccan-mfg-angels', target: { type: 'fundingRequirement', key: 'fund-ecoleaf-seed' }, daysAgo: 2, isRead: false,
    message: 'Your pilot numbers look promising. We would like to invite you to pitch at our next session on the 2nd Saturday of the month. Please send your deck and last 6 months of sales.' },
  { from: 'ecoleaf-biopack', target: { type: 'investor', key: 'prakash-mehta' }, daysAgo: 3, isRead: true,
    message: 'Sir, we make areca leaf and bagasse tableware and are raising ₹60 lakh. Given your packaging background, we would really value 30 minutes to walk you through our plan.' },
  { from: 'kanaka-family-office', target: { type: 'fundingRequirement', key: 'fund-bhoomi-rotogravure' }, daysAgo: 9, isRead: false,
    message: 'We could look at this as equipment lease-back funding for the press. Please share 3 years of audited financials and the quotation for the rotogravure line.' }
]
