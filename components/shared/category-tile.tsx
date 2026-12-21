import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { PhotoPlaceholder } from '@/components/shared/photo-placeholder'

type Category = 'poultry' | 'fish' | 'eggs'

const categoryLabels: Record<Category, string> = {
  poultry: 'Poultry',
  fish: 'Fish',
  eggs: 'Eggs',
}

export function CategoryTile({ category, description, className = '' }: {
  category: Category
  description: string
  className?: string
}) {
  return (
    <Link href={`/shop/${category}`} className={`category-tile ${className}`}>
      <PhotoPlaceholder kind={category} label={`${categoryLabels[category]} photo coming soon`} />
      <div className="category-tile-caption">
        <div>
          <p>{description}</p>
          <h3>{categoryLabels[category]}</h3>
        </div>
        <span className="round-link" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </div>
    </Link>
  )
}
