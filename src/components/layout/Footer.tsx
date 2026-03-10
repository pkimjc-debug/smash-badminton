import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <span className="text-xl font-bold text-gray-900">SMASH</span>
            <p className="mt-3 text-sm text-gray-500 leading-relaxed">
              최고의 배드민턴 용품을<br />합리적인 가격으로 만나보세요.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">쇼핑</h3>
            <ul className="mt-3 space-y-2">
              {[
                { label: '라켓', href: '/products?category=racket' },
                { label: '셔틀콕', href: '/products?category=shuttlecock' },
                { label: '신발/의류', href: '/products?category=shoes-clothing' },
                { label: '액세서리', href: '/products?category=accessories' },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-gray-500 hover:text-gray-900">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">고객 서비스</h3>
            <ul className="mt-3 space-y-2">
              {[
                { label: '주문 조회', href: '/my/orders' },
                { label: '배송 안내', href: '#' },
                { label: '교환/반품', href: '#' },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-sm text-gray-500 hover:text-gray-900">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">회사 정보</h3>
            <ul className="mt-3 space-y-2">
              {[
                { label: '회사 소개', href: '#' },
                { label: '이용약관', href: '#' },
                { label: '개인정보처리방침', href: '#' },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-sm text-gray-500 hover:text-gray-900">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-gray-100 pt-8 text-sm text-gray-400">
          © {new Date().getFullYear()} SMASH. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
