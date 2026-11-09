// Temporary dev tool: verifies WCAG contrast for the redesign's domain color
// trios before they land in src/index.css. Run with `node scripts/check-contrast.mjs`.

function hexToRgb(hex) {
  const n = hex.replace('#', '')
  return [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16))
}

function relLuminance([r, g, b]) {
  const [R, G, B] = [r, g, b].map(c => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

function contrast(hexA, hexB) {
  const L1 = relLuminance(hexToRgb(hexA))
  const L2 = relLuminance(hexToRgb(hexB))
  const [light, dark] = L1 > L2 ? [L1, L2] : [L2, L1]
  return (light + 0.05) / (dark + 0.05)
}

const WHITE = '#FFFFFF'

const domains = {
  marketplace:     { base: '#1E3A8A', tint: '#E6ECFA', ink: '#172F70' },
  services:        { base: '#1F7A8C', tint: '#E3F1F5', ink: '#14505C' },
  packersmovers:   { base: '#1F7A8C', tint: '#E3F1F5', ink: '#14505C' },
  jobs:            { base: '#4F46B5', tint: '#ECEBF8', ink: '#36307E' },
  jobwork:         { base: '#3F6A94', tint: '#E4ECF5', ink: '#2A4866' },
  businessservices:{ base: '#8A5A22', tint: '#F4EBD9', ink: '#4A3312' },
  investors:       { base: '#2D764C', tint: '#E1F4E9', ink: '#1C4A2F' }
}

let failed = false

for (const [name, { base, tint, ink }] of Object.entries(domains)) {
  const inkWhite = contrast(ink, WHITE)
  const inkTint = contrast(ink, tint)
  const baseWhite = contrast(base, WHITE)

  const checks = [
    ['ink vs white (text, >=4.5)', inkWhite, 4.5],
    ['ink vs tint (text, >=4.5)', inkTint, 4.5],
    ['base vs white (decorative, >=3.0)', baseWhite, 3.0]
  ]

  console.log(`\n${name}`)
  for (const [label, value, min] of checks) {
    const ok = value >= min
    if (!ok) failed = true
    console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${label}: ${value.toFixed(2)}:1`)
  }
}

if (failed) {
  console.error('\nContrast check FAILED — adjust lightness and re-run.')
  process.exit(1)
} else {
  console.log('\nAll contrast checks passed.')
}
