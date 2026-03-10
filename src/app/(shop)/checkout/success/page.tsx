'use client'

import { use, useEffect, useState } from 'react'
import Link from 'next/link'
import { useCartStore } from '@/store/cartStore'
import Button from '@/components/ui/Button'

interface PageProps {
  searchParams: Promise<{ paymentKey?: string; orderId?: string; amount?: string; error?: string }>
}

export default function CheckoutSuccessPage({ searchParams }: PageProps) {
  const { paymentKey, orderId, amount, error } = use(searchParams)
  const clearCart = useCartStore((s) => s.clearCart)
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (error) {
      setStatus('error')
      setMessage('결제가 취소되었습니다.')
      return
    }

    if (!paymentKey || !orderId || !amount) {
      setStatus('error')
      setMessage('결제 정보가 올바르지 않습니다.')
      return
    }

    // 결제 확인 API 호출
    fetch('/api/payments/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentKey, orderId, amount: Number(amount) }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          clearCart()
          setStatus('success')
        } else {
          setStatus('error')
          setMessage(data.message ?? '결제 확인 중 오류가 발생했습니다.')
        }
      })
      .catch(() => {
        setStatus('error')
        setMessage('결제 확인 중 오류가 발생했습니다.')
      })
  }, [paymentKey, orderId, amount, error, clearCart])

  if (status === 'loading') {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-gray-900" />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="text-5xl mb-4">❌</div>
        <h2 className="text-xl font-semibold text-gray-900">결제 실패</h2>
        <p className="mt-2 text-gray-500">{message}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/cart"><Button variant="outline">장바구니로</Button></Link>
          <Link href="/checkout"><Button>다시 시도</Button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <div className="text-5xl mb-4">✅</div>
      <h2 className="text-2xl font-bold text-gray-900">결제 완료!</h2>
      <p className="mt-2 text-gray-500">주문이 성공적으로 접수되었습니다.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/my/orders"><Button>주문 내역 보기</Button></Link>
        <Link href="/products"><Button variant="outline">쇼핑 계속하기</Button></Link>
      </div>
    </div>
  )
}
