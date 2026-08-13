import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../home.css";
export const metadata = {
  title: "Đóng Dấu Watermark PDF Trực Tuyến Miễn Phí | SuaPDF.com",
  description: "Thêm watermark chữ bảo vệ bản quyền vào mọi trang PDF. Tùy chỉnh màu, góc xoay, độ mờ. Miễn phí.",
  alternates: { canonical: "https://suapdf.com/watermark-pdf" },
};
const steps = [
  { title: "Tải file PDF lên", desc: "Chọn file PDF cần đóng dấu bảo vệ bản quyền." },
  { title: "Tùy chỉnh watermark", desc: "Nhập nội dung chữ, chọn màu sắc, góc xoay, độ mờ và vị trí." },
  { title: "Đóng dấu & Tải về", desc: "Nhấn nút đóng dấu và tải file PDF đã có watermark." },
];
const faqs = [
  {
    q: "Watermark có bị mất khi in ra không?",
    a: "Không. Watermark được nhúng trực tiếp vào file PDF nên sẽ hiển thị khi in.",
  },
  {
    q: "Tôi có thể chọn vị trí watermark không?",
    a: "Có. Bạn chọn đóng dấu ở chính giữa hoặc lặp lại toàn trang (Tile mode).",
  },
  {
    q: "Có hỗ trợ watermark bằng hình ảnh không?",
    a: "Hiện tại hỗ trợ watermark bằng văn bản. Tính năng watermark ảnh sẽ có sớm.",
  },
  { q: "File có an toàn không?", a: "Hoàn toàn an toàn. Xử lý trên trình duyệt, không upload lên server." },
];
const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Bảo vệ bản quyền file PDF bằng Watermark
    </h2>
    <p>
      <strong>SuaPDF.com</strong> giúp bạn đóng dấu watermark bảo vệ bản quyền lên mọi trang PDF. Ngăn chặn sao chép
      trái phép tài liệu quan trọng.
    </p>
  </>
);
export default function WatermarkPdfPage() {
  return (
    <ToolLandingPage
      toolId="watermark-pdf"
      title="Đóng Dấu Watermark PDF"
      subtitle="Thêm watermark chữ bảo vệ bản quyền vào mọi trang PDF. Tùy chỉnh linh hoạt."
      image="/icons/watermark-pdf.jpg"
      color="#8b5cf6"
      uploadLabel="Chọn File PDF"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
