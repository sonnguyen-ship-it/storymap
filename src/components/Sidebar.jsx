import { useEffect, useState } from 'react'
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ChevronDown, ChevronRight, GripVertical, Heart, MapPin, Pencil, Save, Trash2, X } from 'lucide-react'
import { useI18n } from '../i18n/useI18n.js'
import LanguageSwitcher from './LanguageSwitcher'

function Section({ title, children }) {
  return (
    <div className="space-y-2">
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-400">{title}</div>
      {children}
    </div>
  )
}

function LocationRow({
  loc,
  isSaved,
  onToggleSave,
  onClick,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  labels,
  leadSlot,
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick?.()
        }
      }}
      className="group w-full rounded-2xl bg-white px-3 py-2.5 text-left shadow-sm ring-1 ring-zinc-200/70 transition hover:shadow-md hover:ring-zinc-300/80"
    >
      <div className="flex items-center gap-2">
        {leadSlot}
        <MapPin className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-zinc-500" />
        <div className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-800">{loc.name}</div>
        {canEdit ? (
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onEdit?.(loc)
              }}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-700"
              aria-label={labels.editLocation}
              title={labels.edit}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            {canDelete ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete?.(loc)
                }}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-700"
                aria-label={labels.deleteLocation}
                title={labels.delete}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        ) : null}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleSave?.(loc)
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-700"
          aria-label={isSaved ? labels.unsaveLocation : labels.saveLocation}
          title={isSaved ? labels.saved : labels.save}
        >
          <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-[var(--sm-accent)] text-[var(--sm-accent)]' : ''}`} />
        </button>
      </div>
    </div>
  )
}

function DraggableLibraryLocation({ loc, labels, ...rowProps }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `sidebar-loc-${loc.id}`,
    data: { type: 'sidebar-location', locationId: loc.id },
  })
  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined

  return (
    <div ref={setNodeRef} style={style} className={isDragging ? 'opacity-50' : ''}>
      <LocationRow
        leadSlot={
          <button
            type="button"
            className="touch-none flex h-8 w-8 shrink-0 cursor-grab items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 active:cursor-grabbing"
            aria-label={labels.dragHandle}
            title={labels.dragHandle}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            {...listeners}
            {...attributes}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        }
        loc={loc}
        labels={labels}
        {...rowProps}
      />
    </div>
  )
}

