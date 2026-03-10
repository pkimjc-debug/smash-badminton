import { createClient } from '@/lib/supabase/server'
import { Product } from '@/types'
import ProductCard from '@/components/products/ProductCard'
import ProductSortSelect from '@/components/products/ProductSortSelect'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { Suspense } from 'react'

const categories = [
  { label: '전체', value: '' },
  { label: '라켓', value: 'racket' },
  { label: '셔틀콕', value: 'shuttlecock' },
  { label: '신발/의류', value: 'shoes-clothing' },
  { label: '액세서리', value: 'accessories' },
]

interface PageProps {
  searchParams: Promise<{ category?: string; q?: string; sort?: string }>
}

async function ProductList({ categorySlug, query, sort }: {
  categorySlug?: string
  query?: string
  sort?: string
}) {
  const supabase = await createClient()

  let dbQuery = supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('is_active', true)

  if (categorySlug) {
    const { data: category } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', categorySlug)
      .single()
    if (category) dbQuery = dbQuery.eq('category_id', category.id)
  }

  if (query) {
    dbQuery = dbQuery.ilike('name', `%${query}%`)
  }

  if (sort === 'price_asc') {
    dbQuery = dbQuery.order('price', { ascending: true })
  } else if (sort === 'price_desc') {
    dbQuery = dbQuery.order('price', { ascending: false })
  } else {
    dbQuery = dbQuery.order('created_at', { ascending: false })
  }

  const { data: products } = await dbQuery
  const list: Product[] = products ?? []

  if (list.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-24 text-center">
        <p className="text-gray-400">상품이 없습니다.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {list.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const { category, q, sort } = await searchParams

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        {category ? categories.find((c) => c.value === category)?.label ?? '상품' : '전체 상품'}
      </h1>

      {/* 필터 바 */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        {/* 카테고리 탭 */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <a
              key={cat.value}
              href={cat.value ? `/products?category=${cat.value}` : '/products'}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                category === cat.value || (!category && cat.value === '')
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat.label}
            </a>
          ))}
        </div>

        {/* 정렬 */}
        <div className="ml-auto">
          <Suspense fallback={null}>
            <ProductSortSelect defaultValue={sort} />
          </Suspense>
        </div>
      </div>

      <Suspense fallback={
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      }>
        <ProductList categorySlug={category} query={q} sort={sort} />
      </Suspense>
    </div>
  )
}
