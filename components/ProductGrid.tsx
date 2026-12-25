import type { ProductItem } from '@/content/types'

export default function ProductGrid({ products }: { products: ProductItem[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const image = (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-16 w-auto max-w-full object-contain"
          />
        )

        return (
          <li
            key={product.name}
            className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-6"
          >
            {product.linkUrl ? (
              <a href={product.linkUrl} target="_blank" rel="noopener noreferrer">
                {image}
              </a>
            ) : (
              image
            )}
            <p className="mt-3 text-sm font-medium text-slate-700">{product.name}</p>
          </li>
        )
      })}
    </ul>
  )
}
