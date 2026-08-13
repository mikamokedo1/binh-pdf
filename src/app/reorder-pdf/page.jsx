import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../home.css";
export const metadata = {
  title: "Sắp Xếp Trang PDF Trực Tuyến Miễn Phí | SuaPDF.com",
  description: "Kéo thả để thay đổi thứ tự trang trong file PDF. Miễn phí, xử lý trên trình duyệt.",
  alternates: { canonical: "https://suapdf.com/reorder-pdf" },
};
const steps = [
  { title: "Tải file PDF lên", desc: "Chọn file PDF cần sắp xếp lại thứ tự trang." },
  { title: "Kéo thả sắp xếp", desc: "Kéo thả các trang thumbnail để thay đổi vị trí." },
  { title: "Lưu & Tải về", desc: "Nhấn lưu và tải file PDF với thứ tự trang mới." },
];
const faqs = [
  { q: "Tôi có thể di chuyển nhiều trang cùng lúc không?", a: "Bạn kéo thả từng trang để đặt vào vị trí mong muốn." },
  { q: "Nội dung trang có bị thay đổi không?", a: "Không. Chỉ thay đổi thứ tự trang, nội dung giữ nguyên 100%." },
  { q: "Có an toàn không?", a: "File xử lý trên trình duyệt, không upload lên server nào." },
];
const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Sắp xếp lại thứ tự trang PDF
    </h2>
    <p>
      <strong>SuaPDF.com</strong> giúp bạn thay đổi thứ tự trang trong file PDF bằng thao tác kéo thả trực quan. Không
      cần phần mềm, không cần đăng ký.
    </p>
  </>
);
export default function ReorderPdfPage() {
  return (
    <ToolLandingPage
      toolId="reorder-pdf"
      title="Sắp Xếp Trang PDF"
      subtitle="Kéo thả để thay đổi thứ tự trang trong file PDF. Miễn phí."
      image="/icons/reorder-pdf.jpg"
      color="#0d9488"
      uploadLabel="Chọn File PDF"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
