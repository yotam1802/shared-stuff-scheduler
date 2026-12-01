import { useCallback, useEffect, useState } from 'react'
import { bookingApi } from '../services/bookingApi'
import type { Resource, ResourceId } from '../types/booking'

/** Loads available resources and manages resource selection. */
export function useResources() {
  const [resources, setResources] = useState<Resource[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<ResourceId | null>(null)

  // Keep the fetch function stable so the effect doesn't rerun on every render.
  const fetchResources = useCallback(async () => {
    try {
      const data = await bookingApi.getResources()
      setResources(data)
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

  return {
    items: resources,
    isLoading,
    error,
    reload,
    selectedResource,
    selectedResourceId: selectedResource?.id ?? null,
    selectResource: setSelectedId,
  }
}