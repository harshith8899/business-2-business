// Renders every JOB_SEEKERS[].resume into assets/resumes/<user key>.pdf.
//   node supabase/seed/demo/make-resumes.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PdfDoc, wrap, textWidth } from './lib/pdf.mjs'
import { demoEmail } from './lib/ids.mjs'
import { USERS } from './data/users.mjs'
import { JOB_SEEKERS } from './data/jobs.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = join(HERE, 'assets', 'resumes')

// Royal Navy palette (src/index.css) so the resumes feel part of the product.
const NAVY = [20, 39, 84]
const INK = [33, 37, 41]
const MUTED = [98, 106, 120]
const RULE = [210, 215, 225]

const M = 48 // page margin
const BOTTOM = 800

function renderResume(user, seeker) {
  const doc = new PdfDoc()
  const W = doc.width - M * 2
  let y = 0

  const ensure = (h) => {
    if (y + h > BOTTOM) { doc.addPage(); y = M }
  }

  // Header band
  doc.rect(0, 0, doc.width, 112, NAVY)
  doc.text(user.name, M, 52, { size: 24, bold: true, color: [255, 255, 255] })
  doc.text(seeker.headline, M, 76, { size: 11.5, color: [214, 222, 240] })
  doc.text(`${user.city}, ${user.state}   •   ${demoEmail(user.key)}   •   ${seeker.experienceYears} yr${seeker.experienceYears === 1 ? '' : 's'} experience`,
    M, 96, { size: 9.5, color: [214, 222, 240] })
  y = 144

  const section = (title) => {
    ensure(40)
    doc.text(title.toUpperCase(), M, y, { size: 10.5, bold: true, color: NAVY })
    doc.line(M, y + 6, M + W, y + 6, RULE)
    y += 22
  }
  const para = (text, { size = 10, bold = false, color = INK, indent = 0, gap = 4 } = {}) => {
    for (const line of wrap(text, size, W - indent, bold)) {
      ensure(size + 4)
      doc.text(line, M + indent, y, { size, bold, color })
      y += size + 4
    }
    y += gap
  }
  const bullet = (text, indent = 0) => {
    const lines = wrap(text, 10, W - indent - 14)
    lines.forEach((line, i) => {
      ensure(14)
      if (i === 0) doc.text('•', M + indent, y, { size: 10, color: NAVY })
      doc.text(line, M + indent + 14, y, { size: 10, color: INK })
      y += 14
    })
  }

  const r = seeker.resume
  section('Profile')
  para(r.summary, { gap: 10 })

  section('Key skills')
  r.skills.forEach(s => bullet(s))
  y += 10

  section('Work experience')
  r.experience.forEach((job) => {
    ensure(48)
    doc.text(job.role, M, y, { size: 11, bold: true, color: INK })
    const period = job.period
    doc.text(period, M + W - textWidth(period, 9.5), y, { size: 9.5, color: MUTED })
    y += 15
    para(job.company, { size: 9.5, color: MUTED, gap: 2 })
    job.points.forEach(p => bullet(p, 4))
    y += 10
  })

  section('Education')
  r.education.forEach(e => bullet(e))
  y += 10

  section('Languages')
  para(r.languages)

  return doc.toBuffer({ title: `${user.name} – Resume`, author: user.name })
}

mkdirSync(OUT, { recursive: true })
const usersByKey = Object.fromEntries(USERS.map(u => [u.key, u]))
for (const seeker of JOB_SEEKERS) {
  const user = usersByKey[seeker.owner]
  if (!user) throw new Error(`Unknown seeker owner ${seeker.owner}`)
  const file = join(OUT, `${seeker.owner}.pdf`)
  const buf = renderResume(user, seeker)
  writeFileSync(file, buf)
  console.log(`${seeker.owner}.pdf  ${(buf.length / 1024).toFixed(1)} KB`)
}
