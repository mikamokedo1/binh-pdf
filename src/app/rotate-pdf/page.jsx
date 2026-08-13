import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../home.css";
export const metadata = {
  title: "Xoay Trang PDF Trực Tuyến Miễn Phí | SuaPDF.com",
  description: "Xoay từng trang hoặc toàn bộ trang PDF theo 90°, 180°, 270°. Miễn phí, xử lý trên trình duyệt.",
  alternates: { canonical: "https://suapdf.com/rotate-pdf" },
};
const steps = [
  { title: "Tải file PDF lên", desc: "Chọn file PDF cần xoay trang từ máy tính." },
  { title: "Xoay trang", desc: "Xoay từng trang hoặc tất cả cùng lúc theo 90°, 180° hoặc 270°." },
  { title: "Lưu & Tải về", desc: "Nhấn nút lưu để tải file PDF đã xoay về máy." },
];
const faqs = [
  {
    q: "Có thể xoay riêng từng trang không?",
    a: "Có. Bạn có thể xoay riêng lẻ từng trang hoặc xoay tất cả trang cùng lúc.",
  },
  {
    q: "Xoay PDF có ảnh hưởng chất lượng không?",
    a: "Không. Xoay chỉ thay đổi hướng hiển thị, nội dung và chất lượng giữ nguyên.",
  },
  { q: "Tôi có thể xoay file PDF scan không?", a: "Có. Dù file scan hay file text đều xoay được bình thường." },
  { q: "Có cần cài phần mềm không?", a: "Không. Công cụ hoạt động trực tiếp trên trình duyệt, không cần cài đặt." },
];
const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Cách xoay trang PDF online miễn phí
    </h2>
    <p style={{ marginBottom: 20 }}>
      Công cụ xoay PDF của <strong>SuaPDF.com</strong> giúp bạn xoay các trang PDF bị ngược, bị nghiêng về đúng hướng
      chỉ trong vài giây. Rất hữu ích khi nhận file scan bị xoay ngang hoặc ngược.
    </p>
  </>
);
export default function RotatePdfPage() {
  return (
    <ToolLandingPage
      toolId="rotate-pdf"
      title="Xoay Trang PDF Online"
      subtitle="Xoay từng trang hoặc toàn bộ file PDF theo 90°, 180°, 270°. Miễn phí, xử lý trên trình duyệt."
      image="/icons/rotate-pdf.jpg"
      color="#2563eb"
      uploadLabel="Chọn File PDF để Xoay"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
