'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Product } from '@/types'
import { useCartStore } from '@/store/cartStore'

interface ProductCardProps {
  product: Product
}

function formatPrice(price: number) {
  return price.toLocaleString('ko-KR') + '원'
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem)
  const discountRate = product.discount_price
    ? Math.round((1 - product.discount_price / product.price) * 100)
    : 0

  return (
    <div className="group flex flex-col">
      <Link href={`/products/${product.id}`} className="relative aspect-square overflow-hidden rounded-xl bg-gray-100">
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">🏸</div>
        )}
        {discountRate > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-gray-900 px-2 py-0.5 text-xs font-bold text-white">
            -{discountRate}%
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40">
            <span className="rounded-lg bg-white/90 px-3 py-1 text-xs font-semibold text-gray-700">품절</span>
          </div>
        )}
      </Link>

      <div className="mt-3 flex flex-col gap-1">
        {product.brand && (
          <span className="text-xs text-gray-400">{product.brand}</span>
        )}
        <Link href={`/products/${product.id}`} className="text-sm font-medium text-gray-900 line-clamp-2 hover:underline">
          {product.name}
        </Link>
        <div className="flex items-baseline gap-2">
          {product.discount_price ? (
            <>
              <span className="font-bold text-gray-900">{formatPrice(product.discount_price)}</span>
              <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
            </>
          ) : (
            <span className="font-bold text-gray-900">{formatPrice(product.price)}</span>
          )}
        </div>
      </div>

      <button
        onClick={() => addItem(product)}
        disabled={product.stock === 0}
        className="mt-3 rounded-lg border border-gray-200 py-2 text-xs font-medium text-gray-700 transition-colors hover:border-gray-900 hover:bg-gray-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {product.stock === 0 ? '품절' : '장바구니 담기'}
      </button>
    </div>
  )
}
