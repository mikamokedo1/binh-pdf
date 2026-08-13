import '../index.css'
import './home.css'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700', '800'] })

export const metadata = {
  title: 'SuaPDF.com — Sửa PDF Miễn Phí Trên Trình Duyệt',
  description: 'Chỉnh sửa, gộp, cắt, nén file PDF trực tiếp trên trình duyệt. An toàn 100%, không upload lên server. Công cụ PDF trực tuyến miễn phí tốt nhất Việt Nam.',
  icons: {
    icon: '/favicon.jpg',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
