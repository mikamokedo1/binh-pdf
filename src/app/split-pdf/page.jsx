import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../home.css";

export const metadata = {
  title: "Cắt & Tách File PDF Trực Tuyến Miễn Phí | SuaPDF.com",
  description:
    "Tách file PDF thành nhiều file nhỏ theo khoảng trang, mỗi N trang, hoặc trích xuất trang cụ thể. Miễn phí, an toàn, xử lý trên trình duyệt.",
  alternates: { canonical: "https://suapdf.com/split-pdf" },
};

const steps = [
  { title: "Tải file PDF lên", desc: "Chọn file PDF bạn muốn cắt từ máy tính." },
  { title: "Chọn chế độ cắt", desc: "Cắt theo khoảng trang, mỗi N trang, hoặc trích xuất trang cụ thể." },
  { title: "Cắt & Tải về", desc: "Nhấn nút cắt và tải về các file PDF đã tách." },
];

const faqs = [
  {
    q: "Tôi có thể cắt PDF theo khoảng trang nào?",
    a: "Bạn có thể nhập bất kỳ khoảng trang nào, ví dụ: 1-3, 4-6, 7-10. Mỗi khoảng sẽ tạo ra một file PDF riêng biệt.",
  },
  {
    q: "Có thể trích xuất chỉ 1 trang không?",
    a: 'Có. Dùng chế độ "Trích xuất trang" và nhập số trang cần lấy, ví dụ: 1, 5, 8.',
  },
  {
    q: "Chất lượng file sau khi cắt có thay đổi không?",
    a: "Không. Các trang được sao chép nguyên vẹn từ file gốc, không nén hay thay đổi nội dung.",
  },
  {
    q: "Có giới hạn số trang không?",
    a: "Không. Bạn có thể cắt file PDF có hàng trăm trang. Mọi thứ xử lý trên trình duyệt.",
  },
];

const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Tách file PDF nhanh chóng và dễ dàng
    </h2>
    <p style={{ marginBottom: 20 }}>
      Công cụ cắt PDF của <strong>SuaPDF.com</strong> cho phép bạn chia nhỏ file PDF lớn thành nhiều file nhỏ hơn. Hữu
      ích khi bạn cần gửi email từng phần của tài liệu, in riêng một số trang, hoặc tách chương sách.
    </p>
    <h3 style={{ fontSize: "1.2rem", fontWeight: "700", color: "#0f172a", marginTop: 24, marginBottom: 12 }}>
      Tại sao chọn SuaPDF?
    </h3>
    <ul style={{ paddingLeft: 20 }}>
      <li style={{ marginBottom: 8 }}>
        <strong>3 chế độ cắt linh hoạt:</strong> Theo khoảng trang, mỗi N trang, hoặc trích xuất trang cụ thể.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>Xem trước thumbnail:</strong> Xem hình thu nhỏ từng trang trước khi cắt.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>An toàn 100%:</strong> File không rời khỏi thiết bị của bạn.
      </li>
    </ul>
  </>
);

export default function SplitPdfPage() {
  return (
    <ToolLandingPage
      toolId="split-pdf"
      title="Cắt & Tách File PDF"
      subtitle="Tách file PDF thành nhiều file nhỏ theo khoảng trang hoặc trích xuất trang cụ thể. Miễn phí."
      image="/icons/split-pdf.jpg"
      color="#ea580c"
      uploadLabel="Chọn File PDF để Cắt"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
