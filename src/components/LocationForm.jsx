import { useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import StoryBlocksEditor from './StoryBlocksEditor'
import { editorBlocksFromStory, firstImageUrlFromBlocks, formatStoryForSave, storyHasSaveableContent } from '../lib/storyBlocks'
import { useI18n } from '../i18n/useI18n.js'

export default function LocationForm({
  latlng,
  onCreated,
  onCancel,
  tagLocations = [],
  onTaggedLocationClick,
}) {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [blocks, setBlocks] = useState(() => editorBlocksFromStory(''))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const canSubmit = useMemo(
    () => name.trim() && storyHasSaveableContent(blocks) && latlng,
    [name, blocks, latlng],
  )

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()
      if (userError) throw userError
      if (!user) throw new Error('Not authenticated')

      const storySave = formatStoryForSave(blocks)
      const imageUrl = firstImageUrlFromBlocks(blocks)

      const { data: inserted, error: insertError } = await supabase
        .from('locations')
        .insert({
          user_id: user.id,
          name: name.trim(),
          latitude: latlng.lat,
          longitude: latlng.lng,
          story: storySave,
          image_url: imageUrl,
        })
        .select('*')
        .single()

      if (insertError) throw insertError
      onCreated?.(inserted)
    } catch (err) {
      setError(err?.message ?? t('form.failedCreate'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-[min(100vw-2rem,320px)] max-w-full space-y-3">
      <div className="text-xs text-zinc-500">
        {latlng ? (
          <>
            {t('form.latLng', { lat: latlng.lat.toFixed(5), lng: latlng.lng.toFixed(5) })}
          </>
        ) : (
          t('form.pickSpotHint')
        )}
      </div>

      <input
        className="sm-input rounded-lg"
        placeholder={t('form.namePlaceholder')}
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <StoryBlocksEditor
        blocks={blocks}
        onBlocksChange={setBlocks}
        tagLocations={tagLocations}
        onTagClick={onTaggedLocationClick}
      />

      {error ? <div className="text-sm text-red-600">{error}</div> : null}

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={!canSubmit || loading}
          className="sm-btn flex-1 rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {loading ? t('form.saving') : t('form.add')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="sm-btn-secondary rounded-xl px-4 py-2.5 text-sm"
        >
          {t('form.cancel')}
        </button>
      </div>
    </form>
  )
}
