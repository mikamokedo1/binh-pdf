import Link from 'next/link';
import HeroDropzone from '../components/HeroDropzone';

export const metadata = {
  title: 'Công cụ PDF Trực tuyến - Chỉnh sửa, Gộp, Cắt PDF Miễn Phí',
  description: 'Chỉnh sửa, gộp, cắt file PDF ngay trên trình duyệt. An toàn, nhanh chóng, không cần cài đặt phần mềm. Mọi thứ chạy cục bộ trên thiết bị của bạn.',
};

const tools = [
  {
    id: 'edit',
    title: 'Chỉnh sửa PDF',
    description: 'Thêm văn bản, xóa nội dung, chèn chữ ký vào file PDF của bạn dễ dàng.',
    icon: '✍️',
    path: '/edit-pdf',
    color: '#4f46e5',
  },
  {
    id: 'merge',
    title: 'Gộp PDF',
    description: 'Kết hợp nhiều file PDF thành một tài liệu duy nhất trong vài giây.',
    icon: '🔗',
    path: '/merge-pdf',
    color: '#059669',
  },
  {
    id: 'split',
    title: 'Cắt PDF',
    description: 'Tách một file PDF lớn thành nhiều file nhỏ hơn theo số trang.',
    icon: '✂️',
    path: '/split-pdf',
    color: '#ea580c',
  },
  {
    id: 'rotate',
    title: 'Xoay PDF',
    description: 'Xoay các trang PDF theo góc 90°, 180° hoặc 270° dễ dàng.',
    icon: '🔄',
    path: '/rotate-pdf',
    color: '#2563eb',
  },
  {
    id: 'delete',
    title: 'Xóa trang PDF',
    description: 'Chọn và loại bỏ các trang không cần thiết khỏi file PDF.',
    icon: '🗑️',
    path: '/delete-pages',
    color: '#dc2626',
  },
  {
    id: 'pdf-to-jpg',
    title: 'PDF sang Ảnh',
    description: 'Chuyển đổi từng trang PDF thành ảnh JPG hoặc PNG chất lượng cao.',
    icon: '🖼️',
    path: '/pdf-to-jpg',
    color: '#7c3aed',
  },
  {
    id: 'jpg-to-pdf',
    title: 'Ảnh sang PDF',
    description: 'Gộp nhiều ảnh JPG, PNG thành một file PDF hoàn chỉnh.',
    icon: '📸',
    path: '/jpg-to-pdf',
    color: '#0891b2',
  },
  {
    id: 'watermark',
    title: 'Đóng dấu PDF',
    description: 'Thêm watermark chữ xuyên suốt các trang PDF để bảo vệ bản quyền.',
    icon: '💧',
    path: '/watermark-pdf',
    color: '#8b5cf6',
  },
  {
    id: 'compress',
    title: 'Nén PDF',
    description: 'Giảm dung lượng file PDF mà vẫn giữ chất lượng hiển thị.',
    icon: '📦',
    path: '/compress-pdf',
    color: '#f43f5e',
  },
  {
    id: 'reorder',
    title: 'Sắp xếp trang',
    description: 'Kéo thả để thay đổi thứ tự các trang trong file PDF.',
    icon: '🔀',
    path: '/reorder-pdf',
    color: '#0d9488',
  },
  {
    id: 'protect',
    title: 'Đặt mật khẩu',
    description: 'Mã hóa PDF bằng mật khẩu để ngăn chặn truy cập trái phép.',
    icon: '🔒',
    path: '/protect-pdf',
    color: '#16a34a',
  },
];

export default function Home() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
      {/* Hero Section with Dropzone */}
      <section style={{ backgroundColor: '#111827', color: 'white', padding: '80px 20px', textAlign: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '20px', letterSpacing: '-0.02em' }}>
            Công cụ PDF Tốt nhất
          </h1>
          <p style={{ fontSize: '1.25rem', color: '#9ca3af', marginBottom: '40px' }}>
            Chỉnh sửa, gộp, cắt file PDF ngay trên trình duyệt của bạn một cách an toàn.
          </p>
          <HeroDropzone />
        </div>
      </section>

      {/* Tools Grid */}
      <section style={{ padding: '80px 20px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', textAlign: 'center', marginBottom: '40px' }}>
            Tất cả các công cụ
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '24px',
          }}>
            {tools.map((tool) => (
              <Link
                href={tool.path}
                key={tool.id}
                style={{
                  display: 'block',
                  backgroundColor: 'white',
                  borderRadius: '16px',
                  padding: '32px 24px',
                  textDecoration: 'none',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  border: '1px solid #e5e7eb',
                }}
              >
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '16px',
                  backgroundColor: `${tool.color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px',
                  margin: '0 auto 20px auto',
                }}>
                  {tool.icon}
                </div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1f2937', marginBottom: '12px', textAlign: 'center' }}>
                  {tool.title}
                </h3>
                <p style={{ color: '#6b7280', lineHeight: '1.5', textAlign: 'center' }}>
                  {tool.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
