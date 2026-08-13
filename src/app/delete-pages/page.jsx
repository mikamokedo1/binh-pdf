import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../home.css";
export const metadata = {
  title: "Xóa Trang PDF Trực Tuyến Miễn Phí | SuaPDF.com",
  description: "Chọn và xóa các trang không cần thiết khỏi file PDF. Miễn phí, an toàn, xử lý trên trình duyệt.",
  alternates: { canonical: "https://suapdf.com/delete-pages" },
};
const steps = [
  { title: "Tải file PDF lên", desc: "Chọn file PDF chứa trang bạn muốn xóa." },
  { title: "Chọn trang cần xóa", desc: "Nhấn vào các trang muốn loại bỏ trong danh sách thumbnail." },
  { title: "Tải file mới", desc: "Nhấn xóa và tải file PDF đã loại bỏ trang về máy." },
];
const faqs = [
  { q: "Tôi có thể xóa nhiều trang cùng lúc không?", a: "Có. Chọn tất cả trang muốn xóa rồi nhấn nút xóa một lần." },
  {
    q: "File gốc có bị thay đổi không?",
    a: "Không. Chúng tôi tạo file PDF mới không chứa các trang đã xóa. File gốc trên máy bạn không bị ảnh hưởng.",
  },
  { q: "Có an toàn không?", a: "Tuyệt đối. File xử lý trên trình duyệt, không upload lên server." },
];
const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Xóa trang PDF không cần phần mềm
    </h2>
    <p>
      Công cụ xóa trang PDF của <strong>SuaPDF.com</strong> giúp bạn loại bỏ nhanh chóng các trang trống, trang thừa
      hoặc trang không cần thiết khỏi tài liệu PDF.
    </p>
  </>
);
export default function DeletePagesPage() {
  return (
    <ToolLandingPage
      toolId="delete-pages"
      title="Xóa Trang PDF Online"
      subtitle="Chọn và loại bỏ các trang không cần thiết khỏi file PDF. Miễn phí."
      image="/icons/delete-pages.jpg"
      color="#dc2626"
      uploadLabel="Chọn File PDF"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
