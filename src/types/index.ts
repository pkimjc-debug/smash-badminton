// =============================================
// 공통 타입 정의
// =============================================

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  created_at: string
}

export interface Product {
  id: string
  category_id: string | null
  name: string
  description: string | null
  price: number
  discount_price: number | null
  stock: number
  images: string[]
  brand: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  category?: Category
}

export interface Profile {
  id: string
  name: string | null
  phone: string | null
  address: string | null
  is_admin: boolean
  created_at: string
}

export interface CartItem {
  id: string
  user_id: string
  product_id: string
  quantity: number
  created_at: string
  product?: Product
}

export type OrderStatus = 'pending' | 'paid' | 'shipping' | 'delivered' | 'cancelled'

export interface ShippingAddress {
  zipcode: string
  address: string
  detail: string
}

export interface Order {
  id: string
  user_id: string
  status: OrderStatus
  total_amount: number
  shipping_address: ShippingAddress | null
  recipient_name: string | null
  recipient_phone: string | null
  payment_key: string | null
  payment_method: string | null
  paid_at: string | null
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  quantity: number
  price: number
  product_name: string | null
  product_image: string | null
  created_at: string
  product?: Product
}

// 장바구니 스토어 타입
export interface CartStore {
  items: LocalCartItem[]
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  totalCount: () => number
  totalPrice: () => number
}

export interface LocalCartItem {
  product: Product
  quantity: number
}
