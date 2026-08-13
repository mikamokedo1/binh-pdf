import ToolLandingPage from "../../layouts/ToolLandingPage";
import "../../app/home.css";

export const metadata = {
  title: "Chỉnh Sửa PDF Trực Tuyến Miễn Phí - Thêm Văn Bản, Ký Tên, Chèn Ảnh | SuaPDF.com",
  description:
    "Chỉnh sửa file PDF trực tuyến miễn phí. Thêm văn bản, ký tên điện tử, chèn ảnh, vẽ tự do, highlight và đóng dấu. Xử lý an toàn 100% trên trình duyệt.",
  alternates: { canonical: "https://suapdf.com/edit-pdf" },
};

const steps = [
  {
    title: "Tải file PDF lên",
    desc: "Kéo thả hoặc nhấn chọn file PDF từ máy tính. File được xử lý ngay trên trình duyệt.",
  },
  {
    title: "Chỉnh sửa tùy ý",
    desc: "Thêm văn bản, ký tên, chèn ảnh, vẽ tự do, tô highlight hoặc đóng dấu tròn đỏ lên PDF.",
  },
  {
    title: "Tải file đã sửa",
    desc: 'Nhấn nút "Xuất PDF" để tải file đã chỉnh sửa về máy tính. Giữ nguyên chất lượng gốc.',
  },
];

const faqs = [
  {
    q: "Tôi có thể chỉnh sửa những gì trên PDF?",
    a: "SuaPDF hỗ trợ thêm văn bản (chọn font, cỡ chữ, màu sắc), ký tên điện tử, chèn ảnh, vẽ tự do bằng bút, tô highlight (đánh dấu), xóa trắng vùng (whiteout), và đóng dấu tròn đỏ chuyên nghiệp.",
  },
  {
    q: "File PDF có bị thay đổi chất lượng sau khi chỉnh sửa không?",
    a: "Không. Công cụ của SuaPDF chỉ thêm các lớp chỉnh sửa (annotation layer) lên trên nội dung gốc. Chất lượng trang, font chữ, và hình ảnh gốc được giữ nguyên 100%.",
  },
  {
    q: "Tôi có thể ký tên điện tử trên PDF không?",
    a: 'Có. Sử dụng công cụ "Ký tên" trong thanh toolbar để vẽ chữ ký trực tiếp bằng chuột hoặc bút cảm ứng. Chữ ký được chèn vào PDF như một hình ảnh trong suốt.',
  },
  {
    q: "Có cần cài đặt phần mềm không?",
    a: "Không cần cài đặt bất kỳ phần mềm nào. SuaPDF hoạt động trực tiếp trên trình duyệt web (Chrome, Safari, Firefox, Edge) trên mọi thiết bị.",
  },
  {
    q: "File PDF của tôi có an toàn không?",
    a: "Tuyệt đối an toàn. Toàn bộ quá trình chỉnh sửa được thực hiện bằng JavaScript ngay trên trình duyệt của bạn. File không bao giờ được tải lên bất kỳ máy chủ nào.",
  },
];

const seoContent = (
  <>
    <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#0f172a", marginBottom: 16 }}>
      Chỉnh sửa file PDF trực tuyến — Không cần Adobe Acrobat
    </h2>
    <p style={{ marginBottom: 20 }}>
      <strong>SuaPDF.com</strong> là công cụ chỉnh sửa PDF trực tuyến miễn phí hàng đầu Việt Nam. Thay vì phải mua bản
      quyền Adobe Acrobat hay cài đặt phần mềm nặng, bạn chỉ cần mở trình duyệt web và bắt đầu chỉnh sửa file PDF ngay
      lập tức.
    </p>
    <h3 style={{ fontSize: "1.2rem", fontWeight: "700", color: "#0f172a", marginTop: 24, marginBottom: 12 }}>
      Các tính năng chỉnh sửa PDF nổi bật
    </h3>
    <ul style={{ paddingLeft: 20, marginBottom: 20 }}>
      <li style={{ marginBottom: 8 }}>
        <strong>Thêm văn bản:</strong> Chèn chữ mới vào bất kỳ vị trí nào trên trang PDF. Tùy chỉnh font, cỡ chữ, màu
        sắc, in đậm/nghiêng.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>Ký tên điện tử:</strong> Vẽ chữ ký tay trực tiếp bằng chuột hoặc bút cảm ứng, chèn vào PDF.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>Chèn ảnh:</strong> Thêm logo, con dấu, ảnh chứng từ vào file PDF.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>Vẽ tự do:</strong> Dùng bút vẽ để ghi chú, khoanh tròn, gạch chân trên PDF.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>Highlight:</strong> Tô đánh dấu các đoạn văn bản quan trọng.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>Đóng dấu:</strong> Thêm dấu tròn đỏ chuyên nghiệp (stamp) vào tài liệu.
      </li>
    </ul>
    <h3 style={{ fontSize: "1.2rem", fontWeight: "700", color: "#0f172a", marginTop: 24, marginBottom: 12 }}>
      Tại sao chọn SuaPDF?
    </h3>
    <ul style={{ paddingLeft: 20 }}>
      <li style={{ marginBottom: 8 }}>
        <strong>Miễn phí 100%:</strong> Không giới hạn số lần sử dụng, không yêu cầu đăng ký tài khoản.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>Bảo mật tuyệt đối:</strong> File xử lý trên trình duyệt, không upload lên server nào.
      </li>
      <li style={{ marginBottom: 8 }}>
        <strong>Đa nền tảng:</strong> Hoạt động trên máy tính, điện thoại, tablet — mọi hệ điều hành.
      </li>
    </ul>
  </>
);

export default function EditPdfLandingPage() {
  return (
    <ToolLandingPage
      toolId="edit-pdf"
      title="Chỉnh Sửa PDF Online"
      subtitle="Thêm văn bản, ký tên, chèn ảnh, vẽ tự do và nhiều hơn nữa — trực tiếp trên trình duyệt, hoàn toàn miễn phí."
      image="/icons/edit-pdf.jpg"
      color="#4f46e5"
      uploadLabel="Chọn File PDF để Chỉnh Sửa"
      steps={steps}
      faqs={faqs}
      seoContent={seoContent}
    />
  );
}
