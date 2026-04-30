/** Story stored as plain string (legacy) or JSON with interleaved text + images.
 * Additionally supports multilingual wrapper:
 *   { storymap: true, v: 2, translations: { en: <legacy>, vi: <legacy> } }
 */

const SUPPORTED_STORY_LANGS = new Set(['en', 'vi'])

function normalizeStoryLang(lang) {
  const next = String(lang ?? '').trim()
  return SUPPORTED_STORY_LANGS.has(next) ? next : 'en'
}

// Canonicalize vibe labels across languages so:
// - If a user types #history in EN, VI should also show it as #lichsu.
// - Filtering stays consistent using canonical keys.
const VIBE_ALIAS_TO_CANONICAL = {
  history: 'history',
  lichsu: 'history',
  culture: 'culture',
  vanhoa: 'culture',
}

function normalizeVibeKey(label) {
  const key = String(label ?? '').trim().toLowerCase()
  if (!key) return ''
  return VIBE_ALIAS_TO_CANONICAL[key] ?? key
}

export function vibeDisplayLabel(canonicalKey, storyLanguage = 'en') {
  const key = normalizeVibeKey(canonicalKey)
  if (key === 'history' && storyLanguage === 'vi') return 'lichsu'
  if (key === 'culture' && storyLanguage === 'vi') return 'vanhoa'
  return key
}

export function vibeCanonicalizeLabel(label) {
  return normalizeVibeKey(label)
}

function tryParseStorymapV2Wrapper(raw) {
  if (raw && typeof raw === 'object') {
    if (raw.storymap === true && raw.v === 2 && raw.translations && typeof raw.translations === 'object') return raw
    return null
  }

  const s = String(raw ?? '').trim()
  if (!s || !s.startsWith('{') || !s.includes('"storymap"')) return null
  try {
    const o = JSON.parse(s)
    if (o?.storymap === true && o.v === 2 && o.translations && typeof o.translations === 'object') return o
  } catch {
    // ignore
  }
  return null
}

export function newBlockId() {
  return crypto.randomUUID()
}

export function parseStory(raw) {
  // PostgREST may return json/jsonb columns as objects instead of strings.
  if (raw != null && typeof raw === 'object' && raw.storymap === true && Array.isArray(raw.blocks)) {
    const blocks = denormalizeBlocksFromStorage(raw.blocks)
    if (!blocks.length) return { kind: 'blocks', blocks: [newTextBlock('')] }
    return { kind: 'blocks', blocks }
  }

  const s = String(raw ?? '')
  const trimmed = s.trim()
  if (!trimmed) {
    return { kind: 'blocks', blocks: [newTextBlock('')] } // newTextBlock hoisted
  }
  if (trimmed.startsWith('{') && trimmed.includes('"storymap"')) {
    try {
      const o = JSON.parse(trimmed)
      if (o?.storymap === true && Array.isArray(o.blocks)) {
        const blocks = denormalizeBlocksFromStorage(o.blocks)
        if (!blocks.length) return { kind: 'blocks', blocks: [newTextBlock('')] }
        return { kind: 'blocks', blocks }
      }
    } catch {
      // fall through to plain
    }
  }
  return { kind: 'plain', text: s }
}

function newTextBlock(content = '') {
  return { id: newBlockId(), type: 'text', content: String(content ?? '') }
}

function newImageBlock(url = '') {
  return { id: newBlockId(), type: 'image', url: String(url ?? '') }
}

export function denormalizeBlocksFromStorage(blocks) {
  return (blocks ?? [])
    .map((b) => {
      if (b?.type === 'text') return newTextBlock(b.content ?? '')
      if (b?.type === 'image') return newImageBlock(b.url ?? '')
      return null
    })
    .filter(Boolean)
}

/** Strip runtime ids for DB JSON. */
export function blocksForStorage(blocks) {
  return (blocks ?? []).map((b) => {
    if (b.type === 'text') return { type: 'text', content: b.content ?? '' }
    if (b.type === 'image') return { type: 'image', url: b.url ?? '' }
    return null
  }).filter(Boolean)
}

export function formatStoryForSave(blocks) {
  const normalized = blocksForStorage(blocks)
  const hasImage = normalized.some((b) => b.type === 'image' && String(b.url ?? '').trim())
  const textJoined = normalized
    .filter((b) => b.type === 'text')
    .map((b) => b.content)
    .join('')
    .trim()

  if (!hasImage && normalized.length === 1 && normalized[0].type === 'text') {
    return String(normalized[0].content ?? '').trim()
  }

  if (!hasImage && !textJoined && normalized.length === 0) {
    return ''
  }

  return JSON.stringify({ storymap: true, v: 1, blocks: normalized })
}

