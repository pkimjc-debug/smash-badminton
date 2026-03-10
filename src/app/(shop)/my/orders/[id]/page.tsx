import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import Badge from '@/components/ui/Badge'

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'info' | 'danger' }> = {
  pending: { label: '결제대기', variant: 'warning' },
  paid: { label: '결제완료', variant: 'success' },
  shipping: { label: '배송중', variant: 'info' },
  delivered: { label: '배송완료', variant: 'default' },
  cancelled: { label: '취소됨', variant: 'danger' },
}

function formatPrice(price: number) {
  return price.toLocaleString('ko-KR') + '원'
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: order } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!order) notFound()

  const status = statusMap[order.status] ?? { label: order.status, variant: 'default' as const }
  const address = order.shipping_address as { zipcode: string; address: string; detail: string } | null

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/my/orders" className="mb-6 inline-flex items-center text-sm text-gray-500 hover:text-gray-900">
        ← 주문 내역
      </Link>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">주문 상세</h1>
        <Badge variant={status.variant}>{status.label}</Badge>
      </div>

      {/* 주문 상품 */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 space-y-4">
        <h2 className="font-semibold text-gray-900">주문 상품</h2>
        {order.order_items?.map((item: { id: string; product_name: string | null; product_image: string | null; quantity: number; price: number }) => (
          <div key={item.id} className="flex gap-4">
            <div className="relative h-16 w-16 overflow-hidden rounded-lg bg-gray-100 flex-shrink-0">
              {item.product_image ? (
                <Image src={item.product_image} alt={item.product_name ?? ''} fill className="object-cover" sizes="64px" />
              ) : (
                <div className="flex h-full items-center justify-center text-xl">🏸</div>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-center">
              <p className="text-sm font-medium text-gray-900">{item.product_name}</p>
              <p className="text-sm text-gray-500">{item.quantity}개 × {formatPrice(item.price)}</p>
            </div>
            <p className="font-semibold text-gray-900 self-center">{formatPrice(item.price * item.quantity)}</p>
          </div>
        ))}
      </div>

      {/* 배송지 */}
      {address && (
        <div className="mt-4 rounded-xl border border-gray-100 bg-white p-5">
          <h2 className="font-semibold text-gray-900 mb-3">배송 정보</h2>
          <div className="text-sm text-gray-600 space-y-1">
            <p><span className="text-gray-400">받는 분:</span> {order.recipient_name}</p>
            <p><span className="text-gray-400">연락처:</span> {order.recipient_phone}</p>
            <p><span className="text-gray-400">주소:</span> {address.address} {address.detail}</p>
          </div>
        </div>
      )}

      {/* 결제 금액 */}
      <div className="mt-4 rounded-xl border border-gray-100 bg-white p-5">
        <h2 className="font-semibold text-gray-900 mb-3">결제 정보</h2>
        <div className="text-sm space-y-2">
          {order.payment_method && (
            <div className="flex justify-between text-gray-600">
              <span>결제 수단</span><span>{order.payment_method}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-gray-900 border-t border-gray-100 pt-2 mt-2">
            <span>총 결제금액</span><span>{formatPrice(order.total_amount)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
