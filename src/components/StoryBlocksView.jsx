import StoryWithLinks from './StoryWithLinks'
import { getStoryForLanguage, parseStory, storyLabels, vibeDisplayLabel } from '../lib/storyBlocks'
import { useI18n } from '../i18n/useI18n.js'

function tryParseV2Wrapper(raw) {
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

function extractSharedImageUrls(storyRaw) {
  const v2 = tryParseV2Wrapper(storyRaw)
  if (!v2) return []
  const urls = []
  const seen = new Set()
  for (const lang of ['en', 'vi']) {
    const legacy = v2.translations?.[lang]
    if (legacy == null) continue
    const p = parseStory(legacy)
    const blocks = p.kind === 'blocks' ? p.blocks ?? [] : []
    for (const b of blocks) {
      if (b?.type !== 'image') continue
      const u = String(b?.url ?? '').trim()
      if (!u || seen.has(u)) continue
      seen.add(u)
      urls.push(u)
    }
  }
  return urls
}

function stripHashtagLabels(text) {
  return String(text ?? '')
    .replace(/(^|[\s(])#([\p{L}\p{N}_-]{2,32})/gu, '$1')
    .replace(/[ \t]{2,}/g, ' ')
}

function ImageRow({ urls }) {
  const list = (urls ?? []).map((u) => String(u ?? '').trim()).filter(Boolean)
  if (!list.length) return null
  return (
    <div className="-mx-1 overflow-x-scroll px-1 pb-1">
      <div className="flex min-w-max flex-nowrap snap-x snap-mandatory gap-3">
        {list.map((u) => (
          <figure
            key={u}
            className="snap-start flex h-44 w-64 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-100 ring-1 ring-zinc-200/80"
          >
            <img
              src={u}
              alt=""
              className="block max-h-full max-w-full object-contain"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </figure>
        ))}
      </div>
    </div>
  )
}

export default function StoryBlocksView({
  story,
  locations = [],
  onLocationClick,
  storyLanguage = 'en',
  onStoryLanguageChange,
  activeVibe,
  onVibeToggle,
  className = '',
}) {
  const { t } = useI18n()
  const localizedStory = getStoryForLanguage(story, storyLanguage)
  const parsed = parseStory(localizedStory)
  const labels = storyLabels(story)
  const sharedImageUrls = extractSharedImageUrls(story)

  function SegmentedLangToggle() {
    if (!onStoryLanguageChange) return null
    return (
      <div className="flex items-center justify-between gap-3">
        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">{t('lang.switch')}</div>
        <div className="inline-flex items-center rounded-full bg-zinc-100 p-0.5 ring-1 ring-zinc-200/80" role="group">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            onClick={(e) => {
              e.stopPropagation()
              onStoryLanguageChange('en')
            }}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition ${
              storyLanguage === 'en' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'
            }`}
            aria-label="English"
            title="English"
          >
            EN
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            onClick={(e) => {
              e.stopPropagation()
              onStoryLanguageChange('vi')
            }}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition ${
              storyLanguage === 'vi' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'
            }`}
            aria-label="Vietnamese"
            title="Vietnamese"
          >
            VI
          </button>
        </div>
      </div>
    )
  }

  if (parsed.kind === 'plain') {
    return (
      <div className={`space-y-2 text-sm leading-relaxed text-zinc-600 ${className}`}>
        {labels.length ? (
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">{t('story.vibes')}</div>
            <div className="flex flex-wrap gap-1.5">
              {labels.map((label) => (
                <button
                  key={label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                  }}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    onVibeToggle?.(label)
                  }}
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 transition ${
                    activeVibe === label
                      ? 'bg-[var(--sm-accent)] text-white ring-[var(--sm-accent)]/30'
                      : 'cursor-pointer bg-[var(--sm-accent)]/10 text-[var(--sm-accent)] ring-[var(--sm-accent)]/20 hover:bg-[var(--sm-accent)]/15'
                  }`}
                  aria-pressed={activeVibe === label}
                >
                  {vibeDisplayLabel(label, storyLanguage)}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <SegmentedLangToggle />
        <StoryWithLinks
          story={stripHashtagLabels(parsed.text)}
          locations={locations}
          onLocationClick={onLocationClick}
        />
        <ImageRow urls={sharedImageUrls} />
      </div>
    )
  }

  const urlsInLocalized = new Set(
    (parsed.blocks ?? [])
      .filter((b) => b?.type === 'image')
      .map((b) => String(b?.url ?? '').trim())
      .filter(Boolean),
  )
  const extraImageUrls = sharedImageUrls.filter((u) => !urlsInLocalized.has(u))
  const localizedImageUrls = Array.from(urlsInLocalized)

  return (
    <div className={`space-y-3 text-sm leading-relaxed text-zinc-600 ${className}`}>
      {labels.length ? (
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">{t('story.vibes')}</div>
          <div className="flex flex-wrap gap-1.5">
            {labels.map((label) => (
              <button
                key={label}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                }}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onVibeToggle?.(label)
                }}
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 transition ${
                  activeVibe === label
                    ? 'bg-[var(--sm-accent)] text-white ring-[var(--sm-accent)]/30'
                    : 'cursor-pointer bg-[var(--sm-accent)]/10 text-[var(--sm-accent)] ring-[var(--sm-accent)]/20 hover:bg-[var(--sm-accent)]/15'
                }`}
                aria-pressed={activeVibe === label}
              >
                {vibeDisplayLabel(label, storyLanguage)}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <SegmentedLangToggle />
      {/* Always render all photos as a single horizontal row for the story section. */}
      <ImageRow urls={[...localizedImageUrls, ...extraImageUrls]} />

      {(parsed.blocks ?? [])
        .filter((b) => b?.type === 'text' && String(b?.content ?? '').trim())
        .map((b, idx) => (
          <div key={b.id ?? `t-${idx}`} className="whitespace-pre-wrap">
            <StoryWithLinks
              story={stripHashtagLabels(b.content ?? '')}
              locations={locations}
              onLocationClick={onLocationClick}
            />
          </div>
        ))}
    </div>
  )
}
