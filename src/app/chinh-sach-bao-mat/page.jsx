import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Breadcrumb from '../../components/Breadcrumb';
import { ShieldCheck, Lock, EyeOff, ServerOff, FileCheck } from 'lucide-react';
import '../home.css';

export const metadata = {
  title: 'Chính Sách Bảo Mật - Cam Kết An Toàn 100% | SuaPDF.com',
  description: 'Chính sách bảo mật tại SuaPDF.com. Chúng tôi cam kết 100% file PDF được xử lý trực tiếp trên trình duyệt của bạn, không bao giờ tải lên hoặc lưu trữ trên máy chủ.',
  alternates: { canonical: 'https://suapdf.com/chinh-sach-bao-mat' },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="home-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f8fafc' }}>
      <Header />

      <main style={{ flex: 1, padding: '40px 20px 80px', maxWidth: '860px', margin: '0 auto', width: '100%' }}>
        <Breadcrumb items={[{ label: 'Chính sách bảo mật' }]} />

        <div style={{ backgroundColor: '#ffffff', borderRadius: 20, padding: '48px 40px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9', marginTop: 16 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 999, backgroundColor: '#ecfdf5', color: '#059669', fontSize: '0.875rem', fontWeight: 600, marginBottom: 16 }}>
            <ShieldCheck size={18} /> Cập nhật lần cuối: Tháng 09/2026
          </div>

          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#0f172a', marginBottom: 20, lineHeight: 1.25 }}>
            Chính Sách Bảo Mật
          </h1>

          <p style={{ fontSize: '1.05rem', color: '#475569', lineHeight: 1.7, marginBottom: 32 }}>
            Tại <strong>SuaPDF.com</strong>, sự an toàn và quyền riêng tư đối với tài liệu của bạn là ưu tiên quan trọng nhất. Chúng tôi thấu hiểu rằng các file PDF thường chứa thông tin riêng tư, nhạy cảm như hợp đồng pháp lý, hóa đơn, thông tin ngân hàng hay hồ sơ cá nhân.
          </p>

          {/* Highlight Card */}
          <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 16, padding: '24px', marginBottom: 36 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#2563eb', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <ServerOff size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1e3a8a', margin: '0 0 8px 0' }}>
                  Cam kết 100% Client-Side — Không Tải Lên Máy Chủ
                </h3>
                <p style={{ margin: 0, fontSize: '0.95rem', color: '#1e40af', lineHeight: 1.6 }}>
                  Toàn bộ quá trình đọc, chỉnh sửa, gộp, cắt, nén hay đặt mật khẩu file PDF đều diễn ra <strong>trực tiếp bên trong trình duyệt web</strong> của máy tính/điện thoại bạn thông qua JavaScript và WebAssembly. Dữ liệu tài liệu của bạn <strong>không bao giờ được gửi qua internet</strong> tới bất kỳ máy chủ nào.
                </p>
              </div>
            </div>
          </div>

          <div style={{ color: '#334155', lineHeight: 1.8, fontSize: '1rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              1. Chúng tôi thu thập những thông tin gì?
            </h2>
            <ul style={{ paddingLeft: 24, marginBottom: 20 }}>
              <li style={{ marginBottom: 10 }}>
                <strong>Dữ liệu tài liệu PDF:</strong> Chúng tôi <strong>KHÔNG</strong> thu thập, không lưu trữ, không sao chép và không thể xem bất kỳ nội dung nào trong file PDF của bạn.
              </li>
              <li style={{ marginBottom: 10 }}>
                <strong>Thông tin kỹ thuật ẩn danh:</strong> Chúng tôi có thể sử dụng các công cụ phân tích lưu lượng (như Google Analytics) để ghi nhận các thông số kỹ thuật ẩn danh: loại trình duyệt, hệ điều hành, độ phân giải màn hình, số lượt xem trang và các công cụ được thao tác nhằm mục đích cải thiện tốc độ và tính tương thích của website.
              </li>
              <li>
                <strong>Thông tin liên hệ:</strong> Nếu bạn chủ động gửi email phản hồi tới chúng tôi, địa chỉ email và nội dung phản hồi của bạn sẽ chỉ được sử dụng duy nhất cho mục đích hỗ trợ giải đáp thắc mắc.
              </li>
            </ul>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              2. Cơ chế xử lý file hoạt động như thế nào?
            </h2>
            <p style={{ marginBottom: 16 }}>
              SuaPDF ứng dụng các thư viện mã nguồn mở tiên tiến nhất hiện nay (như <code>pdf-lib</code>, <code>pdfjs-dist</code>) chạy trên môi trường thực thi của trình duyệt:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 24 }}>
              <div style={{ padding: 18, borderRadius: 12, border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
                  <FileCheck size={18} color="#059669" /> Xử lý tức thì
                </div>
                <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
                  Vì không mất thời gian upload lên và tải từ server về nên tốc độ xử lý gần như tức thì.
                </div>
              </div>
              <div style={{ padding: 18, borderRadius: 12, border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
                  <Lock size={18} color="#2563eb" /> Bảo mật cục bộ
                </div>
                <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
                  Khi bạn tắt tab trình duyệt, toàn bộ dữ liệu tạm thời trong bộ nhớ RAM của trang sẽ biến mất hoàn toàn.
                </div>
              </div>
              <div style={{ padding: 18, borderRadius: 12, border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
                  <EyeOff size={18} color="#7c3aed" /> Không ai có thể xem
                </div>
                <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
                  Kể cả đội ngũ phát triển SuaPDF cũng không có quyền hoặc khả năng truy cập vào file của bạn.
                </div>
              </div>
            </div>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              3. Cookies và Dữ liệu cục bộ
            </h2>
            <p style={{ marginBottom: 16 }}>
              SuaPDF có thể sử dụng <code>localStorage</code> hoặc <code>sessionStorage</code> trên trình duyệt của bạn chỉ để lưu tạm các cấu hình giao diện cá nhân (ví dụ: kích cỡ zoom, màu mực vẽ, trạng thái thanh công cụ). Các thông tin này hoàn toàn nằm trên thiết bị của bạn và không liên quan đến tài liệu cá nhân.
            </p>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              4. Dịch vụ bên thứ ba & Quảng cáo
            </h2>
            <p style={{ marginBottom: 16 }}>
              Nhằm duy trì dịch vụ hoàn toàn miễn phí cho cộng đồng, SuaPDF có thể hiển thị quảng cáo từ các đối tác uy tín (như Google AdSense). Các đối tác quảng cáo có thể sử dụng cookie để phân phối quảng cáo dựa trên các lượt truy cập trang web trước đó của bạn. Bạn luôn có thể tùy chỉnh cài đặt quảng cáo thông qua <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', textDecoration: 'underline' }}>Cài đặt quảng cáo Google</a>.
            </p>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', marginTop: 32, marginBottom: 14 }}>
              5. Liên hệ với chúng tôi
            </h2>
            <p style={{ marginBottom: 16 }}>
              Nếu bạn có bất kỳ câu hỏi, thắc mắc hoặc góp ý nào liên quan đến Chính sách bảo mật này, xin vui lòng liên hệ với chúng tôi qua email: <a href="mailto:support@suapdf.com" style={{ color: '#2563eb', fontWeight: 600 }}>support@suapdf.com</a>.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
