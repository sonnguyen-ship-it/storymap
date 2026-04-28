import { useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import StoryTextareaSlashTag from './StoryTextareaSlashTag'

export default function LocationForm({
  latlng,
  onCreated,
  onCancel,
  tagLocations = [],
  onTaggedLocationClick,
}) {
  const [name, setName] = useState('')
  const [story, setStory] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const canSubmit = useMemo(() => name.trim() && story.trim() && latlng, [name, story, latlng])

  async function uploadImageIfNeeded(userId) {
    if (!file) return null

    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
    const path = `${userId}/${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('story-images')
      .upload(path, file, { upsert: false })
    if (uploadError) throw uploadError

    // Assumes the bucket is Public. If you make it private, use createSignedUrl instead.
    const { data } = supabase.storage.from('story-images').getPublicUrl(path)
    return data?.publicUrl ?? null
  }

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

      const imageUrl = await uploadImageIfNeeded(user.id)

      const { data: inserted, error: insertError } = await supabase
        .from('locations')
        .insert({
          user_id: user.id,
          name: name.trim(),
          latitude: latlng.lat,
          longitude: latlng.lng,
          story: story.trim(),
          image_url: imageUrl,
        })
        .select('*')
        .single()

      if (insertError) throw insertError
      onCreated?.(inserted)
    } catch (err) {
      setError(err?.message ?? 'Failed to create location')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-[320px] max-w-full space-y-4 rounded-xl bg-white p-4 mb-1">
      <div className="text-xs text-zinc-500">
        {latlng ? (
          <>
            Lat {latlng.lat.toFixed(5)}, Lng {latlng.lng.toFixed(5)}
          </>
        ) : (
          'Click the map to pick a spot'
        )}
      </div>

      <input
        className="sm-input rounded-lg"
        placeholder="Name (e.g. Cafe Giảng)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <StoryTextareaSlashTag
        className="sm-input rounded-lg"
        placeholder="Story… (type / to tag one of your locations)"
        rows={4}
        value={story}
        onChange={setStory}
        suggestions={tagLocations}
        onTagClick={onTaggedLocationClick}
      />

      <input
        className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm"
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />

      {error ? <div className="text-sm text-red-600">{error}</div> : null}

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={!canSubmit || loading}
          className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? 'Saving…' : 'Add'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm hover:bg-zinc-50"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

