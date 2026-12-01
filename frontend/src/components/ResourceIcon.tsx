import { Box, Car, Projector, SatelliteDish, type LucideIcon } from 'lucide-react'

const ICONS: Partial<Record<string, LucideIcon>> = {
  'company vehicle': Car,
  'portable projector': Projector,
  'starlink mobile unit': SatelliteDish,
}

interface Props {
  name: string
  size: number
}

export function ResourceIcon({ name, size }: Props) {
  const Icon = ICONS[name.toLowerCase()] ?? Box

  return <Icon size={size} strokeWidth={1.75} aria-hidden />
}