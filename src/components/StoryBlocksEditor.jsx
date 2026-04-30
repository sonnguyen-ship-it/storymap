import { useRef, useState } from 'react'
import { ImagePlus, Trash2, Type } from 'lucide-react'
import { supabase, supabaseInitError } from '../lib/supabase'
import StoryTextareaSlashTag from './StoryTextareaSlashTag'
import { newBlockId } from '../lib/storyBlocks'
import { useI18n } from '../i18n/useI18n.js'

function newTextBlock(content = '') {
  return { id: newBlockId(), type: 'text', content: String(content ?? '') }
}

function newImageBlock(url = '') {
  return { id: newBlockId(), type: 'image', url: String(url ?? '') }
}

async function uploadStoryImage(userId, file) {
  if (!supabase) {
    throw new Error(supabaseInitError ?? 'Supabase is not configured.')
  }
  if (!(file instanceof File)) {
    throw new Error('No file selected.')
  }
  if (!String(file.type ?? '').startsWith('image/')) {
    throw new Error('Please choose an image file.')
  }
  // Keep this conservative to avoid slow uploads and huge Storage bills.
  const maxBytes = 10 * 1024 * 1024
  if (typeof file.size === 'number' && file.size > maxBytes) {
    throw new Error('Image is too large (max 10MB).')
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const path = `${userId}/${crypto.randomUUID()}.${ext}`
  const { data: uploaded, error: uploadError } = await supabase.storage
    .from('story-images')
    .upload(path, file, {
      upsert: false,
      contentType: file.type || 'application/octet-stream',
    })
  if (uploadError) throw uploadError
  const key = uploaded?.path ?? path

  // Prefer signed URLs so private buckets work too.
  try {
    const { data: signed, error: signedError } = await supabase.storage
      .from('story-images')
      .createSignedUrl(key, 60 * 60 * 24 * 365)
    if (!signedError && signed?.signedUrl) return signed.signedUrl
  } catch {
    // ignore and fall back to public url
  }

  const { data } = await supabase.storage.from('story-images').getPublicUrl(key)
  return data?.publicUrl ?? null
}

export default function StoryBlocksEditor({
  blocks,
  onBlocksChange,
  tagLocations = [],
  onTagClick,
}) {
  const { t } = useI18n()
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileInputRef = useRef(null)
  function setBlock(id, patch) {
    onBlocksChange((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  }

  function appendEmptyImageBlock() {
    onBlocksChange((prev) => [...prev, newImageBlock('')])
  }

  async function uploadAndAppendPhoto(file) {
    if (!file) return
    setUploadingPhoto(true)
    setUploadError('')

    const tempId = newBlockId()
    const localUrl = URL.createObjectURL(file)
    onBlocksChange((prev) => [...prev, { ...newImageBlock(localUrl), id: tempId, uploading: true, local: true }])

    try {
      if (!supabase) throw new Error(supabaseInitError ?? 'Supabase is not configured.')
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const url = await uploadStoryImage(user.id, file)
      if (!url) throw new Error('No public URL returned for uploaded image.')

      onBlocksChange((prev) =>
        prev.map((b) => {
          if (b.id !== tempId) return b
          return { ...b, url, uploading: false, local: false }
        }),
      )
      try {
        URL.revokeObjectURL(localUrl)
      } catch {
        // ignore
      }
    } catch (e) {
      console.error(e)
      setUploadError(e?.message ?? t('editor.imageUploadFailed'))
      onBlocksChange((prev) => prev.filter((b) => b.id !== tempId))
      try {
        URL.revokeObjectURL(localUrl)
      } catch {
        // ignore
      }
    } finally {
      setUploadingPhoto(false)
    }
  }

  function removeBlock(id) {
    onBlocksChange((prev) => {
      if (prev.length <= 1) return [newTextBlock('')]
      return prev.filter((b) => b.id !== id)
    })
  }

  async function onPickImage(blockId, file) {
    if (!file) return
    try {
      if (!supabase) throw new Error(supabaseInitError ?? 'Supabase is not configured.')
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()
      if (userError) throw userError
      if (!user) throw new Error('Not authenticated')
      const url = await uploadStoryImage(user.id, file)
      if (url) {
        onBlocksChange((prev) => prev.map((b) => (b.id === blockId ? { ...b, url } : b)))
      }
    } catch (e) {
      console.error(e)
      setUploadError(e?.message ?? t('editor.imageUploadFailed'))
    }
  }

  return (
    <div className="space-y-3">
      <div className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">{t('editor.story')}</div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={uploadingPhoto}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-700 shadow-sm ring-1 ring-zinc-200/80 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={t('editor.addPhoto')}
          title={t('editor.addPhoto')}
        >
          <ImagePlus className="h-4 w-4" />
          {uploadingPhoto ? t('editor.uploading') : t('editor.addPhoto')}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0]
            // allow re-selecting the same file
            e.target.value = ''
            if (f) uploadAndAppendPhoto(f)
          }}
        />
      </div>

      {uploadError ? <div className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200/80">{uploadError}</div> : null}

      {blocks.map((b) => (
        <div
          key={b.id}
          className="rounded-xl bg-zinc-50/80 p-3 shadow-inner ring-1 ring-zinc-200/80"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
              {b.type === 'text' ? t('editor.text') : t('editor.photo')}
            </span>
            <button
              type="button"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-200/80 hover:text-zinc-700"
              title={t('editor.removeBlock')}
              aria-label={t('editor.removeBlock')}
              onClick={() => removeBlock(b.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {b.type === 'text' ? (
            <StoryTextareaSlashTag
              className="sm-input min-h-[88px] rounded-lg"
              rows={4}
              value={b.content}
              onChange={(next) => setBlock(b.id, { content: next })}
              suggestions={tagLocations}
              placeholder={t('editor.textPlaceholder')}
              onTagClick={onTagClick}
            />
          ) : (
            <div className="space-y-2">
              {b.url ? (
                <div className="relative">
                  <img
                    src={b.url}
                    alt=""
                    className="storymap-inline-img block max-h-64 w-full rounded-lg object-contain ring-1 ring-zinc-200/80"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  {b.uploading ? (
                    <div className="absolute inset-0 grid place-items-center rounded-lg bg-white/70 text-xs font-medium text-zinc-700">
                      {t('editor.uploading')}
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-zinc-300 bg-white px-3 py-6 text-center text-xs text-zinc-500">
                  {t('editor.chooseImageBlock')}
                </div>
              )}
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-zinc-700 shadow-sm ring-1 ring-zinc-200/80 hover:bg-zinc-50">
                <ImagePlus className="h-4 w-4" />
                {b.url ? t('editor.replaceImage') : t('editor.uploadImage')}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    if (f) onPickImage(b.id, f)
                  }}
                />
              </label>
            </div>
          )}

          {/* Block insertion buttons removed per current UX direction. */}
        </div>
      ))}
    </div>
  )
}
