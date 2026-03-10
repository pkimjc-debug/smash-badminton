import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Order } from '@/types'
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

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: orders } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const list: Order[] = orders ?? []

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">주문 내역</h1>

      {list.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-24 text-center">
          <p className="text-gray-400">주문 내역이 없습니다.</p>
          <Link href="/products" className="mt-4 text-sm font-medium text-gray-900 hover:underline">
            쇼핑 시작하기
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((order) => {
            const status = statusMap[order.status] ?? { label: order.status, variant: 'default' as const }
            return (
              <Link
                key={order.id}
                href={`/my/orders/${order.id}`}
                className="block rounded-xl border border-gray-100 bg-white p-5 transition-colors hover:border-gray-300"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400">{formatDate(order.created_at)}</p>
                    <p className="mt-1 text-sm font-medium text-gray-700 font-mono">
                      {order.id.slice(0, 8)}...
                    </p>
                  </div>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    {order.order_items?.length ?? 0}개 상품
                  </p>
                  <p className="font-bold text-gray-900">{formatPrice(order.total_amount)}</p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
