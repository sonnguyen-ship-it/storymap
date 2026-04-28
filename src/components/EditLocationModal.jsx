import { useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import StoryTextareaSlashTag from './StoryTextareaSlashTag'

export default function EditLocationModal({ location, onClose, onSaved, tagLocations = [], onTaggedLocationClick }) {
  const [name, setName] = useState(location?.name ?? '')
  const [story, setStory] = useState(location?.story ?? '')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const canSubmit = useMemo(() => name.trim() && story.trim(), [name, story])

  async function uploadImageIfNeeded(userId) {
    if (!file) return null
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
    const path = `${userId}/${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await supabase.storage.from('story-images').upload(path, file, { upsert: false })
    if (uploadError) throw uploadError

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

      const patch = {
        name: name.trim(),
        story: story.trim(),
      }
      if (imageUrl) patch.image_url = imageUrl

      const { data: updated, error: updateError } = await supabase
        .from('locations')
        .update(patch)
        .eq('id', location.id)
        .select('*')
        .single()
      if (updateError) throw updateError

      onSaved?.(updated)
    } catch (err) {
      setError(err?.message ?? 'Failed to update location')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="absolute inset-0 z-[2000]">
      {/* Solid white backdrop so map can't show through */}
      <div className="absolute inset-0 bg-white" />

      <div className="relative h-full w-full overflow-auto p-4">
        <div className="mx-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl ring-1 ring-zinc-200">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-lg font-semibold text-zinc-900">Edit location</div>
            <div className="text-xs text-zinc-500">
              {location?.latitude?.toFixed?.(5)}, {location?.longitude?.toFixed?.(5)}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="sm-btn-secondary rounded-lg px-3"
          >
            Close
          </button>
        </div>

        <form className="mt-5 space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <label className="text-sm text-zinc-700">Name</label>
            <input
              className="sm-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-zinc-700">Story</label>
            <StoryTextareaSlashTag
              className="sm-input"
              rows={6}
              value={story}
              onChange={setStory}
              suggestions={tagLocations}
              placeholder="Story… (type / to tag one of your locations)"
              onTagClick={onTaggedLocationClick}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm text-zinc-700">Replace image (optional)</label>
            <input
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm"
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={!canSubmit || loading}
              className="flex-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {loading ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="sm-btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  )
}

