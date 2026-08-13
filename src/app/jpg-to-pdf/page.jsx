import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../home.css";
export const metadata = {
  title: "Chuyển Ảnh sang PDF Trực Tuyến Miễn Phí | SuaPDF.com",
  description: "Gộp nhiều ảnh JPG/PNG thành một file PDF. Miễn phí, xử lý trên trình duyệt.",
  alternates: { canonical: "https://suapdf.com/jpg-to-pdf" },
};
const steps = [
  { title: "Chọn ảnh", desc: "Tải nhiều ảnh JPG/PNG từ máy tính lên." },
  { title: "Sắp xếp thứ tự", desc: "Kéo thả để sắp xếp thứ tự ảnh trong file PDF." },
  { title: "Tải PDF về", desc: "Nhấn nút chuyển đổi và tải file PDF hoàn chỉnh." },
];
const faqs = [
  {
    q: "Hỗ trợ những định dạng ảnh nào?",
    a: "Hỗ trợ JPG, JPEG, PNG. Các ảnh sẽ được chuyển thành các trang trong file PDF.",
  },
  {
    q: "Tôi có thể sắp xếp thứ tự ảnh không?",
    a: "Có. Bạn có thể kéo thả hoặc dùng nút lên/xuống để sắp xếp thứ tự ảnh.",
  },
  { q: "Có giới hạn số ảnh không?", a: "Không giới hạn. Xử lý trên trình duyệt nên phụ thuộc vào bộ nhớ thiết bị." },
  { q: "Ảnh có bị giảm chất lượng không?", a: "Không. Ảnh được nhúng nguyên gốc vào file PDF." },
];
const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Tạo PDF từ ảnh nhanh chóng
    </h2>
    <p>
      <strong>SuaPDF.com</strong> giúp bạn gộp nhiều ảnh thành một file PDF hoàn chỉnh. Rất tiện lợi cho việc tạo album
      ảnh, tài liệu scan, hoặc portfolio.
    </p>
  </>
);
export default function JpgToPdfPage() {
  return (
    <ToolLandingPage
      toolId="jpg-to-pdf"
      title="Chuyển Ảnh sang PDF"
      subtitle="Gộp nhiều ảnh JPG/PNG thành một file PDF hoàn chỉnh. Miễn phí."
      image="/icons/jpg-to-pdf.jpg"
      color="#0891b2"
      uploadLabel="Chọn Ảnh"
      dropzoneTitle="Kéo thả file ảnh vào đây"
      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
