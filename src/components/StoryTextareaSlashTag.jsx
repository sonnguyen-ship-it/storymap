import { useEffect, useMemo, useRef, useState } from 'react'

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

  // Must be at start or preceded by whitespace (avoid URLs like https://).
  const prev = slashIdx > 0 ? before[slashIdx - 1] : ' '
  if (prev && !/\s/.test(prev)) return null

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

    const keyToLoc = new Map()
    for (const loc of suggestions) {
      const name = String(loc?.name ?? '').trim()
      if (!name) continue
      for (const key of getAliasKeys(name)) {
        if (!keyToLoc.has(key)) keyToLoc.set(key, loc)
      }
    }
    const keys = Array.from(keyToLoc.keys()).sort((a, b) => b.length - a.length)
    if (!keys.length) return []

    // For tagged chips, keep simple: if normalized story contains normalized name.
    // (Regex + diacritics handling gets tricky; this is good enough for chips.)
    const normText = normalizeForMatch(text)

    const found = new Map() // locKey -> loc
    for (const key of keys) {
      if (normText.includes(key)) {
        const loc = keyToLoc.get(key)
        if (!loc) continue
        const locKey = loc?.id ? `id:${loc.id}` : `n:${normalizeForMatch(loc?.name ?? '')}`
        if (!found.has(locKey)) found.set(locKey, loc)
      }
    }
    return Array.from(found.values()).slice(0, 12)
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

    const before = text.slice(0, meta.slashIdx)
    const after = text.slice(cur)
    const next = `${before}${name} ${after}`
    onChange?.(next)

    // Restore cursor after inserted text.
    requestAnimationFrame(() => {
      const nextPos = (before + name + ' ').length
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
                  idx === activeIdx ? 'bg-zinc-50' : ''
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

