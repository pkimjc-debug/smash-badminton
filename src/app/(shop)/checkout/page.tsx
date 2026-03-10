'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { loadTossPayments } from '@tosspayments/tosspayments-sdk'
import { useCartStore } from '@/store/cartStore'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

function formatPrice(price: number) {
  return price.toLocaleString('ko-KR') + '원'
}

export default function CheckoutPage() {
  const router = useRouter()
  const { items, totalPrice } = useCartStore()

  const [form, setForm] = useState({
    name: '',
    phone: '',
    zipcode: '',
    address: '',
    addressDetail: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [widgetReady, setWidgetReady] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const widgetsRef = useRef<any>(null)

  const shipping = totalPrice() >= 50000 ? 0 : 3000
  const total = totalPrice() + shipping

  // 결제위젯 초기화
  useEffect(() => {
    if (items.length === 0) return

    let cancelled = false

    async function initWidget() {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (cancelled) return

        const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!
        const tossPayments = await loadTossPayments(clientKey)
        if (cancelled) return

        // 회원: customerKey로 초기화 / 비회원: ANONYMOUS
        const { ANONYMOUS } = await import('@tosspayments/tosspayments-sdk')
        const customerKey = user?.id ?? ANONYMOUS
        const widgets = tossPayments.widgets({ customerKey })

        await widgets.setAmount({ currency: 'KRW', value: total })
        if (cancelled) return

        await Promise.all([
          widgets.renderPaymentMethods({ selector: '#toss-payment-method', variantKey: 'DEFAULT' }),
          widgets.renderAgreement({ selector: '#toss-agreement', variantKey: 'AGREEMENT' }),
        ])

        if (!cancelled) {
          widgetsRef.current = widgets
          setWidgetReady(true)
        }
      } catch (err) {
        if (!cancelled) {
          console.error('결제위젯 초기화 실패:', err)
          setError('결제 모듈을 불러오지 못했습니다. 새로고침 후 다시 시도해주세요.')
        }
      }
    }

    initWidget()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!form.name || !form.phone || !form.address) {
      setError('배송 정보를 모두 입력해주세요.')
      return
    }

    if (!widgetsRef.current) {
      setError('결제 모듈이 아직 준비 중입니다. 잠시 후 다시 시도해주세요.')
      return
    }

    setLoading(true)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login?redirectTo=/checkout')
        return
      }

      // 주문 생성 (pending 상태)
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          status: 'pending',
          total_amount: total,
          recipient_name: form.name,
          recipient_phone: form.phone,
          shipping_address: {
            zipcode: form.zipcode,
            address: form.address,
            detail: form.addressDetail,
          },
        })
        .select()
        .single()

      if (orderError || !order) throw new Error('주문 생성 실패')

      // 주문 상품 저장
      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.discount_price ?? item.product.price,
        product_name: item.product.name,
        product_image: item.product.images?.[0] ?? null,
      }))

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
      if (itemsError) throw new Error('주문 상품 저장 실패')

      // 토스페이먼츠 결제 요청
      await widgetsRef.current.requestPayment({
        orderId: order.id,
        orderName: items.length === 1
          ? items[0].product.name
          : `${items[0].product.name} 외 ${items.length - 1}건`,
        customerName: form.name,
        customerMobilePhone: form.phone.replace(/-/g, ''),
        successUrl: `${window.location.origin}/checkout/success`,
        failUrl: `${window.location.origin}/checkout?error=payment_failed`,
      })
      // requestPayment 이후엔 페이지가 리다이렉트됨
    } catch (err) {
      const message = err instanceof Error ? err.message : '결제 처리 중 오류가 발생했습니다.'
      setError(message)
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="text-gray-500">장바구니가 비어있습니다.</p>
        <Button onClick={() => router.push('/products')} className="mt-4">쇼핑 계속하기</Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">주문/결제</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-8 lg:flex-row lg:items-start">
        {/* 왼쪽: 배송 정보 + 결제 UI */}
        <div className="flex-1 space-y-4">
          {/* 배송 정보 */}
          <div className="rounded-xl border border-gray-100 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">배송 정보</h2>
            <div className="space-y-3">
              <Input label="받는 분" name="name" id="name" placeholder="홍길동" value={form.name} onChange={handleChange} required />
              <Input label="연락처" name="phone" id="phone" placeholder="010-0000-0000" value={form.phone} onChange={handleChange} required />
              <Input label="우편번호" name="zipcode" id="zipcode" placeholder="12345" value={form.zipcode} onChange={handleChange} />
              <Input label="주소" name="address" id="address" placeholder="도로명 주소" value={form.address} onChange={handleChange} required />
              <Input label="상세 주소" name="addressDetail" id="addressDetail" placeholder="아파트, 동/호수 등" value={form.addressDetail} onChange={handleChange} />
            </div>
          </div>

          {/* 주문 상품 요약 */}
          <div className="rounded-xl border border-gray-100 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">주문 상품</h2>
            <div className="space-y-3">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex justify-between text-sm">
                  <span className="mr-2 flex-1 line-clamp-1 text-gray-700">{product.name} × {quantity}</span>
                  <span className="whitespace-nowrap font-medium text-gray-900">
                    {formatPrice((product.discount_price ?? product.price) * quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 결제 수단 위젯 */}
          <div className="rounded-xl border border-gray-100 bg-white p-6">
            <h2 className="mb-4 font-semibold text-gray-900">결제 수단</h2>
            {!widgetReady && !error && (
              <div className="flex items-center justify-center py-12">
                <div className="h-6 w-6 animate-spin rounded-full border-4 border-gray-200 border-t-gray-600" />
                <span className="ml-3 text-sm text-gray-400">결제 모듈 로딩 중...</span>
              </div>
            )}
            <div id="toss-payment-method" />
            <div id="toss-agreement" className="mt-2" />
          </div>
        </div>

        {/* 오른쪽: 결제 금액 요약 */}
        <div className="w-full lg:w-72">
          <div className="sticky top-4 rounded-xl border border-gray-100 bg-white p-5">
            <h3 className="mb-4 font-semibold text-gray-900">결제 금액</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>상품금액</span>
                <span>{formatPrice(totalPrice())}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>배송비</span>
                <span>
                  {shipping === 0
                    ? <span className="text-green-600">무료</span>
                    : formatPrice(shipping)}
                </span>
              </div>
            </div>
            <div className="mt-4 flex justify-between border-t border-gray-100 pt-4 font-bold text-gray-900">
              <span>총 결제금액</span>
              <span>{formatPrice(total)}</span>
            </div>

            {error && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>
            )}

            <Button
              type="submit"
              size="lg"
              loading={loading}
              disabled={!widgetReady || loading}
              className="mt-4 w-full"
            >
              {formatPrice(total)} 결제하기
            </Button>
            <p className="mt-2 text-center text-xs text-gray-400">토스페이먼츠로 안전하게 결제됩니다</p>
          </div>
        </div>
      </form>
    </div>
  )
}
