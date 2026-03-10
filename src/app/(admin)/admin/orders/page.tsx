'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Order, OrderStatus } from '@/types'
import Badge from '@/components/ui/Badge'

const statusMap: Record<OrderStatus, { label: string; variant: 'default' | 'success' | 'warning' | 'info' | 'danger' }> = {
  pending: { label: '결제대기', variant: 'warning' },
  paid: { label: '결제완료', variant: 'success' },
  shipping: { label: '배송중', variant: 'info' },
  delivered: { label: '배송완료', variant: 'default' },
  cancelled: { label: '취소됨', variant: 'danger' },
}

const statusOptions: OrderStatus[] = ['pending', 'paid', 'shipping', 'delivered', 'cancelled']

function formatPrice(price: number) {
  return price.toLocaleString('ko-KR') + '원'
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders(data ?? [])
        setLoading(false)
      })
  }, [])

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    setUpdating(orderId)
    const supabase = createClient()
    await supabase.from('orders').update({ status }).eq('id', orderId)
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status } : o))
    setUpdating(null)
  }

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">주문 관리</h1>

      <div className="rounded-xl border border-gray-100 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100 bg-gray-50">
            <tr className="text-left text-gray-500">
              <th className="px-4 py-3 font-medium">주문 ID</th>
              <th className="px-4 py-3 font-medium">금액</th>
              <th className="px-4 py-3 font-medium">수령인</th>
              <th className="px-4 py-3 font-medium">상태</th>
              <th className="px-4 py-3 font-medium">날짜</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-400">로딩 중...</td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-400">주문이 없습니다.</td>
              </tr>
            ) : (
              orders.map((order) => {
                const status = statusMap[order.status] ?? { label: order.status, variant: 'default' as const }
                return (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{order.id.slice(0, 8)}...</td>
                    <td className="px-4 py-3 font-medium">{formatPrice(order.total_amount)}</td>
                    <td className="px-4 py-3 text-gray-700">{order.recipient_name ?? '-'}</td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        disabled={updating === order.id}
                        onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                        className="rounded-lg border border-gray-200 px-2 py-1 text-xs outline-none focus:border-gray-900"
                      >
                        {statusOptions.map((s) => (
                          <option key={s} value={s}>{statusMap[s].label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(order.created_at).toLocaleDateString('ko-KR')}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
