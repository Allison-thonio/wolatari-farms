import { Bird, Camera, Egg, Fish } from 'lucide-react'

type PhotoPlaceholderProps = {
  kind?: 'farm' | 'poultry' | 'fish' | 'eggs'
  label?: string
  className?: string
}

const categoryIcons = {
  poultry: Bird,
  fish: Fish,
  eggs: Egg,
}

export function PhotoPlaceholder({
  kind = 'farm',
  label = 'Farm photo coming soon',
  className = '',
}: PhotoPlaceholderProps) {
  const Icon = kind === 'farm' ? Camera : categoryIcons[kind]

  return (
    <div className={`photo-placeholder photo-placeholder-${kind} ${className}`} role="img" aria-label={label}>
      <div className="photo-placeholder-mark" aria-hidden="true">
        <Icon size={kind === 'farm' ? 36 : 30} strokeWidth={1.35} />
      </div>
      <span className="photo-placeholder-label">{label}</span>
    </div>
  )
}
