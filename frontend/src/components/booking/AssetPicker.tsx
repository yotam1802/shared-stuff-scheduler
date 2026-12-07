import { useState, type CSSProperties } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import type { Asset, AssetId } from '../../types/booking'
import { AssetImage } from '../AssetImage'

interface Props {
  assets: Asset[]
  resourceName: string
  selectedId: AssetId
  bookedIds: Set<AssetId> // Assets already reserved for the chosen time
  onChange: (id: AssetId) => void
}

/** Compact single-select asset picker that expands inline. */
export function AssetPicker({ assets, resourceName, selectedId, bookedIds, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const selected = assets.find((asset) => asset.id === selectedId)

  if (!selected) return null

  return (
    <div className="asset-picker">
      <button
        type="button"
        className="asset-picker-trigger"
        aria-expanded={open}
        aria-label={`Asset: ${selected.modelName} ${selected.assetTag}. Change asset`}
        onClick={() => setOpen((o) => !o)}
      >
        <AssetImage asset={selected} width={64} fallbackName={resourceName} />
        <span className="asset-option-text">
          <span className="asset-model">{selected.modelName}</span>
          <span className="asset-tag">{selected.assetTag}</span>
        </span>
        {open ? <ChevronDown size={16} aria-hidden /> : <ChevronRight size={16} aria-hidden />}
      </button>

      {open && (
        <div className="asset-picker-list" role="radiogroup" aria-label="Asset">
          {assets.map((asset) => {
            const isBooked = bookedIds.has(asset.id)

            return (
              <button
                key={asset.id}
                type="button"
                role="radio"
                aria-checked={asset.id === selectedId}
                className="asset-option"
                style={{ '--asset-color': asset.color } as CSSProperties}
                onClick={() => {
                  onChange(asset.id)
                  setOpen(false)
                }}
              >
                <span className="asset-dot" aria-hidden />
                <span className="asset-option-text">
                  <span className="asset-model">{asset.modelName}</span>
                  <span className="asset-tag">{asset.assetTag}</span>
                </span>
                <span className={`asset-status${isBooked ? ' booked' : ''}`}>
                  {isBooked ? 'Booked' : 'Available'}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
