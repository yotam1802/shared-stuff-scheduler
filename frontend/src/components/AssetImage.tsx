import { useState } from 'react'
import { assetImageUrl } from '../services/bookingApi'
import type { Asset } from '../types/booking'
import { ResourceIcon } from './ResourceIcon'

interface Props {
  asset: Asset
  width?: number
  fallbackName?: string // Resource name used to pick the fallback icon
}

/** Small asset thumbnail that falls back to a generic icon if the image fails to load. */
export function AssetImage({ asset, width = 64, fallbackName = '' }: Props) {
  const [failed, setFailed] = useState(false)
  const style = { width, height: width * 0.625 }

  if (failed) {
    return (
      <span className="asset-image asset-image-fallback" style={style}>
        <ResourceIcon name={fallbackName} size={Math.round(width / 3)} />
      </span>
    )
  }

  return (
    <img
      className="asset-image"
      style={style}
      src={assetImageUrl(asset.imageUrl)}
      alt=""
      onError={() => setFailed(true)}
    />
  )
}
