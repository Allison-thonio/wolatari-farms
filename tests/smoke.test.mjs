import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

const OUTLETS_DIR = join(process.cwd(), '.v0-cms', 'outlets')
const PRODUCTS_DIR = join(process.cwd(), '.v0-cms', 'products')
const E164_RE = /^\+[1-9]\d{6,14}$/

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  assert.ok(match, 'Missing YAML frontmatter')
  const data = {}
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/)
    if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim()
  }
  return data
}

test('all outlet entries have valid E.164 voice and WhatsApp numbers', () => {
  const files = readdirSync(OUTLETS_DIR).filter((f) => f.endsWith('.md'))
  assert.equal(files.length, 3, 'Expected 3 outlet entries')

  const seenSlugs = new Set()
  for (const file of files) {
    const slug = file.replace(/\.md$/, '')
    seenSlugs.add(slug)
    const data = parseFrontmatter(readFileSync(join(OUTLETS_DIR, file), 'utf8'))
    assert.ok(data.name, `${file} missing name`)
    assert.ok(data.address, `${file} missing address`)
    assert.match(data.phoneE164, E164_RE, `${file} invalid phoneE164: ${data.phoneE164}`)
    assert.match(data.whatsappE164, E164_RE, `${file} invalid whatsappE164: ${data.whatsappE164}`)
  }

  assert.ok(seenSlugs.has('farm'))
  assert.ok(seenSlugs.has('azikoro-sales-outlet'))
  assert.ok(seenSlugs.has('otueke-sales-outlet'))
})

test('outlet detail page builds wa.me link from whatsappE164, not phoneE164', () => {
  const source = readFileSync(join(process.cwd(), 'app', 'outlets', '[slug]', 'page.tsx'), 'utf8')
  assert.match(source, /outlet\.data\.whatsappE164\.replace\(\/\\D\/g,\s*''\)/)
  assert.doesNotMatch(source, /phoneDigits\s*=\s*outlet\.data\.phoneE164/)
})

test('wa.me links encode arbitrary user text safely', () => {
  const formSource = readFileSync(
    join(process.cwd(), 'components', 'shared', 'order-inquiry-form.tsx'),
    'utf8',
  )
  assert.match(formSource, /encodeURIComponent\(message\)/)

  const payload = 'Test <script>alert(1)</script>\r\nBcc:evil@example.com & #hash'
  const encoded = encodeURIComponent(payload)
  assert.ok(!encoded.includes('<'))
  assert.ok(!encoded.includes('\n'))
  assert.ok(!encoded.includes('\r'))
  assert.ok(!encoded.includes('&'))
  assert.ok(!encoded.includes('#'))
})

test('all product entries have valid categories and unique sort order', () => {
  const files = readdirSync(PRODUCTS_DIR).filter((f) => f.endsWith('.md'))
  assert.ok(files.length > 0, 'Expected at least 1 product entry')

  const sorts = new Set()
  const allowedCategories = new Set(['poultry', 'fish', 'eggs'])
  for (const file of files) {
    const data = parseFrontmatter(readFileSync(join(PRODUCTS_DIR, file), 'utf8'))
    assert.ok(data.name, `${file} missing name`)
    assert.ok(allowedCategories.has(data.category), `${file} invalid category: ${data.category}`)
    const sortNum = Number(data.sort)
    assert.ok(Number.isInteger(sortNum) && sortNum >= 0, `${file} invalid sort: ${data.sort}`)
    assert.ok(!sorts.has(sortNum), `${file} duplicate sort value: ${sortNum}`)
    sorts.add(sortNum)
  }
})

test('next.config.mjs defines required security headers and clean build flags', () => {
  const configSource = readFileSync(join(process.cwd(), 'next.config.mjs'), 'utf8')
  for (const header of [
    'Content-Security-Policy',
    'X-Frame-Options',
    'X-Content-Type-Options',
    'Referrer-Policy',
    'Strict-Transport-Security',
    'Permissions-Policy',
    'frame-ancestors',
  ]) {
    assert.ok(configSource.includes(header), `next.config.mjs missing ${header}`)
  }
  assert.doesNotMatch(configSource, /ignoreBuildErrors\s*:\s*true/)
  assert.doesNotMatch(configSource, /ignoreDuringBuilds\s*:\s*true/)
  assert.doesNotMatch(configSource, /unoptimized\s*:\s*true/)
})

test('header and footer do not hardcode outlet phone numbers', () => {
  const header = readFileSync(join(process.cwd(), 'components', 'shared', 'site-header.tsx'), 'utf8')
  const footer = readFileSync(join(process.cwd(), 'components', 'shared', 'site-footer.tsx'), 'utf8')
  assert.doesNotMatch(header, /2349068766623|0906 876 6623/)
  assert.doesNotMatch(footer, /2349068766623|0906 876 6623/)
})

test('external links use explicit noopener noreferrer', () => {
  for (const relPath of [
    ['components', 'shared', 'outlet-card.tsx'],
    ['app', 'outlets', '[slug]', 'page.tsx'],
  ]) {
    const src = readFileSync(join(process.cwd(), ...relPath), 'utf8')
    assert.doesNotMatch(src, /rel="noreferrer"/)
    assert.match(src, /rel="noopener noreferrer"/)
  }
})
