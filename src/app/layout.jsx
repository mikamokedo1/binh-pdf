import '../index.css'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700', '800'] })

export const metadata = {
  title: 'Chỉnh Sửa PDF — Sửa PDF Trên Trình Duyệt',
  description: 'Chỉnh sửa file PDF trực tiếp trên trình duyệt. Thay đổi văn bản, thêm chú thích và tải PDF đã chỉnh sửa — không cần máy chủ.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
