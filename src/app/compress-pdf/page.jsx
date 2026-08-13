import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../home.css";
export const metadata = {
  title: "Nén & Giảm Dung Lượng PDF Trực Tuyến Miễn Phí | SuaPDF.com",
  description: "Nén file PDF giảm dung lượng tối ưu mà vẫn giữ chất lượng. Miễn phí, xử lý trên trình duyệt.",
  alternates: { canonical: "https://suapdf.com/compress-pdf" },
};
const steps = [
  { title: "Tải file PDF lên", desc: "Chọn file PDF có dung lượng lớn cần giảm." },
  { title: "Chọn mức nén", desc: "Chọn nén nhẹ (giữ chất lượng), trung bình, hoặc nén mạnh (giảm tối đa)." },
  { title: "Tải file nén", desc: "Nhấn nút nén và tải file PDF đã giảm dung lượng." },
];
const faqs = [
  {
    q: "Nén PDF có làm mất chất lượng không?",
    a: "Tùy mức nén. Nén nhẹ giữ chất lượng gần như 100%. Nén mạnh sẽ giảm chất lượng hình ảnh nhưng text vẫn sắc nét.",
  },
  {
    q: "Giảm được bao nhiêu phần trăm?",
    a: "Trung bình giảm 30-70% dung lượng, tùy thuộc nội dung file gốc (nhiều ảnh sẽ giảm mạnh hơn).",
  },
  { q: "File có an toàn không?", a: "Hoàn toàn an toàn. File xử lý trên trình duyệt, không upload lên server nào." },
];
const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Giảm dung lượng file PDF nhanh chóng
    </h2>
    <p>
      <strong>SuaPDF.com</strong> giúp nén file PDF lớn để gửi email dễ dàng hơn, tải lên website nhanh hơn, và tiết
      kiệm dung lượng lưu trữ.
    </p>
  </>
);
export default function CompressPdfPage() {
  return (
    <ToolLandingPage
      toolId="compress-pdf"
      title="Nén & Giảm Dung Lượng PDF"
      subtitle="Giảm dung lượng file PDF mà vẫn giữ chất lượng tốt. Miễn phí."
      image="/icons/compress-pdf.jpg"
      color="#f43f5e"
      uploadLabel="Chọn File PDF để Nén"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
