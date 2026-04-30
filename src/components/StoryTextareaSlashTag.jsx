import { useEffect, useMemo, useRef, useState } from 'react'

// We store the tagged location id invisibly inside the text so:
// - the editor shows only the visible name
// - the viewer can still resolve to a location by id reliably
//
// Encoding format:
//   START + <zero-width bits for uuid> + END + <visible name>
//
// Where bits use:
//   \u200B (ZWSP) = 0
//   \u200C (ZWNJ) = 1
const TAG_START = '\u200B\u200B'
const TAG_END = '\u200C\u200C'
const TAG_NAME_END = '\u200D' // ZWJ as terminator (invisible)
const ZW0 = '\u200B'
const ZW1 = '\u200C'

function uuidToZeroWidth(uuid) {
  const hex = String(uuid ?? '')
    .toLowerCase()
    .replace(/[^0-9a-f]/g, '')
  if (hex.length !== 32) return ''
  let out = ''
  for (const ch of hex) {
    const n = parseInt(ch, 16)
    if (!Number.isFinite(n)) return ''
    for (let bit = 3; bit >= 0; bit--) {
      out += n & (1 << bit) ? ZW1 : ZW0
    }
  }
  return out
}

function zeroWidthToUuid(bits) {
  const s = String(bits ?? '')
  if (!s) return ''
  const only = s.replace(new RegExp(`[^${ZW0}${ZW1}]`, 'g'), '')
  if (only.length !== 128) return ''

  let hex = ''
  for (let i = 0; i < 128; i += 4) {
    let n = 0
    for (let j = 0; j < 4; j++) {
      n = (n << 1) | (only[i + j] === ZW1 ? 1 : 0)
    }
    hex += n.toString(16)
  }
  // format 8-4-4-4-12
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

// Legacy format we previously used (shows uuid in editor on some devices):
//   \u2063<id>\u2063<name>\u2063
const LEGACY_MARK = '\u2063'
function migrateLegacyTags(text) {
  const src = String(text ?? '')
  if (!src.includes(LEGACY_MARK)) return src
  const re = new RegExp(`${LEGACY_MARK}([^${LEGACY_MARK}]+)${LEGACY_MARK}([^${LEGACY_MARK}]+)${LEGACY_MARK}`, 'g')
  return src.replace(re, (_full, idRaw, nameRaw) => {
    const id = String(idRaw ?? '').trim()
    const name = String(nameRaw ?? '').trim()
    const bits = uuidToZeroWidth(id)
    if (!bits) return name
    return `${TAG_START}${bits}${TAG_END}${name}${TAG_NAME_END}`
  })
}

function normalizeForMatch(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    // Vietnamese đ/Đ is not a combining diacritic; normalize it manually.
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim()
}

function getAliasKeys(name) {
  const raw = String(name ?? '').trim()
  if (!raw) return []

  // Common patterns: "Name (something)", "Name - something", "Name – something"
  const primary = raw.split(/\(|-|–|—|,|:|\||\//)[0]?.trim() ?? raw

  const keys = [normalizeForMatch(raw), normalizeForMatch(primary)].filter(Boolean)
  return Array.from(new Set(keys))
}

function getSlashQuery(text, cursorIdx) {
  // Find the most recent "/" before the cursor.
  const before = text.slice(0, cursorIdx)
  const slashIdx = before.lastIndexOf('/')
  if (slashIdx === -1) return null

  // Must be at start or preceded by whitespace / punctuation (avoid URLs like https://).
  const prev = slashIdx > 0 ? before[slashIdx - 1] : ' '
  // Allow a few common "word boundary" characters so ")/Den" and "(/Den" work.
  // Still rejects letters/numbers to avoid triggering inside words/URLs.
  const okPrev = /[\s(\[\{'"“‘\.,;:!?\)\]\}]/.test(prev)
  if (prev && !okPrev) return null

  const afterSlash = before.slice(slashIdx + 1)
  // Allow multi-word queries (spaces) so "/Den Noi Binh Da" keeps suggesting.
  // Stop only if the query spans a newline.
  if (afterSlash.includes('\n')) return null

  return { slashIdx, query: afterSlash }
}

export default function StoryTextareaSlashTag({
  value,
  onChange,
  suggestions = [],
  onTagClick,
  placeholder,
  rows = 4,
  className = '',
}) {
  const textareaRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const lastMigratedValueRef = useRef(null)

  // Migration away from legacy visible-id tag encoding.
  // Run per-language/per-value as needed (switching EN/VI swaps the underlying text).
  useEffect(() => {
    const cur = String(value ?? '')
    if (!cur) return
    if (!cur.includes(LEGACY_MARK)) return
    if (lastMigratedValueRef.current === cur) return
    const next = migrateLegacyTags(cur)
    lastMigratedValueRef.current = next
    if (next !== cur) onChange?.(next)
  }, [onChange, value])

  const cursorIdx = textareaRef.current?.selectionStart ?? String(value ?? '').length
  const slash = getSlashQuery(String(value ?? ''), cursorIdx)
  const query = slash?.query ?? ''

  const filtered = useMemo(() => {
    const q = normalizeForMatch(query)
    const keyToLoc = new Map()
    const seenLocIds = new Set()
    for (const loc of suggestions) {
      const name = String(loc?.name ?? '').trim()
      if (!name) continue
      const keys = getAliasKeys(name)
      for (const key of keys) {
        if (!keyToLoc.has(key)) keyToLoc.set(key, loc)
      }
      if (loc?.id) seenLocIds.add(loc.id)
    }

    // Build a unique list of locations (by id if present, otherwise by normalized name).
    const uniqueLocs = []
    const used = new Set()
    for (const loc of keyToLoc.values()) {
      const k = loc?.id ? `id:${loc.id}` : `n:${normalizeForMatch(loc?.name ?? '')}`
      if (used.has(k)) continue
      used.add(k)
      uniqueLocs.push(loc)
    }

    if (!q) return uniqueLocs.slice(0, 8)
    return uniqueLocs
      .filter((l) => getAliasKeys(l?.name ?? '').some((k) => k.includes(q)))
      .slice(0, 8)
  }, [query, suggestions])

  const tagged = useMemo(() => {
    const text = String(value ?? '')
    if (!text) return []

    // Only treat explicit slash-tags (invisible markers) as tags.
    // Format: TAG_START + <bits> + TAG_END + <name> + TAG_NAME_END
    const byId = new Map()
    for (const loc of suggestions) {
      if (loc?.id == null) continue
      byId.set(String(loc.id), loc)
    }

    const ids = []
    const re = new RegExp(`${TAG_START}([${ZW0}${ZW1}]{128})${TAG_END}`, 'g')
    let m
    while ((m = re.exec(text)) !== null) {
      const id = zeroWidthToUuid(m[1])
      if (!id) continue
      ids.push(id)
    }

    const out = []
    const seen = new Set()
    for (const id of ids) {
      if (seen.has(id)) continue
      seen.add(id)
      const loc = byId.get(id)
      if (loc) out.push(loc)
      if (out.length >= 12) break
    }
    return out
  }, [suggestions, value])

  useEffect(() => {
    if (!slash) {
      setOpen(false)
      return
    }
    setOpen(true)
    setActiveIdx(0)
  }, [slash?.slashIdx, slash?.query])

  function pick(loc) {
    const ta = textareaRef.current
    if (!ta) return

    const text = String(value ?? '')
    const cur = ta.selectionStart ?? text.length
    const meta = getSlashQuery(text, cur)
    if (!meta) return

    const name = String(loc?.name ?? '').trim()
    if (!name) return
    const id = loc?.id != null ? String(loc.id) : ''
    if (!id) return
    const bits = uuidToZeroWidth(id)
    if (!bits) return

    const before = text.slice(0, meta.slashIdx)
    const after = text.slice(cur)
    const token = `${TAG_START}${bits}${TAG_END}${name}${TAG_NAME_END}`
    const next = `${before}${token} ${after}`
    onChange?.(next)

    // Restore cursor after inserted text.
    requestAnimationFrame(() => {
      // Cursor should sit after the visible name (markers are invisible).
      const nextPos = (before + token + ' ').length
      ta.focus()
      ta.setSelectionRange(nextPos, nextPos)
    })

    setOpen(false)
  }

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        className={className}
        rows={rows}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        onKeyDown={(e) => {
          if (!open) return
          if (e.key === 'Escape') {
            e.preventDefault()
            setOpen(false)
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActiveIdx((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActiveIdx((i) => Math.max(i - 1, 0))
          } else if (e.key === 'Enter') {
            // Let users add newlines normally unless dropdown is open and has results.
            if (!filtered.length) return
            e.preventDefault()
            pick(filtered[activeIdx])
          }
        }}
        onBlur={() => {
          // Delay so click on dropdown works.
          window.setTimeout(() => setOpen(false), 150)
        }}
        onFocus={() => {
          if (slash) setOpen(true)
        }}
      />

      {tagged.length ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {tagged.map((loc) => (
            <button
              key={loc.id ?? loc.name}
              type="button"
              onClick={() => onTagClick?.(loc)}
              className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              title="Go to tagged location"
            >
              {loc.name}
            </button>
          ))}
        </div>
      ) : null}

      {open && filtered.length ? (
        <div className="absolute left-0 right-0 top-full z-[9999] mt-1 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg">
          <div className="px-3 py-2 text-[11px] text-zinc-500">
            Type <span className="font-mono">/</span> to tag one of your locations
          </div>
          <div className="max-h-56 overflow-auto">
            {filtered.map((loc, idx) => (
              <button
                key={`${loc.id ?? loc.name}-${idx}`}
                type="button"
                className={`block w-full px-3 py-2 text-left text-sm hover:bg-zinc-50 ${
                  idx === activeIdx ? 'bg-blue-50/80' : ''
                }`}
                onMouseDown={(ev) => ev.preventDefault()}
                onClick={() => pick(loc)}
              >
                <div className="font-medium text-zinc-900">{loc.name}</div>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

