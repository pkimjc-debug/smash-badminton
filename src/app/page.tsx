import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Product } from '@/types'
import ProductCard from '@/components/products/ProductCard'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

const categories = [
  { name: '라켓', slug: 'racket', emoji: '🏸', desc: '입문부터 프로까지' },
  { name: '셔틀콕', slug: 'shuttlecock', emoji: '🪶', desc: '깃털 & 나일론' },
  { name: '신발/의류', slug: 'shoes-clothing', emoji: '👟', desc: '전용 운동화 & 의류' },
  { name: '액세서리', slug: 'accessories', emoji: '🎒', desc: '가방 & 액세서리' },
]

async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(8)
  return data ?? []
}

export default async function HomePage() {
  const products = await getFeaturedProducts()

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Header />
      <main className="flex-1">
        {/* 히어로 배너 */}
        <section className="bg-gray-900 text-white">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="mb-3 text-sm font-medium uppercase tracking-widest text-gray-400">
                Badminton Specialists
              </p>
              <h1 className="text-5xl font-bold leading-tight tracking-tight">
                최고의 배드민턴<br />용품을 만나보세요
              </h1>
              <p className="mt-6 text-lg text-gray-300 leading-relaxed">
                라켓부터 셔틀콕, 전용 신발까지<br />
                프로 선수들이 선택한 브랜드를 합리적인 가격으로.
              </p>
              <div className="mt-10 flex gap-4">
                <Link
                  href="/products"
                  className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100 transition-colors"
                >
                  전체 상품 보기
                </Link>
                <Link
                  href="/products?category=racket"
                  className="rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  라켓 둘러보기
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 카테고리 */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">카테고리</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="group flex flex-col items-center rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm transition-all hover:border-gray-300 hover:shadow-md"
              >
                <span className="text-4xl mb-3">{cat.emoji}</span>
                <span className="font-semibold text-gray-900">{cat.name}</span>
                <span className="mt-1 text-xs text-gray-500">{cat.desc}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 신상품 */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">신상품</h2>
            <Link href="/products" className="text-sm font-medium text-gray-500 hover:text-gray-900">
              전체 보기 →
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-24 text-center">
              <p className="text-gray-400">아직 등록된 상품이 없습니다.</p>
              <p className="mt-1 text-sm text-gray-300">관리자가 상품을 등록하면 여기에 표시됩니다.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* 배너 */}
        <section className="bg-gray-100">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-gray-900 px-8 py-12 text-center text-white">
              <h3 className="text-2xl font-bold">지금 회원가입하면</h3>
              <p className="mt-2 text-gray-300">첫 주문 무료 배송 혜택을 드립니다</p>
              <Link
                href="/auth/signup"
                className="mt-6 inline-block rounded-lg bg-white px-6 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-100"
              >
                무료로 가입하기
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
