import type { Resource, ResourceId } from '../types/booking'
import { ResourceIcon } from './ResourceIcon'

interface Props {
  resources: Resource[]
  selectedId: ResourceId | null
  onSelect: (id: ResourceId) => void
}

export function ResourceSelector({ resources, selectedId, onSelect }: Props) {
  return (
    <div className="tabs" role="group" aria-label="Resources">
      {resources.map((resource) => {
        const isSelected = resource.id === selectedId

        return (
          <button
            key={resource.id}
            type="button"
            aria-pressed={isSelected}
            className={`tab${isSelected ? ' selected' : ''}`}
            onClick={() => onSelect(resource.id)}
          >
            <ResourceIcon name={resource.name} size={18} />
            {resource.name}
          </button>
        )
      })}
    </div>
  )
}