export function storyHasSaveableContent(blocks) {
  const hasText = (blocks ?? []).some((b) => b.type === 'text' && String(b.content ?? '').trim())
  const hasImg = (blocks ?? []).some((b) => b.type === 'image' && String(b.url ?? '').trim())
  return hasText || hasImg
}

export function firstImageUrlFromBlocks(blocks) {
  const img = (blocks ?? []).find((b) => b.type === 'image' && String(b.url ?? '').trim())
  return img?.url?.trim() || null
}

/** Plain-text preview for lists (join text blocks; ignore images). */
/** Blocks with ids for StoryBlocksEditor (new / edit). */
export function editorBlocksFromStory(raw) {
  const p = parseStory(raw)
  if (p.kind === 'blocks' && (p.blocks?.length ?? 0) > 0) return p.blocks
  if (p.kind === 'plain') return [newTextBlock(p.text)]
  return [newTextBlock('')]
}

export function storyUsesBlockFormat(raw) {
  const t = String(raw ?? '').trim()
  return t.startsWith('{') && t.includes('"storymap"')
}

export function storyPlainPreview(raw, maxLen = 120) {
  const p = parseStory(raw)
  if (p.kind === 'plain') {
    const t = String(p.text ?? '').replace(/\s+/g, ' ').trim()
    return t.length > maxLen ? `${t.slice(0, maxLen)}…` : t
  }
  const t = (p.blocks ?? [])
    .filter((b) => b.type === 'text')
    .map((b) => String(b.content ?? '').trim())
    .filter(Boolean)
    .join(' ')
  if (!t) return ''
  return t.length > maxLen ? `${t.slice(0, maxLen)}…` : t
}

function labelsFromLegacyParsed(p, max) {
  const text =
    p.kind === 'plain'
      ? String(p.text ?? '')
      : (p.blocks ?? [])
          .filter((b) => b.type === 'text')
          .map((b) => String(b.content ?? ''))
          .join(' ')

  const out = []
  const seen = new Set()
  const re = /(^|[\s(])#([\p{L}\p{N}_-]{2,32})/gu
  let m
  while ((m = re.exec(text)) && out.length < max) {
    const raw = String(m[2] ?? '').toLowerCase()
    const label = normalizeVibeKey(raw)
    if (!label || seen.has(label)) continue
    seen.add(label)
    out.push(label)
  }
  return out
}

/**
 * Extract hashtag-style labels from story content.
 * Example: "Great sunset #chill #sunset_spot" -> ["chill", "sunset_spot"]
 */
export function storyLabels(raw, max = 8) {
  const v2 = tryParseStorymapV2Wrapper(raw)
  if (v2) {
    // Merge labels across both languages so vibe-filtering keeps working for multilingual stories.
    const labels = []
    const seen = new Set()
    for (const lang of ['en', 'vi']) {
      const legacy = v2.translations?.[lang]
      if (legacy == null) continue
      const p = parseStory(legacy)
      const next = labelsFromLegacyParsed(p, max)
      for (const l of next) {
        if (seen.has(l)) continue
        seen.add(l)
        labels.push(l)
        if (labels.length >= max) return labels
      }
    }
    return labels
  }

  const p = parseStory(raw)
  return labelsFromLegacyParsed(p, max)
}

export function storyHasLabel(raw, label) {
  const key = vibeCanonicalizeLabel(label)
  if (!key) return false
  return storyLabels(raw, 64).includes(key)
}

/**
 * Get the legacy story payload for a single language:
 * - if story is v2 wrapper, returns translations[lang] (or the other language as fallback)
 * - otherwise returns the raw story
 */
export function getStoryForLanguage(raw, lang) {
  const v2 = tryParseStorymapV2Wrapper(raw)
  const selected = normalizeStoryLang(lang)
  if (!v2) return raw

  // Strict mode: if the selected language doesn't exist, show nothing (empty string).
  // This lets EN show empty when only VI is present, without falling back.
  const direct = v2.translations?.[selected]
  return direct != null ? direct : ''
}

/**
 * Merge/update story for a single language, returning a v2 wrapper string.
 *
 * Note: `legacyStoryForLang` is the legacy representation accepted by parseStory():
 * - plain string, or
 * - v1 { storymap:true, v:1, blocks:[...] } JSON-string / object
 */
export function setStoryForLanguage(raw, lang, legacyStoryForLang) {
  const selected = normalizeStoryLang(lang)
  const v2 = tryParseStorymapV2Wrapper(raw)

  if (!v2) {
    return JSON.stringify({
      storymap: true,
      v: 2,
      translations: {
        en: raw,
        vi: raw,
        [selected]: legacyStoryForLang,
      },
    })
  }

  const nextTranslations = { ...(v2.translations ?? {}) }
  nextTranslations[selected] = legacyStoryForLang

  return JSON.stringify({
    storymap: true,
    v: 2,
    translations: nextTranslations,
  })
}
