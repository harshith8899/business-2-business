// Validates the demo data modules and generates, under out/:
//   demo_seed.sql     — one transaction that inserts every demo row (idempotent:
//                       fixed ids + ON CONFLICT DO NOTHING). Timestamps are
//                       relative to NOW() so the data looks fresh whenever it
//                       is pushed.
//   demo_cleanup.sql  — deletes every demo account by id; everything else
//                       cascades from auth.users → profiles.
//   manifest.json     — the photo/resume files for upload-assets.mjs.
//   REVIEW.md         — a readable list of everything that will be created.
//
//   node supabase/seed/demo/build.mjs
//
// Reads VITE_SUPABASE_URL from the repo's .env (the public project URL, not a
// secret) to build resume_url values for the `resumes` bucket.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { uid, userId, demoEmail } from './lib/ids.mjs'
import { USERS } from './data/users.mjs'
import { LISTINGS } from './data/marketplace.mjs'
import { SERVICE_PROVIDERS, SERVICE_REQUIREMENTS, JOBWORK_VENDORS, JOBWORK_REQUIREMENTS, MOVERS, MOVER_REQUIREMENTS } from './data/providers.mjs'
import { JOB_POSTS, JOB_SEEKERS } from './data/jobs.mjs'
import { BUSINESS_PROVIDERS, BUSINESS_REQUIREMENTS, INVESTORS, FUNDING_REQUIREMENTS } from './data/business.mjs'
import { ENQUIRIES } from './data/enquiries.mjs'
import { CAT } from './data/categories.mjs'
import {
  JOB_CATEGORIES, BUSINESS_SERVICE_TYPES, INVESTMENT_SECTORS, PROPERTY_TYPES,
  SCRAP_MATERIAL_TYPES, SCRAP_METAL_TYPES, SCRAP_SHAPES, PACKERS_MOVERS_URGENCIES, PACKERS_MOVERS_WEIGHT_UNITS
} from '../../../src/lib/constants.js'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = join(HERE, '..', '..', '..')
const OUT = join(HERE, 'out')
const PHOTOS = join(HERE, 'assets', 'photos')
const RESUMES = join(HERE, 'assets', 'resumes')

// ----------------------------------------------------------------------------- validation helpers
const errors = []
const check = (cond, msg) => { if (!cond) errors.push(msg) }
const usersByKey = Object.fromEntries(USERS.map(u => [u.key, u]))
const validCategoryIds = new Set(Object.values(CAT))

function unique(list, label) {
  const seen = new Set()
  for (const item of list) {
    check(!seen.has(item), `Duplicate ${label}: ${item}`)
    seen.add(item)
  }
}
function owner(row, where) {
  check(usersByKey[row.owner], `${where}: unknown owner "${row.owner}"`)
  return userId(row.owner)
}
function category(id, where, { required = true } = {}) {
  if (id == null) { check(!required, `${where}: category required`); return null }
  check(validCategoryIds.has(id), `${where}: unknown category ${id}`)
  return id
}
const words = s => String(s || '').trim()

// ----------------------------------------------------------------------------- SQL helpers
const q = v => {
  if (v === null || v === undefined) return 'NULL'
  if (typeof v === 'number') return String(v)
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'
  return `'${String(v).replace(/'/g, "''")}'`
}
const textArray = arr => `ARRAY[${arr.map(q).join(', ')}]::text[]`
const enumArray = (arr, type) => arr.length ? `ARRAY[${arr.map(q).join(', ')}]::${type}[]` : `'{}'::${type}[]`
// Target rows are created ~9h into their day, enquiries ~2h, so a same-day
// enquiry still lands after the thing it is about.
const ago = (days, hours = 9) => `NOW() - INTERVAL '${days * 24 + hours} hours'`

function insert(table, rows, { conflict = '(id)' } = {}) {
  if (!rows.length) return ''
  const cols = Object.keys(rows[0])
  const values = rows.map(r => `    (${cols.map(c => r[c]).join(', ')})`).join(',\n')
  return `INSERT INTO ${table} (${cols.join(', ')})\nVALUES\n${values}\nON CONFLICT ${conflict} DO NOTHING;\n`
}

