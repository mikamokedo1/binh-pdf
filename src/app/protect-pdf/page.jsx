import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../home.css";
export const metadata = {
  title: "Đặt Mật Khẩu Bảo Vệ PDF Trực Tuyến Miễn Phí | SuaPDF.com",
  description: "Mã hóa file PDF bằng mật khẩu để ngăn truy cập trái phép. Miễn phí, xử lý trên trình duyệt.",
  alternates: { canonical: "https://suapdf.com/protect-pdf" },
};
const steps = [
  { title: "Tải file PDF lên", desc: "Chọn file PDF bạn muốn bảo vệ bằng mật khẩu." },
  { title: "Nhập mật khẩu", desc: "Đặt mật khẩu mạnh để bảo vệ file PDF." },
  { title: "Tải file đã khóa", desc: "Nhấn nút bảo vệ và tải file PDF đã mã hóa." },
];
const faqs = [
  {
    q: "Loại mã hóa nào được sử dụng?",
    a: "SuaPDF sử dụng chuẩn mã hóa PDF theo tiêu chuẩn công nghiệp để bảo vệ file.",
  },
  {
    q: "Tôi có thể gỡ mật khẩu sau không?",
    a: "Có. Bạn cần nhập đúng mật khẩu để mở file, sau đó có thể lưu lại mà không cần mật khẩu.",
  },
  {
    q: "Mật khẩu có bị lưu trên server không?",
    a: "Không. Toàn bộ xử lý trên trình duyệt, mật khẩu không bao giờ rời khỏi thiết bị.",
  },
  { q: "Có an toàn không?", a: "Tuyệt đối. File và mật khẩu không bao giờ được gửi lên internet." },
];
const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Bảo vệ file PDF bằng mật khẩu
    </h2>
    <p>
      <strong>SuaPDF.com</strong> giúp bạn mã hóa file PDF bằng mật khẩu để ngăn chặn truy cập trái phép. Bảo vệ hợp
      đồng, tài liệu mật, hồ sơ cá nhân an toàn.
    </p>
  </>
);
export default function ProtectPdfPage() {
  return (
    <ToolLandingPage
      toolId="protect-pdf"
      title="Đặt Mật Khẩu Bảo Vệ PDF"
      subtitle="Mã hóa file PDF bằng mật khẩu để ngăn truy cập trái phép. Miễn phí."
      image="/icons/protect-pdf.jpg"
      color="#16a34a"
      uploadLabel="Chọn File PDF"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
