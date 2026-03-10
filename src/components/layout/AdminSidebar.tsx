'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { label: '대시보드', href: '/admin', icon: '📊' },
  { label: '상품 관리', href: '/admin/products', icon: '🏸' },
  { label: '주문 관리', href: '/admin/orders', icon: '📦' },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-56 flex-shrink-0 border-r border-gray-100 bg-white min-h-screen">
      <div className="p-6">
        <Link href="/" className="text-lg font-bold text-gray-900">SMASH</Link>
        <p className="text-xs text-gray-400 mt-0.5">관리자</p>
      </div>
      <nav className="px-3 pb-6">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
                ? 'bg-gray-100 text-gray-900'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
