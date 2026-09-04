import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import { FileText, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';
import '../home.css';

export const metadata = {
  title: 'Điều Khoản Sử Dụng Dịch Vụ | SuaPDF.com',
  description: 'Điều khoản sử dụng dịch vụ tại SuaPDF.com. Quy định về quyền sở hữu trí tuệ, trách nhiệm và giới hạn sử dụng công cụ PDF trực tuyến.',
  alternates: { canonical: 'https://suapdf.com/dieu-khoan-su-dung' },
};

export default function TermsPage() {
  return (
    <div className="home-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8fafc' }}>
      <Header />

      <main style={{ flex: 1, padding: '40px 20px 80px', maxWidth: '860px', margin: '0 auto', width: '100%' }}>
        <Breadcrumb items={[{ label: 'Điều khoản sử dụng' }]} />

        <div style={{ backgroundColor: '#ffffff', borderRadius: 20, padding: '48px 40px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', marginTop: 16 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 999, backgroundColor: '#f1f5f9', color: '#475569', fontSize: '0.875rem', fontWeight: 600, marginBottom: 16 }}>
            <FileText size={18} /> Hiệu lực từ: Tháng 09/2026
          </div>

          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a', marginBottom: 20, lineHeight: 1.25 }}>
            Điều Khoản Sử Dụng
          </h1>

          <p style={{ fontSize: '1.05rem', color: '#475569', lineHeight: 1.7, marginBottom: 32 }}>
            Chào mừng bạn đến với <strong>SuaPDF.com</strong>. Khi truy cập và sử dụng bất kỳ công cụ hoặc tính năng nào trên website của chúng tôi, bạn đồng ý tuân thủ và chịu ràng buộc bởi các điều khoản sử dụng dưới đây.
          </p>

          <div style={{ color: '#334155', lineHeight: 1.8, fontSize: '1rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              1. Chấp thuận dịch vụ
            </h2>
            <p style={{ marginBottom: 16 }}>
              SuaPDF cung cấp nền tảng các công cụ xử lý tệp tin PDF trực tuyến (bao gồm nhưng không giới hạn: chỉnh sửa văn bản, gộp file, cắt trang, nén dung lượng, đặt mật khẩu, xoay trang, đóng dấu watermark). Dịch vụ được cung cấp miễn phí nhằm phục vụ công việc học tập, văn phòng và đời sống thường ngày.
            </p>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              2. Quyền sở hữu trí tuệ đối với tài liệu của bạn
            </h2>
            <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: '16px 20px', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, color: '#166534', marginBottom: 6 }}>
                <CheckCircle2 size={20} /> Người dùng giữ 100% bản quyền
              </div>
              <p style={{ margin: 0, fontSize: '0.95rem', color: '#15803d' }}>
                Chúng tôi <strong>không xác lập bất kỳ quyền sở hữu hoặc quyền kiểm soát nào</strong> đối với nội dung file bạn xử lý qua SuaPDF. Toàn bộ bản quyền tác giả, nội dung và quyền tài sản đối với tài liệu luôn thuộc về bạn hoặc chủ sở hữu hợp pháp của tài liệu đó.
              </p>
            </div>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              3. Quy tắc ứng xử và sử dụng hợp pháp
            </h2>
            <p style={{ marginBottom: 10 }}>Bạn cam kết không sử dụng dịch vụ của SuaPDF để:</p>
            <ul style={{ paddingLeft: 24, marginBottom: 20 }}>
              <li style={{ marginBottom: 8 }}>Chỉnh sửa hoặc phát tán tài liệu vi phạm pháp luật, lừa đảo, giả mạo giấy tờ của cơ quan nhà nước hoặc tổ chức khác.</li>
              <li style={{ marginBottom: 8 }}>Xâm phạm quyền sở hữu trí tuệ, bản quyền tác giả hoặc quyền riêng tư của cá nhân/tổ chức thứ ba.</li>
              <li style={{ marginBottom: 8 }}>Thực hiện hành vi phá hoại hệ thống, cố ý khai thác lỗ hổng kỹ thuật hoặc gửi mã độc gây ảnh hưởng đến người dùng khác.</li>
            </ul>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              4. Giới hạn trách nhiệm & Tuyên bố miễn trừ
            </h2>
            <p style={{ marginBottom: 16 }}>
              Dịch vụ được cung cấp trên cơ sở nguyên trạng ("as is") và sẵn có ("as available"). Mặc dù chúng tôi áp dụng các công nghệ tiên tiến nhất nhằm đảm bảo việc chuyển đổi và xử lý file chính xác tuyệt đối, SuaPDF không đảm bảo rằng dịch vụ sẽ hoàn toàn không có lỗi kỹ thuật hoặc tương thích với 100% mọi định dạng PDF đặc thù trên thế giới.
            </p>
            <p style={{ marginBottom: 16 }}>
              <strong>Khuyến cáo an toàn:</strong> Bạn nên luôn lưu trữ một bản sao dự phòng (backup) của file gốc trước khi thực hiện các thao tác chỉnh sửa hoặc xóa trang quan trọng.
            </p>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              5. Sửa đổi điều khoản
            </h2>
            <p style={{ marginBottom: 16 }}>
              Chúng tôi có quyền cập nhật, thay đổi hoặc điều chỉnh các điều khoản này theo thời gian nhằm phù hợp với quy định pháp luật và các tính năng mới của hệ thống. Những thay đổi sẽ có hiệu lực ngay khi được đăng tải công khai trên trang này.
            </p>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              6. Hỗ trợ và liên hệ
            </h2>
            <p style={{ marginBottom: 16 }}>
              Mọi ý kiến thắc mắc về Điều khoản dịch vụ, vui lòng liên hệ bộ phận hỗ trợ của chúng tôi tại: <a href="mailto:support@suapdf.com" style={{ color: '#2563eb', fontWeight: 600 }}>support@suapdf.com</a>.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