// ----------------------------------------------------------------------------- environment
function supabaseUrl() {
  for (const f of ['.env.local', '.env']) {
    const p = join(REPO, f)
    if (!existsSync(p)) continue
    const m = readFileSync(p, 'utf8').match(/^VITE_SUPABASE_URL=(.+)$/m)
    if (m && /^https?:\/\//.test(m[1].trim())) return m[1].trim().replace(/\/$/, '')
  }
  throw new Error('VITE_SUPABASE_URL not found in .env.local / .env — needed for resume_url')
}
const SUPABASE_URL = supabaseUrl()

// ----------------------------------------------------------------------------- uniqueness
unique(USERS.map(u => u.key), 'user key')
unique(LISTINGS.map(l => l.key), 'listing key')
unique([...SERVICE_REQUIREMENTS, ...JOBWORK_REQUIREMENTS, ...MOVER_REQUIREMENTS, ...JOB_POSTS,
  ...BUSINESS_REQUIREMENTS, ...FUNDING_REQUIREMENTS].map(r => r.key), 'requirement/post key')
for (const [list, label] of [[SERVICE_PROVIDERS, 'service provider'], [JOBWORK_VENDORS, 'job work vendor'],
  [MOVERS, 'mover'], [JOB_SEEKERS, 'job seeker'], [BUSINESS_PROVIDERS, 'business provider'], [INVESTORS, 'investor']]) {
  unique(list.map(r => r.owner), `${label} owner (1:1 capability)`)
}

const manifest = []
const sql = []
const review = []
const section = (title) => { sql.push(`\n-- ${'='.repeat(77)}\n-- ${title}\n-- ${'='.repeat(77)}\n`); review.push(`\n## ${title}\n`) }

// ----------------------------------------------------------------------------- users + profiles
section('Demo accounts (auth.users) + profiles')
sql.push(insert('auth.users', USERS.map(u => ({
  instance_id: q('00000000-0000-0000-0000-000000000000'),
  id: q(userId(u.key)), aud: q('authenticated'), role: q('authenticated'),
  email: q(demoEmail(u.key)), encrypted_password: 'NULL', email_confirmed_at: ago(u.joinedDaysAgo, 10),
  confirmation_token: q(''), recovery_token: q(''), email_change_token_new: q(''), email_change: q(''),
  raw_app_meta_data: `'{"provider":"email","providers":["email"]}'::jsonb`,
  raw_user_meta_data: `${q(JSON.stringify({ full_name: u.name }))}::jsonb`,
  created_at: ago(u.joinedDaysAgo, 10), updated_at: ago(u.joinedDaysAgo, 10)
}))))
sql.push('-- on_auth_user_created created bare profile stubs; fill them in.\n')
for (const u of USERS) {
  check(u.city && u.state, `user ${u.key}: city/state required`)
  sql.push(`UPDATE profiles SET company_name = ${q(u.name)}, city = ${q(u.city)}, state = ${q(u.state)}, about = ${q(u.about)}, ` +
    `website = ${q(u.website)}, interests = ${enumArray(u.interests, 'interest_domain')}, onboarded_at = ${ago(u.joinedDaysAgo, 9)}, ` +
    `created_at = ${ago(u.joinedDaysAgo, 10)}\n    WHERE id = ${q(userId(u.key))};\n`)
}
review.push(`${USERS.length} accounts, all \`demo+<key>@example.com\`, no password.\n`)
review.push('| Account | Email | Interests |\n|---|---|---|')
USERS.forEach(u => review.push(`| ${u.name} | ${demoEmail(u.key)} | ${u.interests.join(', ') || '—'} |`))

// ----------------------------------------------------------------------------- marketplace
section('Marketplace listings + photos')
const listingRows = []
const imageRows = []
const listingIds = {}
const photoFiles = existsSync(PHOTOS) ? readdirSync(PHOTOS).filter(f => f.endsWith('.jpg')) : []
const missingPhotos = []
for (const l of LISTINGS) {
  const where = `listing ${l.key}`
  const id = uid(`listing:${l.key}`)
  listingIds[l.key] = { id, owner: l.owner, daysAgo: l.daysAgo }
  const profileId = owner(l, where)
  check(['SELL', 'REQUIREMENT'].includes(l.intent), `${where}: intent must be SELL or REQUIREMENT`)
  check(words(l.title), `${where}: title required`)
  check(l.price == null || l.price >= 0, `${where}: price must be >= 0`)
  const isScrap = l.section === 'SCRAP'
  const isProperty = l.section === 'PROPERTY'
  if (l.section === 'MACHINERY') category(l.categoryId, where)
  if (l.section === 'TOOLS_ACCESSORIES') category(l.categoryId, where, { required: false })
  if (isScrap || isProperty) check(!l.categoryId, `${where}: scrap/property listings have no category`)
  if (isScrap) {
    check([...SCRAP_MATERIAL_TYPES.filter(m => m !== 'Metal'), ...SCRAP_METAL_TYPES].includes(l.material), `${where}: bad scrap material ${l.material}`)
    check(SCRAP_SHAPES.includes(l.shape), `${where}: bad scrap shape ${l.shape}`)
    check(['GM', 'KG'].includes(l.weightUnit), `${where}: bad scrap weight unit`)
  }
  if (isProperty) {
    check(['RENT', 'SALE'].includes(l.dealType), `${where}: deal type required`)
    check(PROPERTY_TYPES.includes(l.propertyType), `${where}: bad property type ${l.propertyType}`)
    check(l.areaSqft > 0, `${where}: area must be > 0`)
  }
  check(!l.advertisedDaysAgo || l.intent === 'SELL', `${where}: only SELL listings are boosted`)

  listingRows.push({
    id: q(id), profile_id: q(profileId), machine_category_id: q(isScrap || isProperty ? null : l.categoryId ?? null),
    intent: q(l.intent), section: q(l.section), title: q(l.title), description: q(l.description),
    condition: q(isScrap || isProperty ? null : l.condition ?? null), price: q(l.price ?? null),
    quantity: q(isProperty ? 1 : l.quantity ?? 1), city: q('Bangalore'), state: q('Karnataka'), status: q('ACTIVE'),
    material_type: q(isScrap ? l.material : null), shape: q(isScrap ? l.shape : null),
    weight: q(isScrap ? l.weight : null), weight_unit: q(isScrap ? l.weightUnit : null),
    deal_type: q(isProperty ? l.dealType : null), property_type: q(isProperty ? l.propertyType : null),
    area_sqft: q(isProperty ? l.areaSqft : null),
    is_advertised: q(Boolean(l.advertisedDaysAgo)), advertised_at: l.advertisedDaysAgo ? ago(l.advertisedDaysAgo, 6) : 'NULL',
    created_at: ago(l.daysAgo), updated_at: ago(l.daysAgo)
  })

  const photos = photoFiles.filter(f => f.startsWith(`${l.key}-`)).sort()
  if (l.photoQuery && photos.length === 0) missingPhotos.push(l.key)
  photos.forEach((file, i) => {
    const storagePath = `${profileId}/${id}/${i + 1}.jpg`
    imageRows.push({
      id: q(uid(`image:${l.key}:${i + 1}`)), listing_id: q(id), storage_path: q(storagePath),
      display_order: q(i), is_primary: q(i === 0), created_at: ago(l.daysAgo)
    })
    manifest.push({ bucket: 'listing-images', file: relative(HERE, join(PHOTOS, file)).replace(/\\/g, '/'), path: storagePath, contentType: 'image/jpeg' })
  })
}
sql.push(insert('marketplace_listings', listingRows))
sql.push(insert('listing_images', imageRows))
for (const sec of ['MACHINERY', 'TOOLS_ACCESSORIES', 'SCRAP', 'PROPERTY']) {
  const rows = LISTINGS.filter(l => l.section === sec)
  review.push(`\n### ${sec} — ${rows.filter(l => l.intent === 'SELL').length} offers, ${rows.filter(l => l.intent === 'REQUIREMENT').length} requirements\n`)
  review.push('| Type | Title | Posted by | Price | Photos |\n|---|---|---|---|---|')
  rows.forEach(l => review.push(`| ${l.intent === 'SELL' ? 'Offer' : 'Wanted'}${l.advertisedDaysAgo ? ' ★' : ''} | ${l.title} | ${usersByKey[l.owner]?.name} | ${l.price == null ? '—' : '₹' + l.price.toLocaleString('en-IN')}${l.dealType === 'RENT' ? '/mo' : ''} | ${imageRows.filter(r => r.listing_id === q(listingIds[l.key].id)).length} |`))
}
review.push('\n★ = boosted (shows in Sponsored)')

// ----------------------------------------------------------------------------- capability helpers
function capabilities(title, table, joinTable, list, extra = () => ({})) {
  section(title)
  sql.push(insert(table, list.map(p => {
    check(words(p.title), `${title} ${p.owner}: title required`)
    return {
      profile_id: q(owner(p, title)), title: q(p.title), description: q(p.description), ...extra(p),
      city: q('Bangalore'), state: q('Karnataka'), is_active: 'TRUE', created_at: ago(p.daysAgo), updated_at: ago(p.daysAgo)
    }
  }), { conflict: '(profile_id)' }))
  if (joinTable) {
    sql.push(insert(joinTable, list.flatMap(p => p.categories.map(c => ({
      profile_id: q(userId(p.owner)), machine_category_id: q(category(c, `${title} ${p.owner}`))
    }))), { conflict: '(profile_id, machine_category_id)' }))
  }
  review.push(`| Provider | Profile title | Tags |\n|---|---|---|`)
  list.forEach(p => review.push(`| ${usersByKey[p.owner]?.name} | ${p.title} | ${(p.categories || p.serviceTypes || p.sectors || []).length} |`))
}

const requirementIds = {}
function requirements(title, table, list, kind, extra) {
  sql.push(insert(table, list.map(r => {
    const where = `${title} ${r.key}`
    check(words(r.title), `${where}: title required`)
    const id = uid(`${kind}:${r.key}`)
    requirementIds[`${kind}:${r.key}`] = { id, owner: r.owner, daysAgo: r.daysAgo }
    return {
      id: q(id), profile_id: q(owner(r, where)), ...extra(r, where), title: q(r.title), description: q(r.description),
      status: q('ACTIVE'), created_at: ago(r.daysAgo), updated_at: ago(r.daysAgo)
    }
  })))
  review.push(`\n**${list.length} ${title.toLowerCase()}**\n`)
  list.forEach(r => review.push(`- ${r.title} — _${usersByKey[r.owner]?.name}_`))
}
const blr = () => ({ city: q('Bangalore'), state: q('Karnataka') })

// ----------------------------------------------------------------------------- services / job work / movers
capabilities('Repair & services — providers', 'service_capabilities', 'service_capability_categories', SERVICE_PROVIDERS)
requirements('Service requirements', 'service_requirements', SERVICE_REQUIREMENTS, 'serviceRequirement',
  (r, w) => ({ machine_category_id: q(category(r.categoryId, w)), ...blr() }))

capabilities('Job work — vendors', 'jobwork_capabilities', 'jobwork_capability_categories', JOBWORK_VENDORS)
requirements('Job work requirements', 'jobwork_requirements', JOBWORK_REQUIREMENTS, 'jobworkRequirement',
  (r, w) => ({ machine_category_id: q(category(r.categoryId, w)), ...blr() }))

capabilities('Packers & movers — vendors', 'packers_movers_capabilities', 'packers_movers_capability_categories', MOVERS)
requirements('Packers & movers requirements', 'packers_movers_requirements', MOVER_REQUIREMENTS, 'moverRequirement', (r, w) => {
  const machine = r.requestType === 'MACHINE_LIFTING'
  check(['MACHINE_LIFTING', 'SHOP_LIFTING'].includes(r.requestType), `${w}: bad request type`)
  check(machine ? r.categoryId : !r.categoryId, `${w}: category is required for machine lifting and must be empty for shop shifting`)
  check(machine || (r.weight == null && r.weightUnit == null), `${w}: weight is machine-lifting only`)
  check((r.weight == null) === (r.weightUnit == null), `${w}: weight and unit go together`)
  check(r.weightUnit == null || PACKERS_MOVERS_WEIGHT_UNITS.includes(r.weightUnit), `${w}: bad weight unit`)
  check(PACKERS_MOVERS_URGENCIES.includes(r.urgency), `${w}: bad urgency`)
  check(r.quantity > 0, `${w}: quantity must be > 0`)
  return {
    request_type: q(r.requestType), machine_category_id: q(machine ? category(r.categoryId, w) : null),
    pickup_city: q(r.pickupCity), pickup_state: q(r.pickupState), drop_city: q(r.dropCity), drop_state: q(r.dropState),
    quantity: q(r.quantity), approximate_weight: q(r.weight ?? null), weight_unit: q(r.weightUnit ?? null), urgency: q(r.urgency)
  }
})

// ----------------------------------------------------------------------------- jobs
section('Jobs — posts')
requirements('Job posts', 'job_posts', JOB_POSTS, 'jobPost', (r, w) => {
  check(JOB_CATEGORIES.includes(r.jobCategory), `${w}: bad job category ${r.jobCategory}`)
  return { machine_category_id: q(category(r.categoryId, w, { required: false })), job_category: q(r.jobCategory), ...blr() }
})

section('Jobs — seekers + resumes')
sql.push(insert('job_seeker_profiles', JOB_SEEKERS.map(s => {
  const where = `seeker ${s.owner}`
  const profileId = owner(s, where)
  const pdf = join(RESUMES, `${s.owner}.pdf`)
  check(existsSync(pdf), `${where}: missing resume ${relative(HERE, pdf)} — run make-resumes.mjs`)
  check(s.experienceYears >= 0, `${where}: experience must be >= 0`)
  const storagePath = `${profileId}/resume.pdf`
  manifest.push({ bucket: 'resumes', file: relative(HERE, pdf).replace(/\\/g, '/'), path: storagePath, contentType: 'application/pdf' })
  return {
    profile_id: q(profileId), headline: q(s.headline), about: q(s.about), experience_years: q(s.experienceYears),
    resume_url: q(`${SUPABASE_URL}/storage/v1/object/public/resumes/${storagePath}`),
    city: q('Bangalore'), state: q('Karnataka'), is_active: 'TRUE', created_at: ago(s.daysAgo), updated_at: ago(s.daysAgo)
  }
}), { conflict: '(profile_id)' }))
sql.push(insert('job_seeker_categories', JOB_SEEKERS.flatMap(s => s.categories.map(c => ({
  profile_id: q(userId(s.owner)), machine_category_id: q(category(c, `seeker ${s.owner}`))
}))), { conflict: '(profile_id, machine_category_id)' }))
review.push('| Seeker | Headline | Exp | Resume |\n|---|---|---|---|')
JOB_SEEKERS.forEach(s => review.push(`| ${usersByKey[s.owner]?.name} | ${s.headline} | ${s.experienceYears} yrs | assets/resumes/${s.owner}.pdf |`))

// ----------------------------------------------------------------------------- business services / investors
capabilities('Business services — providers', 'business_service_capabilities', null, BUSINESS_PROVIDERS, p => {
  check(p.serviceTypes.length && p.serviceTypes.every(t => BUSINESS_SERVICE_TYPES.includes(t)), `business provider ${p.owner}: bad service types`)
  return { service_types: textArray(p.serviceTypes) }
})
requirements('Business service requirements', 'business_service_requirements', BUSINESS_REQUIREMENTS, 'businessRequirement', (r, w) => {
  check(BUSINESS_SERVICE_TYPES.includes(r.serviceType), `${w}: bad service type`)
  return { service_type: q(r.serviceType), ...blr() }
})

capabilities('Investors', 'investor_capabilities', null, INVESTORS, p => {
  check(p.sectors.length && p.sectors.every(s => INVESTMENT_SECTORS.includes(s)), `investor ${p.owner}: bad sectors`)
  return { sectors: textArray(p.sectors) }
})
requirements('Funding requirements', 'funding_requirements', FUNDING_REQUIREMENTS, 'fundingRequirement', () => blr())

// ----------------------------------------------------------------------------- enquiries
section('Enquiries')
const PROFILE_TARGETS = {
  serviceProvider: ['service_capability_profile_id', SERVICE_PROVIDERS],
  jobworkVendor: ['jobwork_capability_profile_id', JOBWORK_VENDORS],
  jobSeeker: ['job_seeker_profile_id', JOB_SEEKERS],
  mover: ['packers_movers_capability_profile_id', MOVERS],
  businessProvider: ['business_service_capability_profile_id', BUSINESS_PROVIDERS],
  investor: ['investor_capability_profile_id', INVESTORS]
}
const ROW_TARGETS = {
  listing: 'marketplace_listing_id',
  serviceRequirement: 'service_requirement_id',
  jobworkRequirement: 'jobwork_requirement_id',
  jobPost: 'job_post_id',
  moverRequirement: 'packers_movers_requirement_id',
  businessRequirement: 'business_service_requirement_id',
  fundingRequirement: 'funding_requirement_id'
}
const ALL_REF_COLUMNS = [...Object.values(ROW_TARGETS), ...Object.values(PROFILE_TARGETS).map(([c]) => c)]
const enquiryRows = ENQUIRIES.map((e, i) => {
  const where = `enquiry #${i + 1} (${e.from} → ${e.target.type}:${e.target.key})`
  check(usersByKey[e.from], `${where}: unknown sender`)
  let column, targetId, toKey, targetDays
  if (ROW_TARGETS[e.target.type]) {
    column = ROW_TARGETS[e.target.type]
    const t = e.target.type === 'listing' ? listingIds[e.target.key] : requirementIds[`${e.target.type}:${e.target.key}`]
    check(t, `${where}: target not found`)
    targetId = t?.id; toKey = t?.owner; targetDays = t?.daysAgo
  } else if (PROFILE_TARGETS[e.target.type]) {
    const [col, list] = PROFILE_TARGETS[e.target.type]
    column = col
    const p = list.find(x => x.owner === e.target.key)
    check(p, `${where}: target profile not found`)
    targetId = userId(e.target.key); toKey = e.target.key; targetDays = p?.daysAgo
  } else {
    check(false, `${where}: unknown target type`)
  }
  check(toKey !== e.from, `${where}: cannot enquire on your own post`)
  check(targetDays == null || e.daysAgo <= targetDays, `${where}: enquiry is dated before its target`)
  const row = { id: q(uid(`enquiry:${i}:${e.from}:${e.target.type}:${e.target.key}`)), from_profile_id: q(userId(e.from)), to_profile_id: q(userId(toKey)) }
  ALL_REF_COLUMNS.forEach(c => { row[c] = c === column ? q(targetId) : 'NULL' })
  Object.assign(row, { message: q(e.message), is_read: q(e.isRead), created_at: ago(e.daysAgo, 2) })
  return row
})
sql.push(insert('enquiries', enquiryRows))
review.push('| From | To | About | Read |\n|---|---|---|---|')
ENQUIRIES.forEach((e, i) => {
  const toId = enquiryRows[i].to_profile_id
  const to = USERS.find(u => q(userId(u.key)) === toId)
  review.push(`| ${usersByKey[e.from]?.name} | ${to?.name} | ${e.target.type}: ${e.target.key} | ${e.isRead ? 'yes' : 'no'} |`)
})

// ----------------------------------------------------------------------------- report / write
if (missingPhotos.length) console.warn(`WARN: no photos yet for ${missingPhotos.length} listing(s): ${missingPhotos.join(', ')}`)
if (errors.length) {
  console.error(`\n${errors.length} validation error(s):\n - ${errors.join('\n - ')}`)
  process.exit(1)
}

const counts = {
  'auth.users / profiles': USERS.length,
  marketplace_listings: listingRows.length,
  listing_images: imageRows.length,
  service_capabilities: SERVICE_PROVIDERS.length,
  service_requirements: SERVICE_REQUIREMENTS.length,
  jobwork_capabilities: JOBWORK_VENDORS.length,
  jobwork_requirements: JOBWORK_REQUIREMENTS.length,
  packers_movers_capabilities: MOVERS.length,
  packers_movers_requirements: MOVER_REQUIREMENTS.length,
  job_posts: JOB_POSTS.length,
  job_seeker_profiles: JOB_SEEKERS.length,
  business_service_capabilities: BUSINESS_PROVIDERS.length,
  business_service_requirements: BUSINESS_REQUIREMENTS.length,
  investor_capabilities: INVESTORS.length,
  funding_requirements: FUNDING_REQUIREMENTS.length,
  enquiries: enquiryRows.length,
  'storage files': manifest.length
}

mkdirSync(OUT, { recursive: true })
const header = `-- =============================================================================
-- GENERATED by supabase/seed/demo/build.mjs — do not edit by hand; edit data/*.mjs
-- and re-run the build.
--
-- Demo / seed data for every domain. NOT a migration: it lives outside
-- supabase/migrations/ so \`supabase db push\` never applies it by accident.
-- Run it manually (SQL editor or psql) after migration 038_resumes_storage.sql,
-- then run upload-assets.mjs for the photos and resumes. See README.md.
--
-- Idempotent: fixed ids + ON CONFLICT DO NOTHING, so a re-run inserts nothing new.
-- Undo with demo_cleanup.sql.
--
-- Row counts:
${Object.entries(counts).map(([k, v]) => `--   ${k.padEnd(32)} ${v}`).join('\n')}
-- =============================================================================

BEGIN;
`
writeFileSync(join(OUT, 'demo_seed.sql'), `${header}${sql.join('\n')}\nCOMMIT;\n`)

writeFileSync(join(OUT, 'demo_cleanup.sql'), `-- GENERATED by supabase/seed/demo/build.mjs
-- Removes every demo account and, through ON DELETE CASCADE from auth.users →
-- profiles → every domain table, all demo rows (listings, images rows,
-- capabilities, requirements, posts, enquiries). Matches by exact id AND the
-- demo email pattern, so no real account can be touched.
-- Storage files are NOT removed by SQL — run: node upload-assets.mjs --remove

BEGIN;

DELETE FROM auth.users
WHERE email LIKE 'demo+%@example.com'
  AND id IN (
${USERS.map((u, i) => `    ${q(userId(u.key))}${i < USERS.length - 1 ? ',' : ' '} -- ${demoEmail(u.key)}`).join('\n')}
  );

COMMIT;
`)

writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2))
writeFileSync(join(OUT, 'REVIEW.md'), `# Demo seed — review sheet

Generated by \`build.mjs\`. Everything below is created by \`demo_seed.sql\` + \`upload-assets.mjs\`.

| Table | Rows |
|---|---|
${Object.entries(counts).map(([k, v]) => `| ${k} | ${v} |`).join('\n')}
${review.join('\n')}
`)

console.log('Validation passed.')
console.table(counts)
console.log(`Wrote ${relative(REPO, OUT)}/{demo_seed.sql, demo_cleanup.sql, manifest.json, REVIEW.md}`)
