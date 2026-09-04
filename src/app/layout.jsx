import '../index.css'
import './home.css'

export const metadata = {
  metadataBase: new URL('https://suapdf.com'),
  title: {
    default: 'SuaPDF.com — Sửa PDF Miễn Phí Trên Trình Duyệt',
    template: '%s | SuaPDF.com',
  },
  description:
    'Chỉnh sửa, gộp, cắt, xoay, nén và bảo vệ file PDF trực tiếp trên trình duyệt. An toàn 100%, không upload lên máy chủ. Nhanh chóng, miễn phí và không cần cài đặt.',
  keywords: [
    'sửa pdf',
    'chỉnh sửa pdf trực tuyến',
    'gộp pdf',
    'cắt pdf',
    'nén pdf',
    'xoay pdf',
    'xóa trang pdf',
    'pdf sang ảnh',
    'ảnh sang pdf',
    'đóng dấu pdf',
    'đặt mật khẩu pdf',
    'pdf miễn phí',
  ],
  authors: [{ name: 'SuaPDF' }],
  creator: 'SuaPDF',
  publisher: 'SuaPDF.com',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  openGraph: {
    title: 'SuaPDF.com — Sửa PDF Miễn Phí Trên Trình Duyệt',
    description:
      'Chỉnh sửa, gộp, cắt, nén file PDF trực tiếp trên trình duyệt. An toàn 100%, không upload lên server.',
    url: 'https://suapdf.com',
    siteName: 'SuaPDF',
    locale: 'vi_VN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SuaPDF.com — Sửa PDF Miễn Phí Trên Trình Duyệt',
    description:
      'Chỉnh sửa, gộp, cắt, nén file PDF trực tiếp trên trình duyệt. An toàn 100%, không upload lên server.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

import GoogleAnalytics from '../components/GoogleAnalytics';

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>
        <GoogleAnalytics />
        {children}
      </body>
    </html>
  );
}
