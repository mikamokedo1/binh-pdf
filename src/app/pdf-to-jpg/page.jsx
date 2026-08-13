import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../home.css";
export const metadata = {
  title: "Chuyển PDF sang Ảnh JPG Trực Tuyến Miễn Phí | SuaPDF.com",
  description: "Chuyển đổi các trang PDF thành ảnh JPG/PNG chất lượng cao. Miễn phí, xử lý trên trình duyệt.",
  alternates: { canonical: "https://suapdf.com/pdf-to-jpg" },
};
const steps = [
  { title: "Tải file PDF lên", desc: "Chọn file PDF bạn muốn chuyển sang ảnh." },
  { title: "Chọn định dạng", desc: "Chọn xuất ra JPG hoặc PNG, tùy chỉnh chất lượng ảnh." },
  { title: "Tải ảnh về", desc: "Tải về từng ảnh hoặc tất cả dưới dạng file ZIP." },
];
const faqs = [
  {
    q: "Chất lượng ảnh sau khi chuyển có tốt không?",
    a: "Có. Ảnh được xuất với độ phân giải cao, giữ nguyên chất lượng trang PDF gốc.",
  },
  {
    q: "Tôi có thể chuyển nhiều trang cùng lúc không?",
    a: "Có. Tất cả trang trong file PDF sẽ được chuyển sang ảnh tự động.",
  },
  { q: "Hỗ trợ định dạng nào?", a: "Hỗ trợ xuất ra JPG và PNG. JPG nhẹ hơn, PNG giữ chất lượng tốt hơn." },
  { q: "Có an toàn không?", a: "File xử lý 100% trên trình duyệt, không upload lên server nào." },
];
const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Chuyển đổi PDF sang ảnh chất lượng cao
    </h2>
    <p>
      <strong>SuaPDF.com</strong> giúp bạn chuyển từng trang PDF thành ảnh JPG hoặc PNG. Rất tiện lợi khi cần đăng tải
      nội dung PDF lên mạng xã hội hoặc chèn vào bài thuyết trình.
    </p>
  </>
);
export default function PdfToJpgPage() {
  return (
    <ToolLandingPage
      toolId="pdf-to-jpg"
      title="Chuyển PDF sang Ảnh JPG"
      subtitle="Chuyển đổi từng trang PDF thành ảnh JPG/PNG chất lượng cao. Miễn phí."
      image="/icons/pdf-to-jpg.jpg"
      color="#7c3aed"
      uploadLabel="Chọn File PDF"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
