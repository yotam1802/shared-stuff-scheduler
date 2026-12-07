import { useCallback, useEffect, useState } from 'react'
import { bookingApi } from '../services/bookingApi'
import type { Asset, AssetId, Resource, ResourceId } from '../types/booking'

/** Loads resources and their assets, and manages resource selection and the asset filter. */
export function useResources() {
  const [resources, setResources] = useState<Resource[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<ResourceId | null>(null)
  // Assets are visible unless hidden, so the filter persists across tabs.
  const [hiddenAssetIds, setHiddenAssetIds] = useState<Set<AssetId>>(new Set())

  // Keep the fetch function stable so the effect doesn't rerun on every render.
  const fetchResources = useCallback(async () => {
    try {
      const [resourceData, assetData] = await Promise.all([
        bookingApi.getResources(),
        bookingApi.getAssets(),
      ])
      setResources(resourceData)
      setAssets(assetData)
      setError(null)
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Could not load resources.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Fetch resources on initial mount.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- State updates occur after await.
    fetchResources()
  }, [fetchResources])

  // Reset loading and error states before retrying.
  function reload() {
    setIsLoading(true)
    setError(null)
    return fetchResources()
  }

  // Fall back to the first resource if the selection is missing or invalid.
  const selectedResource =
    resources.find((resource) => resource.id === selectedId) ?? resources[0]

  const selectedAssets = assets.filter(
    (asset) => asset.resourceId === selectedResource?.id,
  )
  const visibleAssets = selectedAssets.filter((asset) => !hiddenAssetIds.has(asset.id))

  // Toggle an asset's visibility, always keeping at least one asset visible.
  function toggleAsset(id: AssetId) {
    setHiddenAssetIds((hidden) => {
      const next = new Set(hidden)

      if (next.has(id)) {
        next.delete(id)
      } else if (visibleAssets.length > 1) {
        next.add(id)
      }

      return next
    })
  }

  function showAsset(id: AssetId) {
    setHiddenAssetIds((hidden) => {
      if (!hidden.has(id)) return hidden

      const next = new Set(hidden)
      next.delete(id)
      return next
    })
  }

  return {
    items: resources,
    allAssets: assets,
    assets: selectedAssets,
    visibleAssets,
    isLoading,
    error,
    reload,
    selectedResource,
    selectedResourceId: selectedResource?.id ?? null,
    selectResource: setSelectedId,
    toggleAsset,
    showAsset,
  }
}
