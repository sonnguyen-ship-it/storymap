import React from 'react'

export default function StoryWithLinks({ story = '', locations = [], onLocationClick }) {
  const safeStory = String(story ?? '')

  // Build a map of location name -> location object (case-insensitive, exact match)
  const locationMap = new Map()
  for (const loc of locations) {
    const rawName = String(loc?.name ?? '').trim()
    if (!rawName) continue
    const key = rawName.toLowerCase()
    if (!locationMap.has(key)) locationMap.set(key, loc)
  }

  const locationNames = Array.from(locationMap.keys()).sort((a, b) => b.length - a.length)
  if (!safeStory || locationNames.length === 0) {
    return <span>{safeStory}</span>
  }

  const escaped = locationNames.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi')

  const parts = []
  let lastIndex = 0
  let match

  while ((match = regex.exec(safeStory)) !== null) {
    const matchedText = match[0]
    const matchedLower = matchedText.toLowerCase()
    const location = locationMap.get(matchedLower)
    if (!location) continue

    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: safeStory.slice(lastIndex, match.index) })
    }

    parts.push({ type: 'link', content: matchedText, location })
    lastIndex = match.index + matchedText.length
  }

  if (lastIndex < safeStory.length) {
    parts.push({ type: 'text', content: safeStory.slice(lastIndex) })
  }

  return (
    <>
      {parts.map((part, idx) =>
        part.type === 'link' ? (
          <button
            key={idx}
            type="button"
            onClick={() => onLocationClick?.(part.location)}
            className="text-amber-600 underline hover:text-amber-800 font-medium cursor-pointer"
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

