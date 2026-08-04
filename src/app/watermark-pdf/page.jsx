import WatermarkPdfTool from '../../components/WatermarkPdfTool';

export const metadata = {
  title: 'Đóng Dấu PDF Trực Tuyến - Thêm Watermark Chữ & Logo Bảo Vệ Bản Quyền | SuaPDF.com',
  description: 'Thêm watermark chữ hoặc dấu bản quyền vào tất cả các trang file PDF miễn phí. Tùy chỉnh màu sắc, góc xoay, độ mờ. Xử lý an toàn 100% trên trình duyệt.',
  alternates: { canonical: 'https://suapdf.com/watermark-pdf' },
};

export default function WatermarkPdfPage() {
  return (
    <>
      <WatermarkPdfTool />
      
      {/* SEO Content Section */}
      <section style={{ backgroundColor: '#ffffff', padding: '60px 20px', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', color: '#334155', lineHeight: '1.8' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a', marginBottom: '16px' }}>
            Cách đóng dấu Watermark bảo vệ bản quyền file PDF miễn phí
          </h2>
          <p style={{ marginBottom: '20px' }}>
            Dịch vụ đóng dấu PDF trực tuyến của <strong>SuaPDF.com</strong> giúp bạn chèn văn bản hoặc dấu bản quyền lên mọi tài liệu PDF một cách dễ dàng và nhanh chóng. Bạn có thể chọn đóng dấu ở chính giữa trang hoặc lặp lại toàn màn hình (Tile mode) để ngăn chặn hành vi sao chép trái phép.
          </p>

          <h3 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#0f172a', marginTop: '28px', marginBottom: '12px' }}>
            Hướng dẫn các bước đóng dấu PDF online:
          </h3>
          <ol style={{ paddingLeft: '20px', marginBottom: '24px' }}>
            <li style={{ marginBottom: '8px' }}>Tải file PDF từ máy tính hoặc kéo thả file vào khung xử lý bên trên.</li>
            <li style={{ marginBottom: '8px' }}>Nhập nội dung chữ muốn đóng dấu (Ví dụ: <em>BẢN MẬT, KHÔNG SAO CHÉP, DEMO</em>).</li>
            <li style={{ marginBottom: '8px' }}>Tùy chỉnh kích thước chữ, độ mờ (Opacity), góc xoay nghiêng và màu sắc dấu.</li>
            <li style={{ marginBottom: '8px' }}>Nhấn nút <strong>"Thêm Watermark & Tải Xuống"</strong> để nhận file hoàn chỉnh.</li>
          </ol>

          <h3 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#0f172a', marginTop: '28px', marginBottom: '12px' }}>
            Tại sao nên dùng SuaPDF để đóng dấu PDF?
          </h3>
          <ul style={{ paddingLeft: '20px', marginBottom: '24px' }}>
            <li style={{ marginBottom: '8px' }}><strong>An toàn bảo mật:</strong> File PDF được xử lý trực tiếp trên trình duyệt của bạn bằng công nghệ WebAssembly / JS, tuyệt đối không bị tải lên máy chủ bên thứ ba.</li>
            <li style={{ marginBottom: '8px' }}><strong>Miễn phí & Không giới hạn:</strong> Đóng dấu số lượng trang tùy ý mà không phải trả phí hay đăng ký tài khoản.</li>
            <li style={{ marginBottom: '8px' }}><strong>Xem trước tức thì:</strong> Khung preview trực quan giúp bạn xem trước vị trí và độ mờ của watermark trước khi xuất file.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
