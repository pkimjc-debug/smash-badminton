import { createClient } from '@/lib/supabase/server'

function formatPrice(price: number) {
  return price.toLocaleString('ko-KR') + '원'
}

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [
    { count: productCount },
    { count: orderCount },
    { data: recentOrders },
    { data: paidOrders },
  ] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(5),
    supabase.from('orders').select('total_amount').eq('status', 'paid'),
  ])

  const totalRevenue = paidOrders?.reduce((sum, o) => sum + o.total_amount, 0) ?? 0

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-gray-900">대시보드</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
        <div className="rounded-xl border border-gray-100 bg-white p-6">
          <p className="text-sm text-gray-500">활성 상품</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{productCount ?? 0}</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-6">
          <p className="text-sm text-gray-500">전체 주문</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{orderCount ?? 0}</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-6">
          <p className="text-sm text-gray-500">총 매출</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{formatPrice(totalRevenue)}</p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-6">
        <h2 className="font-semibold text-gray-900 mb-4">최근 주문</h2>
        {recentOrders && recentOrders.length > 0 ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-gray-500">
                <th className="pb-3 font-medium">주문 ID</th>
                <th className="pb-3 font-medium">금액</th>
                <th className="pb-3 font-medium">상태</th>
                <th className="pb-3 font-medium">날짜</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td className="py-3 font-mono text-xs text-gray-500">{order.id.slice(0, 8)}...</td>
                  <td className="py-3 font-medium">{formatPrice(order.total_amount)}</td>
                  <td className="py-3"><span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs">{order.status}</span></td>
                  <td className="py-3 text-gray-500">{new Date(order.created_at).toLocaleDateString('ko-KR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-gray-400">주문이 없습니다.</p>
        )}
      </div>
    </div>
  )
}
