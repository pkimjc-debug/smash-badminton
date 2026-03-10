'use client'

import { use, useEffect, useState } from 'react'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Product } from '@/types'
import { useCartStore } from '@/store/cartStore'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

function formatPrice(price: number) {
  return price.toLocaleString('ko-KR') + '원'
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const addItem = useCartStore((s) => s.addItem)

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        setProduct(data)
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-2xl bg-gray-200" />
          <div className="flex flex-col gap-4">
            <div className="h-6 w-1/3 animate-pulse rounded bg-gray-200" />
            <div className="h-8 w-2/3 animate-pulse rounded bg-gray-200" />
            <div className="h-10 w-1/4 animate-pulse rounded bg-gray-200" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) notFound()

  const discountRate = product.discount_price
    ? Math.round((1 - product.discount_price / product.price) * 100)
    : 0

  const handleAddToCart = () => {
    addItem(product, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
        {/* 이미지 */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100">
            {product.images?.[selectedImage] ? (
              <Image
                src={product.images[selectedImage]}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-8xl">🏸</div>
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative h-16 w-16 overflow-hidden rounded-lg border-2 transition-colors ${
                    selectedImage === i ? 'border-gray-900' : 'border-transparent'
                  }`}
                >
                  <Image src={img} alt={`${product.name} ${i + 1}`} fill className="object-cover" sizes="64px" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 상품 정보 */}
        <div className="flex flex-col">
          {product.brand && (
            <span className="text-sm font-medium text-gray-400">{product.brand}</span>
          )}
          <h1 className="mt-1 text-2xl font-bold text-gray-900">{product.name}</h1>

          {/* 가격 */}
          <div className="mt-4 flex items-baseline gap-3">
            {product.discount_price ? (
              <>
                <span className="text-3xl font-bold text-gray-900">{formatPrice(product.discount_price)}</span>
                <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                <Badge variant="danger">-{discountRate}%</Badge>
              </>
            ) : (
              <span className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</span>
            )}
          </div>

          {/* 재고 */}
          <div className="mt-3">
            {product.stock > 0 ? (
              <span className="text-sm text-green-600">재고 {product.stock}개</span>
            ) : (
              <span className="text-sm text-red-500">품절</span>
            )}
          </div>

          {/* 설명 */}
          {product.description && (
            <p className="mt-6 text-sm leading-relaxed text-gray-600">{product.description}</p>
          )}

          {/* 수량 + 장바구니 */}
          <div className="mt-8 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">수량</span>
              <div className="flex items-center rounded-lg border border-gray-200">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="flex h-9 w-9 items-center justify-center text-gray-500 hover:text-gray-900"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                  className="flex h-9 w-9 items-center justify-center text-gray-500 hover:text-gray-900 disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {added ? '✓ 담았습니다!' : product.stock === 0 ? '품절' : '장바구니 담기'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
