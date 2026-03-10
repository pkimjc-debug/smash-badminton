import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { paymentKey, orderId, amount } = await request.json()

    if (!paymentKey || !orderId || !amount) {
      return NextResponse.json({ success: false, message: '필수 파라미터 누락' }, { status: 400 })
    }

    const secretKey = process.env.TOSS_SECRET_KEY
    if (!secretKey) {
      return NextResponse.json({ success: false, message: '결제 설정 오류' }, { status: 500 })
    }

    // DB에서 주문 금액 검증 (클라이언트 금액 조작 방지)
    const supabase = await createClient()
    const { data: order, error: orderFetchError } = await supabase
      .from('orders')
      .select('total_amount, status')
      .eq('id', orderId)
      .single()

    if (orderFetchError || !order) {
      return NextResponse.json({ success: false, message: '주문을 찾을 수 없습니다.' }, { status: 404 })
    }

    if (order.status !== 'pending') {
      return NextResponse.json({ success: false, message: '이미 처리된 주문입니다.' }, { status: 400 })
    }

    if (order.total_amount !== Number(amount)) {
      return NextResponse.json({ success: false, message: '결제 금액이 일치하지 않습니다.' }, { status: 400 })
    }

    // 토스페이먼츠 결제 승인 API 호출
    const encoded = Buffer.from(`${secretKey}:`).toString('base64')
    const tossResponse = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${encoded}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    })

    const tossData = await tossResponse.json()

    if (!tossResponse.ok) {
      return NextResponse.json(
        { success: false, message: tossData.message ?? '결제 승인 실패' },
        { status: 400 }
      )
    }

    // 주문 상태 업데이트
    const { error: updateError } = await supabase
      .from('orders')
      .update({
        status: 'paid',
        payment_key: paymentKey,
        payment_method: tossData.method,
        paid_at: new Date().toISOString(),
      })
      .eq('id', orderId)

    if (updateError) {
      console.error('주문 상태 업데이트 실패:', updateError)
      return NextResponse.json({ success: false, message: '주문 상태 업데이트 실패' }, { status: 500 })
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('결제 확인 오류:', error)
    return NextResponse.json({ success: false, message: '서버 오류' }, { status: 500 })
  }
}
