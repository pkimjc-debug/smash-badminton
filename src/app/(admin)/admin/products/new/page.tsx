'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Category } from '@/types'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function NewProductPage() {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [imageFiles, setImageFiles] = useState<File[]>([])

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
    supabase.from('categories').select('*').then(({ data }) => setCategories(data ?? []))
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }))
  }

  const uploadImages = async (productId: string): Promise<string[]> => {
    if (imageFiles.length === 0) return []
    const supabase = createClient()
    const urls: string[] = []

    for (const file of imageFiles) {
      const path = `${productId}/${Date.now()}-${file.name}`
      const { error } = await supabase.storage.from('product-images').upload(path, file)
      if (!error) {
        const { data } = supabase.storage.from('product-images').getPublicUrl(path)
        urls.push(data.publicUrl)
      }
    }
    return urls
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const supabase = createClient()
      const { data: product, error: insertError } = await supabase
        .from('products')
        .insert({
          name: form.name,
          description: form.description || null,
          price: Number(form.price),
          discount_price: form.discount_price ? Number(form.discount_price) : null,
          stock: Number(form.stock),
          brand: form.brand || null,
          category_id: form.category_id || null,
          is_active: form.is_active,
          images: [],
        })
        .select()
        .single()

      if (insertError || !product) throw new Error('상품 등록 실패')

      const imageUrls = await uploadImages(product.id)
      if (imageUrls.length > 0) {
        await supabase.from('products').update({ images: imageUrls }).eq('id', product.id)
      }

      router.push('/admin/products')
    } catch {
      setError('상품 등록 중 오류가 발생했습니다.')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">상품 등록</h1>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-gray-100 bg-white p-6">
        <Input label="상품명 *" name="name" id="name" value={form.name} onChange={handleChange} required placeholder="예: 요넥스 아크세이버 100X" />

        <div className="flex flex-col gap-1">
          <label htmlFor="description" className="text-sm font-medium text-gray-700">설명</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            placeholder="상품 설명을 입력하세요"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="정가 * (원)" name="price" id="price" type="number" min="0" value={form.price} onChange={handleChange} required placeholder="150000" />
          <Input label="할인가 (원)" name="discount_price" id="discount_price" type="number" min="0" value={form.discount_price} onChange={handleChange} placeholder="120000" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="재고 *" name="stock" id="stock" type="number" min="0" value={form.stock} onChange={handleChange} required placeholder="10" />
          <Input label="브랜드" name="brand" id="brand" value={form.brand} onChange={handleChange} placeholder="YONEX" />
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

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">상품 이미지</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setImageFiles(Array.from(e.target.files ?? []))}
            className="text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
          />
          {imageFiles.length > 0 && (
            <p className="text-xs text-gray-400">{imageFiles.length}개 파일 선택됨</p>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            name="is_active"
            checked={form.is_active}
            onChange={handleChange}
            className="rounded"
          />
          활성 상품으로 등록
        </label>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>취소</Button>
          <Button type="submit" loading={loading}>등록하기</Button>
        </div>
      </form>
    </div>
  )
}
