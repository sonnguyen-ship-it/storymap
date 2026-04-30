const TAG_START = '\u200B\u200B'
const TAG_END = '\u200C\u200C'
const TAG_NAME_END = '\u200D'
const ZW0 = '\u200B'
const ZW1 = '\u200C'

function normalizeForMatch(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
}

function isWordChar(ch) {
  return /[a-z0-9]/.test(ch)
}

function buildNormalizedIndex(text) {
  const src = String(text ?? '')
  const normChars = []
  const normToSrc = []
  for (let i = 0; i < src.length; i++) {
    const folded = normalizeForMatch(src[i])
    for (let j = 0; j < folded.length; j++) {
      normChars.push(folded[j])
      normToSrc.push(i)
    }
  }
  return { src, norm: normChars.join(''), normToSrc }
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
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export default function StoryWithLinks({ story = '', locations = [], onLocationClick }) {
  const safeStory = String(story ?? '')
  if (!safeStory) return <span>{safeStory}</span>

  // Create links for:
  // - explicit slash-tags inserted by the editor (strongest signal)
  // - plain mentions of saved location names (view-mode convenience)
  const byId = new Map()
  const nameKeys = []
  for (const loc of locations) {
    if (loc?.id != null) byId.set(String(loc.id), loc)
    const rawName = String(loc?.name ?? '').trim()
    if (!rawName) continue
    const key = normalizeForMatch(rawName)
    if (!key) continue
    nameKeys.push({ key, location: loc })
  }
  if (!byId.size && !nameKeys.length) return <span>{safeStory}</span>

  // Render both:
  // - New format: TAG_START + 128 bits + TAG_END + name + TAG_NAME_END
  // - Old format: TAG_START + 128 bits + TAG_END + name (no terminator)
  //
  // For the old format, we avoid "over-highlighting" by consuming at most:
  // - the exact `loc.name` if it immediately follows the marker, otherwise
  // - a conservative single token up to first whitespace/punctuation.
  const parts = []
  let i = 0
  while (i < safeStory.length) {
    const start = safeStory.indexOf(TAG_START, i)
    if (start === -1) {
      parts.push({ type: 'text', content: safeStory.slice(i) })
      break
    }

    if (start > i) parts.push({ type: 'text', content: safeStory.slice(i, start) })

    const bitsStart = start + TAG_START.length
    const bits = safeStory.slice(bitsStart, bitsStart + 128)
    const endMarkStart = bitsStart + 128
    const endMark = safeStory.slice(endMarkStart, endMarkStart + TAG_END.length)
    const looksLikeBits = bits.length === 128 && /^[\u200B\u200C]+$/.test(bits)
    if (!looksLikeBits || endMark !== TAG_END) {
      // Not actually a tag marker; treat as text and continue searching after start.
      parts.push({ type: 'text', content: TAG_START })
      i = start + TAG_START.length
      continue
    }

    const id = zeroWidthToUuid(bits)
    const loc = byId.get(id)
    const afterMarker = endMarkStart + TAG_END.length

    // New format: read until TAG_NAME_END
    const nameEndIdx = safeStory.indexOf(TAG_NAME_END, afterMarker)
    if (nameEndIdx !== -1) {
      const name = String(safeStory.slice(afterMarker, nameEndIdx) ?? '').trim()
      if (loc) parts.push({ type: 'link', content: name || loc.name, location: loc })
      else parts.push({ type: 'text', content: name })
      i = nameEndIdx + TAG_NAME_END.length
      continue
    }

    // Old format (no terminator): consume safely.
    let visible = ''
    let consumedLen = 0
    if (loc?.name) {
      const name = String(loc.name)
      if (safeStory.slice(afterMarker, afterMarker + name.length) === name) {
        visible = name
        consumedLen = name.length
      }
    }
    if (!consumedLen) {
      // Fallback: consume until whitespace or common punctuation.
      const rest = safeStory.slice(afterMarker)
      const m = rest.match(/^[^\s\)\]\}\n\r\.,;:!?]+/)
      visible = m?.[0] ?? ''
      consumedLen = visible.length
    }

    if (loc && visible) parts.push({ type: 'link', content: visible, location: loc })
    else if (visible) parts.push({ type: 'text', content: visible })

    i = afterMarker + consumedLen
  }

  if (!parts.length) return <span>{safeStory}</span>

  // Auto-link plain mentions inside remaining text parts.
  if (nameKeys.length) {
    nameKeys.sort((a, b) => b.key.length - a.key.length)
    const nextParts = []
    for (const part of parts) {
      if (part.type !== 'text' || !part.content) {
        nextParts.push(part)
        continue
      }

      const text = String(part.content)
      const { src, norm, normToSrc } = buildNormalizedIndex(text)
      const consumed = new Array(src.length).fill(false)
      const matches = []

      for (const { key, location } of nameKeys) {
        let from = 0
        while (from <= norm.length - key.length) {
          const idx = norm.indexOf(key, from)
          if (idx === -1) break
          const before = idx > 0 ? norm[idx - 1] : ' '
          const after = idx + key.length < norm.length ? norm[idx + key.length] : ' '
          const boundaryOk = !isWordChar(before) && !isWordChar(after)
          if (!boundaryOk) {
            from = idx + 1
            continue
          }
          const start = normToSrc[idx]
          const end = normToSrc[idx + key.length - 1] + 1
          let overlaps = false
          for (let i2 = start; i2 < end; i2++) {
            if (consumed[i2]) {
              overlaps = true
              break
            }
          }
          if (!overlaps) {
            for (let i2 = start; i2 < end; i2++) consumed[i2] = true
            matches.push({ start, end, location })
          }
          from = idx + key.length
        }
      }

      if (!matches.length) {
        nextParts.push(part)
        continue
      }

      matches.sort((a, b) => a.start - b.start)
      let last = 0
      for (const m of matches) {
        if (m.start > last) nextParts.push({ type: 'text', content: src.slice(last, m.start) })
        nextParts.push({ type: 'link', content: src.slice(m.start, m.end), location: m.location })
        last = m.end
      }
      if (last < src.length) nextParts.push({ type: 'text', content: src.slice(last) })
    }
    parts.splice(0, parts.length, ...nextParts)
  }

  return (
    <>
      {parts.map((part, idx) =>
        part.type === 'link' ? (
          <button
            key={idx}
            type="button"
            onMouseDown={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onLocationClick?.(part.location)
            }}
            className="cursor-pointer font-medium text-[var(--sm-accent)] underline decoration-[var(--sm-accent)]/40 underline-offset-2 hover:decoration-[var(--sm-accent)]"
          >
            {part.content}
          </button>
        ) : (
          <span key={idx}>{part.content}</span>
        ),
      )}
    </>
  )
}