function SortableListItem({ item, location, listLabels, onSelectLocation, onRemoveFromList }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `litem-${item.id}`,
    data: {
      type: 'list-item',
      listId: item.list_id,
      itemId: item.id,
      locationId: item.location_id,
    },
  })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  if (!location) {
    return (
      <div ref={setNodeRef} style={style} className="rounded-xl bg-amber-50 px-2 py-1.5 text-xs text-amber-900 ring-1 ring-amber-200/80">
        {listLabels.missingLocation}
      </div>
    )
  }

  return (
    <div ref={setNodeRef} style={style} className={isDragging ? 'z-10 opacity-60' : ''}>
      <div className="flex items-center gap-1 rounded-xl bg-white py-1 pl-0.5 pr-1 shadow-sm ring-1 ring-zinc-200/70">
        <button
          type="button"
          className="touch-none flex h-8 w-8 shrink-0 cursor-grab items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 active:cursor-grabbing"
          aria-label={listLabels.dragHandle}
          title={listLabels.dragHandle}
          {...listeners}
          {...attributes}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onSelectLocation?.(location)}
          className="flex min-w-0 flex-1 items-center gap-1.5 truncate py-1 text-left text-sm font-medium text-zinc-800"
        >
          <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          <span className="truncate">{location.name}</span>
        </button>
        <button
          type="button"
          onClick={() => onRemoveFromList(item.id)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-red-600"
          aria-label={listLabels.removeFromList}
          title={listLabels.removeFromList}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

function ListGroupCard({
  list,
  locationById,
  allLocations,
  active,
  listLabels,
  onSelectList,
  onSelectLocation,
  onRemoveFromList,
  onDeleteList,
  onRenameList,
  onAddToList,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `list-drop-${list.id}`,
    data: { type: 'list-drop', listId: list.id },
  })
  const [nameDraft, setNameDraft] = useState(list.name)
  const [collapsed, setCollapsed] = useState(true)
  useEffect(() => {
    setNameDraft(list.name)
  }, [list.id, list.name])

  const sortableIds = list.items.map((i) => `litem-${i.id}`)
  const nextName = nameDraft.trim()
  const canSaveName = !!nextName && nextName !== list.name
  const inList = new Set(list.items.map((i) => i.location_id))
  const addableLocations = allLocations.filter((l) => !inList.has(l.id))
  const [pendingLocationId, setPendingLocationId] = useState('')

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelectList?.(list.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelectList?.(list.id)
        }
      }}
      className={`rounded-2xl bg-white p-3 shadow-sm ring-1 transition ${
        active ? 'ring-[var(--sm-accent)]/70 shadow-md' : 'ring-zinc-200/70'
      }`}
    >
      <div className="flex items-center gap-2 border-b border-zinc-100 pb-2">
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          aria-label={collapsed ? listLabels.expandList : listLabels.collapseList}
          title={collapsed ? listLabels.expandList : listLabels.collapseList}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        <input
          className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-sm font-medium text-zinc-900 outline-none focus:border-[var(--sm-accent)] focus:ring-1 focus:ring-[var(--sm-accent)]/30"
          value={nameDraft}
          onChange={(e) => setNameDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && canSaveName) {
              e.preventDefault()
              onRenameList(list.id, nextName)
            }
          }}
          aria-label={listLabels.renameList}
        />
        <button
          type="button"
          disabled={!canSaveName}
          onClick={() => onRenameList(list.id, nextName)}
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-zinc-100 px-2 text-xs font-medium text-zinc-600 transition hover:bg-zinc-200 hover:text-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={listLabels.saveList}
          title={listLabels.saveList}
        >
          <Save className="h-3.5 w-3.5" />
          {listLabels.save}
        </button>
        <button
          type="button"
          onClick={() => onDeleteList(list.id)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-red-50 hover:text-red-600"
          aria-label={listLabels.deleteList}
          title={listLabels.deleteList}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {!collapsed ? (
        <div className="mt-2 flex items-center gap-2">
          <select
            className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-sm text-zinc-800 outline-none focus:border-[var(--sm-accent)] focus:ring-1 focus:ring-[var(--sm-accent)]/30"
            value={pendingLocationId}
            onChange={(e) => setPendingLocationId(e.target.value)}
            aria-label={listLabels.pickLocation}
          >
            <option value="">{listLabels.pickLocation}</option>
            {addableLocations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!pendingLocationId}
            onClick={() => {
              onAddToList?.(list.id, pendingLocationId)
              setPendingLocationId('')
            }}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-zinc-100 px-2 text-xs font-medium text-zinc-600 transition hover:bg-zinc-200 hover:text-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
            title={listLabels.addLocation}
            aria-label={listLabels.addLocation}
          >
            {listLabels.add}
          </button>
        </div>
      ) : null}
      {!collapsed ? (
        <div
          ref={setNodeRef}
          className={`mt-2 min-h-[88px] space-y-1.5 rounded-xl p-2 transition ${
            isOver ? 'bg-[var(--sm-accent)]/8 ring-2 ring-[var(--sm-accent)]/35' : 'bg-zinc-50/90'
          }`}
        >
          <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
            {list.items.map((item) => (
              <SortableListItem
                key={item.id}
                item={item}
                location={locationById.get(item.location_id)}
                listLabels={listLabels}
                onSelectLocation={onSelectLocation}
                onRemoveFromList={onRemoveFromList}
              />
            ))}
          </SortableContext>
          {!list.items.length ? (
            <p className="py-6 text-center text-xs leading-relaxed text-zinc-500">{listLabels.dropHere}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export default function Sidebar({
  ownLocations,
  savedLocations,
  savedLocationIds,
  locationLists = [],
  locationById,
  activeListId,
  onSelectList,
  listsNotice,
  onDismissListsNotice,
  onCreateLocationList,
  onRenameLocationList,
  onDeleteLocationList,
  onAddLocationToList,
  onRemoveLocationFromList,
  onReorderListItems,
  onMoveListItemToList,
  onSelectLocation,
  onToggleSave,
  onEditLocation,
  onDeleteLocation,
}) {
  const { t } = useI18n()
  const byId = locationById instanceof globalThis.Map ? locationById : new globalThis.Map()
  const allLocations = Array.from(byId.values())
  const rowLabels = {
    edit: t('sidebar.edit'),
    editLocation: t('sidebar.editLocation'),
    delete: t('sidebar.delete'),
    deleteLocation: t('sidebar.deleteLocation'),
    save: t('sidebar.save'),
    saved: t('sidebar.saved'),
    saveLocation: t('sidebar.saveLocation'),
    unsaveLocation: t('sidebar.unsaveLocation'),
    dragHandle: t('lists.dragHandle'),
  }
  const listLabels = {
    dropHere: t('lists.dropHere'),
    removeFromList: t('lists.removeFromList'),
    deleteList: t('lists.deleteList'),
    dragHandle: t('lists.dragHandle'),
    renameList: t('lists.renameList'),
    missingLocation: t('lists.missingLocation'),
    save: t('sidebar.save'),
    saveList: t('lists.saveList'),
    expandList: t('lists.expandList'),
    collapseList: t('lists.collapseList'),
    addLocation: t('lists.addLocation'),
    pickLocation: t('lists.pickLocation'),
    add: t('form.add'),
  }

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  function handleDragEnd(event) {
    const { active, over } = event
    if (!over) return
    const a = active.data.current
    const o = over.data.current

    if (a?.type === 'sidebar-location' && o?.type === 'list-drop') {
      onAddLocationToList?.(o.listId, a.locationId)
      return
    }

    if (a?.type === 'list-item' && o?.type === 'list-drop') {
      if (a.listId !== o.listId) {
        onMoveListItemToList?.(a.itemId, a.listId, o.listId, a.locationId)
        return
      }
      const list = locationLists.find((l) => l.id === a.listId)
      if (!list?.items?.length) return
      const ids = list.items.map((i) => i.id).filter((id) => id !== a.itemId)
      ids.push(a.itemId)
      onReorderListItems?.(a.listId, ids)
      return
    }

    if (a?.type === 'list-item' && o?.type === 'list-item' && a.listId === o.listId) {
      const list = locationLists.find((l) => l.id === a.listId)
      if (!list) return
      const rowIds = list.items.map((i) => i.id)
      const oldIndex = rowIds.indexOf(a.itemId)
      const newIndex = rowIds.indexOf(o.itemId)
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return
      const next = arrayMove(rowIds, oldIndex, newIndex)
      onReorderListItems?.(a.listId, next)
    }
  }

  return (
    <aside className="flex h-full min-h-0 w-full flex-col border-r border-zinc-200/80 bg-[#f4f4f5]">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 border-b border-zinc-200/80 bg-white/90 px-4 py-3 backdrop-blur-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-zinc-500">{t('sidebar.yourPlaces')}</div>
              <div className="mt-0.5 text-[13px] text-zinc-600">{t('sidebar.tapMapHint')}</div>
            </div>
            <div className="shrink-0 pt-0.5">
              <LanguageSwitcher />
            </div>
          </div>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overflow-x-hidden p-4">
            {listsNotice ? (
              <div className="flex gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-950 ring-1 ring-amber-200/90">
                <p className="min-w-0 flex-1 leading-relaxed">{listsNotice}</p>
                <button
                  type="button"
                  onClick={() => onDismissListsNotice?.()}
                  className="shrink-0 font-medium text-amber-900 underline-offset-2 hover:underline"
                >
                  {t('lists.dismissNotice')}
                </button>
              </div>
            ) : null}
            <Section title={t('lists.title')}>
              <div className="space-y-2">
                {locationLists.map((list) => (
                  <ListGroupCard
                    key={list.id}
                    list={list}
                    locationById={byId}
                    allLocations={allLocations}
                    active={activeListId === list.id}
                    listLabels={listLabels}
                    onSelectList={onSelectList}
                    onSelectLocation={onSelectLocation}
                    onRemoveFromList={onRemoveLocationFromList}
                    onDeleteList={onDeleteLocationList}
                    onRenameList={onRenameLocationList}
                    onAddToList={onAddLocationToList}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => onCreateLocationList?.()}
                  className="w-full rounded-2xl border border-dashed border-zinc-300 bg-white/80 py-2.5 text-sm font-medium text-zinc-500 transition hover:border-zinc-400 hover:bg-white hover:text-zinc-700"
                >
                  + {t('lists.newList')}
                </button>
                <p className="text-[11px] leading-relaxed text-zinc-500">{t('lists.emptyLibraryHint')}</p>
              </div>
            </Section>

            <Section title={t('sidebar.savedLocations')}>
              <div className="space-y-2">
                {savedLocations.length ? (
                  savedLocations.map((loc) => (
                    <DraggableLibraryLocation
                      key={`saved-${loc.id}`}
                      loc={loc}
                      isSaved
                      labels={rowLabels}
                      onToggleSave={onToggleSave}
                      onClick={() => onSelectLocation?.(loc)}
                      canEdit
                      canDelete={ownLocations.some((o) => o.id === loc.id)}
                      onEdit={onEditLocation}
                      onDelete={onDeleteLocation}
                    />
                  ))
                ) : (
                  <div className="rounded-2xl bg-white/90 px-4 py-3 text-sm text-zinc-500 shadow-sm ring-1 ring-zinc-200/70">
                    {t('sidebar.noSavedYet')}
                  </div>
                )}
              </div>
            </Section>

            <Section title={t('sidebar.myLocations')}>
              <div className="space-y-2">
                {ownLocations.length ? (
                  ownLocations.map((loc) => (
                    <DraggableLibraryLocation
                      key={`own-${loc.id}`}
                      loc={loc}
                      isSaved={savedLocationIds.has(loc.id)}
                      labels={rowLabels}
                      onToggleSave={onToggleSave}
                      onClick={() => onSelectLocation?.(loc)}
                      canEdit
                      canDelete
                      onEdit={onEditLocation}
                      onDelete={onDeleteLocation}
                    />
                  ))
                ) : (
                  <div className="rounded-2xl bg-white/90 px-4 py-3 text-sm text-zinc-500 shadow-sm ring-1 ring-zinc-200/70">
                    {t('sidebar.noOwnYet')}
                  </div>
                )}
              </div>
            </Section>
            </div>
          </div>
        </DndContext>
      </div>
    </aside>
  )
}
