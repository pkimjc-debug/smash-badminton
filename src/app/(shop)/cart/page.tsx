'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCartStore } from '@/store/cartStore'
import Button from '@/components/ui/Button'

function formatPrice(price: number) {
  return price.toLocaleString('ko-KR') + '원'
}

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice } = useCartStore()

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-xl font-semibold text-gray-900">장바구니가 비어있습니다</h2>
        <p className="mt-2 text-gray-500">마음에 드는 상품을 담아보세요.</p>
        <Link href="/products">
          <Button className="mt-8">쇼핑 시작하기</Button>
        </Link>
      </div>
    )
  }

  const shipping = totalPrice() >= 50000 ? 0 : 3000
  const total = totalPrice() + shipping

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">장바구니</h1>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
        {/* 상품 목록 */}
        <div className="flex-1 space-y-4">
          {items.map(({ product, quantity }) => {
            const price = product.discount_price ?? product.price
            return (
              <div key={product.id} className="flex gap-4 rounded-xl border border-gray-100 bg-white p-4">
                <Link href={`/products/${product.id}`} className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  {product.images?.[0] ? (
                    <Image src={product.images[0]} alt={product.name} fill className="object-cover" sizes="80px" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-2xl">🏸</div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between">
                    <Link href={`/products/${product.id}`} className="text-sm font-medium text-gray-900 hover:underline line-clamp-2">
                      {product.name}
                    </Link>
                    <button
                      onClick={() => removeItem(product.id)}
                      className="ml-2 text-gray-400 hover:text-gray-600"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-gray-200">
                      <button
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        className="flex h-7 w-7 items-center justify-center text-sm text-gray-500 hover:text-gray-900"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm">{quantity}</span>
                      <button
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        disabled={quantity >= product.stock}
                        className="flex h-7 w-7 items-center justify-center text-sm text-gray-500 hover:text-gray-900 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-semibold text-gray-900">{formatPrice(price * quantity)}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* 주문 요약 */}
        <div className="w-full lg:w-72">
          <div className="rounded-xl border border-gray-100 bg-white p-5">
            <h3 className="font-semibold text-gray-900 mb-4">주문 요약</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>상품금액</span>
                <span>{formatPrice(totalPrice())}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>배송비</span>
                <span>{shipping === 0 ? <span className="text-green-600">무료</span> : formatPrice(shipping)}</span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-gray-400">{formatPrice(50000 - totalPrice())} 더 구매 시 무료배송</p>
              )}
            </div>
            <div className="mt-4 border-t border-gray-100 pt-4 flex justify-between font-bold text-gray-900">
              <span>총 결제금액</span>
              <span>{formatPrice(total)}</span>
            </div>
            <Link href="/checkout">
              <Button size="lg" className="mt-4 w-full">주문하기</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
