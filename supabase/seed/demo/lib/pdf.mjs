// Minimal single/multi-page PDF writer using the built-in Helvetica fonts
// (WinAnsiEncoding). It covers only what the demo resumes need: text in
// regular/bold, filled rectangles, lines and colour. No dependencies, so the
// generated PDFs are reproducible with plain Node.

// Helvetica advance widths (1/1000 em) for ASCII 32..126.
const HELV = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015,
  667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667,
  611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278,
  556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500,
  500, 334, 260, 334, 584]

// Characters outside ASCII that WinAnsi can encode, mapped to their byte.
const WIN_ANSI = { '–': 0x96, '—': 0x97, '•': 0x95, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '°': 0xb0, '±': 0xb1, '½': 0xbd, '×': 0xd7, 'é': 0xe9 }
const FALLBACK = { '₹': 'Rs. ' }

function normalise(text) {
  return [...String(text)].map(ch => FALLBACK[ch] ?? ch).join('')
}

export function textWidth(text, size, bold = false) {
  let w = 0
  for (const ch of normalise(text)) {
    const code = ch.charCodeAt(0)
    w += code >= 32 && code <= 126 ? HELV[code - 32] : (WIN_ANSI[ch] ? 556 : 556)
  }
  return (w / 1000) * size * (bold ? 1.06 : 1)
}

export function wrap(text, size, maxWidth, bold = false) {
  const lines = []
  for (const para of String(text).split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word
      if (line && textWidth(next, size, bold) > maxWidth) {
        lines.push(line)
        line = word
      } else {
        line = next
      }
    }
    lines.push(line)
  }
  return lines
}

function encodeString(text) {
  const bytes = []
  for (const ch of normalise(text)) {
    const code = ch.charCodeAt(0)
    let b = code <= 126 ? code : WIN_ANSI[ch]
    if (b === undefined) b = 0x3f // '?'
    if (b === 0x28 || b === 0x29 || b === 0x5c) bytes.push(0x5c) // escape ( ) \
    bytes.push(b)
  }
  return Buffer.from(bytes)
}

const rgb = ([r, g, b]) => `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)}`

export class PdfDoc {
  constructor({ width = 595.28, height = 841.89 } = {}) {
    this.width = width
    this.height = height
    this.pages = []
    this.addPage()
  }

  addPage() {
    this.ops = []
    this.pages.push(this.ops)
  }

  // y is measured from the TOP of the page, which is easier for flowing layout.
  text(str, x, y, { size = 10, bold = false, color = [30, 30, 30] } = {}) {
    const enc = encodeString(str)
    this.ops.push(Buffer.concat([
      Buffer.from(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${rgb(color)} rg ${x.toFixed(2)} ${(this.height - y).toFixed(2)} Td (`),
      enc,
      Buffer.from(') Tj ET\n')
    ]))
  }

  rect(x, y, w, h, color) {
    this.ops.push(Buffer.from(`${rgb(color)} rg ${x.toFixed(2)} ${(this.height - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f\n`))
  }

  line(x1, y1, x2, y2, color, width = 0.8) {
    this.ops.push(Buffer.from(`${rgb(color)} RG ${width} w ${x1.toFixed(2)} ${(this.height - y1).toFixed(2)} m ${x2.toFixed(2)} ${(this.height - y2).toFixed(2)} l S\n`))
  }

  toBuffer({ title = '', author = '' } = {}) {
    const objects = []
    const add = (body) => { objects.push(body); return objects.length }

    const catalogId = add(null)
    const pagesId = add(null)
    const f1 = add(Buffer.from('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'))
    const f2 = add(Buffer.from('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'))
    const pageIds = []
    for (const ops of this.pages) {
      const content = Buffer.concat(ops)
      const contentId = add(Buffer.concat([Buffer.from(`<< /Length ${content.length} >>\nstream\n`), content, Buffer.from('\nendstream')]))
      pageIds.push(add(Buffer.from(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${this.width} ${this.height}] ` +
        `/Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${contentId} 0 R >>`)))
    }
    objects[catalogId - 1] = Buffer.from(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`)
    objects[pagesId - 1] = Buffer.from(`<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`)
    const infoId = add(Buffer.concat([
      Buffer.from('<< /Title ('), encodeString(title), Buffer.from(') /Author ('), encodeString(author),
      Buffer.from(') /Producer (b2b demo seed) >>')
    ]))

    const chunks = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')]
    const offsets = []
    let pos = chunks[0].length
    objects.forEach((body, i) => {
      const chunk = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), body, Buffer.from('\nendobj\n')])
      offsets.push(pos)
      pos += chunk.length
      chunks.push(chunk)
    })
    const xref = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`,
      ...offsets.map(o => `${String(o).padStart(10, '0')} 00000 n \n`)].join('')
    chunks.push(Buffer.from(`${xref}trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${pos}\n%%EOF\n`))
    return Buffer.concat(chunks)
  }
}
