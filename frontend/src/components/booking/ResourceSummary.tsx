import type { ReactNode } from 'react'
import { ResourceIcon } from '../ResourceIcon'

interface Props {
  resourceName: string
  children: ReactNode
}

export function ResourceSummary({ resourceName, children }: Props) {
  return (
    <div className="summary">
      <span className="summary-icon">
        <ResourceIcon name={resourceName} size={22} />
      </span>

      <div className="summary-text">
        <p className="summary-title">{resourceName}</p>
        {children}
      </div>
    </div>
  )
}