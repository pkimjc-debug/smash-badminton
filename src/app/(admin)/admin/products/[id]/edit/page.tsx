'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Category, Product } from '@/types'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    discount_price: '',
    stock: '',
    brand: '',
    category_id: '',
    is_active: true,
  })

  useEffect(() => {
    const supabase = createClient()
    Promise.all([
      supabase.from('categories').select('*'),
      supabase.from('products').select('*').eq('id', id).single(),
    ]).then(([{ data: cats }, { data: product }]) => {
      setCategories(cats ?? [])
      if (product) {
        const p = product as Product
        setForm({
          name: p.name,
          description: p.description ?? '',
          price: String(p.price),
          discount_price: p.discount_price ? String(p.discount_price) : '',
          stock: String(p.stock),
          brand: p.brand ?? '',
          category_id: p.category_id ?? '',
          is_active: p.is_active,
        })
      }
      setFetching(false)
    })
  }, [id])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = createClient()
    const { error: updateError } = await supabase
      .from('products')
      .update({
        name: form.name,
        description: form.description || null,
        price: Number(form.price),
        discount_price: form.discount_price ? Number(form.discount_price) : null,
        stock: Number(form.stock),
        brand: form.brand || null,
        category_id: form.category_id || null,
        is_active: form.is_active,
      })
      .eq('id', id)

    if (updateError) {
      setError('상품 수정 중 오류가 발생했습니다.')
      setLoading(false)
      return
    }

    router.push('/admin/products')
  }

  const handleDelete = async () => {
    if (!confirm('이 상품을 삭제하시겠습니까?')) return
    const supabase = createClient()
    await supabase.from('products').update({ is_active: false }).eq('id', id)
    router.push('/admin/products')
  }

  if (fetching) {
    return <div className="flex h-64 items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" /></div>
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">상품 수정</h1>
        <Button variant="danger" size="sm" onClick={handleDelete}>비활성화</Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-gray-100 bg-white p-6">
        <Input label="상품명 *" name="name" id="name" value={form.name} onChange={handleChange} required />

        <div className="flex flex-col gap-1">
          <label htmlFor="description" className="text-sm font-medium text-gray-700">설명</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="정가 * (원)" name="price" id="price" type="number" min="0" value={form.price} onChange={handleChange} required />
          <Input label="할인가 (원)" name="discount_price" id="discount_price" type="number" min="0" value={form.discount_price} onChange={handleChange} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="재고 *" name="stock" id="stock" type="number" min="0" value={form.stock} onChange={handleChange} required />
          <Input label="브랜드" name="brand" id="brand" value={form.brand} onChange={handleChange} />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="category_id" className="text-sm font-medium text-gray-700">카테고리</label>
          <select
            id="category_id"
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900"
          >
            <option value="">카테고리 선택</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} className="rounded" />
          활성 상품
        </label>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>취소</Button>
          <Button type="submit" loading={loading}>수정 저장</Button>
        </div>
      </form>
    </div>
  )
}
