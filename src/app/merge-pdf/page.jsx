import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../../app/home.css";

export const metadata = {
  title: "Gộp PDF Trực Tuyến Miễn Phí - Kết Hợp Nhiều File PDF Thành Một | SuaPDF.com",
  description:
    "Gộp nhiều file PDF thành một tài liệu duy nhất miễn phí. Sắp xếp thứ tự, kéo thả file và tải về ngay. Xử lý an toàn 100% trên trình duyệt.",
  alternates: { canonical: "https://suapdf.com/merge-pdf" },
};

const steps = [
  {
    title: "Tải file PDF lên",
    desc: "Kéo thả hoặc nhấn chọn nhiều file PDF từ máy tính của bạn.",
  },
  {
    title: "Sắp xếp thứ tự",
    desc: "Di chuyển các file lên xuống để sắp xếp đúng thứ tự bạn muốn.",
  },
  {
    title: "Gộp & Tải về",
    desc: 'Nhấn nút "Gộp PDF" và tải file đã gộp về máy tính ngay lập tức.',
  },
];

const faqs = [
  {
    q: "Tôi có thể gộp bao nhiêu file PDF cùng lúc?",
    a: "Không giới hạn số lượng file. Bạn có thể gộp 2, 10, hay 50 file PDF cùng một lúc. Tất cả đều được xử lý trực tiếp trên trình duyệt nên không bị ảnh hưởng bởi giới hạn server.",
  },
  {
    q: "File PDF có bị mất chất lượng sau khi gộp không?",
    a: "Không. Công cụ gộp PDF của SuaPDF giữ nguyên 100% chất lượng gốc, bao gồm font chữ, hình ảnh, và cấu trúc trang. Không nén hay thay đổi nội dung bên trong.",
  },
  {
    q: "Gộp PDF trên điện thoại có được không?",
    a: "Có. Công cụ hoạt động trên mọi trình duyệt (Chrome, Safari, Firefox) và mọi thiết bị (máy tính, điện thoại, tablet). Không cần cài đặt phần mềm.",
  },
  {
    q: "File PDF của tôi có an toàn không?",
    a: "Tuyệt đối an toàn. Mọi quá trình xử lý đều diễn ra ngay trên trình duyệt của bạn bằng công nghệ JavaScript. File không bao giờ được tải lên bất kỳ máy chủ nào.",
  },
  {
    q: "Tôi có thể thay đổi thứ tự các file trước khi gộp không?",
    a: "Có. Sau khi chọn file, bạn có thể dùng nút mũi tên lên/xuống để sắp xếp lại thứ tự các file PDF trước khi gộp.",
  },
];

const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Hướng dẫn gộp nhiều file PDF thành một tài liệu
    </h2>
    <p style={{ marginBottom: 20 }}>
      <strong>SuaPDF.com</strong> cung cấp công cụ gộp PDF trực tuyến miễn phí giúp bạn kết hợp nhiều tài liệu PDF thành
      một file duy nhất chỉ trong vài giây. Công cụ hoạt động hoàn toàn trên trình duyệt, không cần cài đặt phần mềm hay
      đăng ký tài khoản.
    </p>
    <h3 style={{ fontSize: "1.2rem", fontWeight: "700", color: "#0f172a", marginTop: 24, marginBottom: 12 }}>
      Khi nào cần gộp file PDF?
    </h3>
    <ul style={{ paddingLeft: 20, marginBottom: 20 }}>
      <li style={{ marginBottom: 8 }}>
        Kết hợp nhiều hợp đồng, báo cáo, hóa đơn thành một file để gửi email tiện lợi.
      </li>
      <li style={{ marginBottom: 8 }}>Gộp các chương sách, slide bài giảng thành một tài liệu hoàn chỉnh.</li>
      <li style={{ marginBottom: 8 }}>
        Tổng hợp nhiều bản scan giấy tờ (CMND, bằng cấp, hồ sơ) vào một file PDF duy nhất.
      </li>
    </ul>
    <h3 style={{ fontSize: "1.2rem", fontWeight: "700", color: "#0f172a", marginTop: 24, marginBottom: 12 }}>
      Tại sao chọn SuaPDF để gộp PDF?
    </h3>
    <ul style={{ paddingLeft: 20 }}>
      <li style={{ marginBottom: 8 }}>
        <strong>Miễn phí 100%:</strong> Không giới hạn số lần sử dụng, không yêu cầu đăng ký.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>An toàn tuyệt đối:</strong> File được xử lý trên trình duyệt, không upload lên server.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>Nhanh chóng:</strong> Gộp file chỉ mất vài giây, không cần chờ upload/download.
      </li>
    </ul>
  </>
);

export default function MergePdfPage() {
  return (
    <ToolLandingPage
      toolId="merge-pdf"
      title="Gộp File PDF Online"
      subtitle="Kết hợp nhiều file PDF thành một tài liệu duy nhất. Sắp xếp thứ tự và gộp ngay trên trình duyệt, miễn phí."
      image="/icons/merge-pdf.jpg"
      color="#059669"
      uploadLabel="Chọn File PDF để Gộp"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
