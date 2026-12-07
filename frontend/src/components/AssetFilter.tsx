import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import type { Asset, AssetId } from '../types/booking'
import { AssetImage } from './AssetImage'

interface Props {
  assets: Asset[]
  resourceName: string
  visibleIds: AssetId[]
  onToggle: (id: AssetId) => void
}

/** Multi-select dropdown that filters which assets appear on the calendar. */
export function AssetFilter({ assets, resourceName, visibleIds, onToggle }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const label =
    visibleIds.length === assets.length
      ? `All assets · ${assets.length}`
      : `${visibleIds.length} of ${assets.length} assets`

  return (
    <div className="asset-filter" ref={rootRef}>
      <button
        type="button"
        className="asset-filter-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="asset-filter-label">Assets</span>
        <span>{label}</span>
        <ChevronDown size={14} aria-hidden />
      </button>

      {open && (
        <ul className="asset-filter-menu" role="listbox" aria-multiselectable="true" aria-label="Filter assets">
          {assets.map((asset) => {
            const selected = visibleIds.includes(asset.id)

            return (
              <li key={asset.id} role="option" aria-selected={selected}>
                <button
                  type="button"
                  className="asset-option"
                  style={{ '--asset-color': asset.color } as CSSProperties}
                  onClick={() => onToggle(asset.id)}
                >
                  <span className={`asset-check${selected ? ' checked' : ''}`}>
                    {selected && <Check size={12} strokeWidth={3} aria-hidden />}
                  </span>
                  <AssetImage asset={asset} width={48} fallbackName={resourceName} />
                  <span className="asset-option-text">
                    <span className="asset-model">{asset.modelName}</span>
                    <span className="asset-tag">{asset.assetTag}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
