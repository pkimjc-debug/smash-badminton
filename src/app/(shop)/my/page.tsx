import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function MyPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">마이페이지</h1>

      <div className="rounded-xl border border-gray-100 bg-white p-6 mb-4">
        <h2 className="font-semibold text-gray-900 mb-4">내 정보</h2>
        <div className="text-sm text-gray-600 space-y-2">
          <p><span className="text-gray-400">이름:</span> {profile?.name ?? '-'}</p>
          <p><span className="text-gray-400">이메일:</span> {user.email}</p>
          <p><span className="text-gray-400">연락처:</span> {profile?.phone ?? '-'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Link href="/my/orders" className="rounded-xl border border-gray-100 bg-white p-6 text-center hover:border-gray-300 transition-colors">
          <div className="text-3xl mb-2">📦</div>
          <p className="font-medium text-gray-900">주문 내역</p>
        </Link>
        <Link href="/cart" className="rounded-xl border border-gray-100 bg-white p-6 text-center hover:border-gray-300 transition-colors">
          <div className="text-3xl mb-2">🛒</div>
          <p className="font-medium text-gray-900">장바구니</p>
        </Link>
      </div>
    </div>
  )
}
