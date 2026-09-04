import Link from "next/link";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Breadcrumb from "../components/Breadcrumb";
import FileDropzone from "../components/FileDropzone";
import { ShieldCheck, Zap, Lock, ChevronDown, CheckCircle2 } from "lucide-react";

/**
 * ToolLandingPage — SEO Landing Page chuẩn cho mỗi công cụ PDF.
 *
 * Props:
 * - toolId: string (e.g. 'merge-pdf')
 * - title: string (H1)
 * - subtitle: string
 * - icon: string (emoji)
 * - color: string (hex, brand color for this tool)
 * - uploadLabel: string (e.g. "Tải file PDF lên để gộp")
 * - steps: Array<{ title: string, desc: string }>
 * - faqs: Array<{ q: string, a: string }>
 * - seoContent: JSX or string (rich text SEO article below FAQ)
 * - children: optional extra content
 */
export default function ToolLandingPage({
  toolId,
  title,
  subtitle,
  icon,
  image,
  color = "#ef4444",
  uploadLabel = "Chọn File PDF",
  dropzoneTitle = "Kéo thả file PDF vào đây",
  accept = ".pdf,application/pdf",
  multiple,
  steps = [],
  faqs = [],
  seoContent,
  children,
}) {
  return (
    <div className="home-page" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />

      {/* Hero Section */}
      <section
        style={{
          padding: "60px 20px 50px",
          textAlign: "center",
          background: "linear-gradient(180deg, #fafbfc 0%, #ffffff 100%)",
        }}
      >
        <div style={{ maxWidth: "700px", margin: "0 auto" }}>
          {/* Breadcrumb */}
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Breadcrumb items={[{ label: title }]} />
          </div>

          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: 20,
              background: `${color}10`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              overflow: "hidden",
            }}
          >
            {image ? (
              <img src={image} alt={title} width={64} height={64} style={{ width: 64, height: 64, borderRadius: 12, objectFit: "cover" }} />
            ) : (
              <span style={{ fontSize: 36 }}>{icon}</span>
            )}
          </div>

          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: "800",
              color: "#0f172a",
              marginBottom: "12px",
              lineHeight: 1.2,
            }}
          >
            {title}
          </h1>
          <p
            style={{
              fontSize: "1.15rem",
              color: "#64748b",
              maxWidth: "560px",
              margin: "0 auto 32px",
              lineHeight: 1.6,
            }}
          >
            {subtitle}
          </p>

          {/* Functional Dropzone — handles file upload & redirect to editor */}
          <FileDropzone
            variant="tool"
            toolId={toolId}
            color={color}
            uploadLabel={uploadLabel}
            dropzoneTitle={dropzoneTitle}
            multiple={multiple ?? (toolId === "merge-pdf" || toolId === "jpg-to-pdf")}
            accept={accept}
          />

          {/* Trust bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 32,
              marginTop: 28,
              flexWrap: "wrap",
              fontSize: "0.85rem",
              color: "#64748b",
            }}
          >
            <span style={{ display: "flex", alignItems: "center" }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ marginRight: 4 }}
              >
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>{" "}
              An toàn 100%
            </span>
            <span style={{ display: "flex", alignItems: "center" }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ marginRight: 4 }}
              >
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>{" "}
              Xử lý trên trình duyệt
            </span>
            <span style={{ display: "flex", alignItems: "center" }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ marginRight: 4 }}
              >
                <path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 1 0 0-8c-2 0-4 1.33-6 4Z" />
              </svg>{" "}
              Không giới hạn
            </span>
          </div>
        </div>
      </section>

      {/* How It Works — Step by Step */}
      {steps.length > 0 && (
        <section style={{ padding: "60px 20px", backgroundColor: "#f8fafc" }}>
          <div style={{ maxWidth: "900px", margin: "0 auto" }}>
            <h2
              style={{
                textAlign: "center",
                fontSize: "1.75rem",
                fontWeight: "800",
                color: "#0f172a",
                marginBottom: "40px",
              }}
            >
              Cách sử dụng — Chỉ 3 bước đơn giản
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${Math.min(steps.length, 3)}, 1fr)`,
                gap: "32px",
              }}
            >
              {steps.map((step, i) => (
                <div
                  key={i}
                  style={{
                    textAlign: "center",
                    padding: "28px 20px",
                    backgroundColor: "#ffffff",
                    borderRadius: 16,
                    border: "1px solid #f1f5f9",
                    boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      background: `linear-gradient(135deg, ${color}, ${color}cc)`,
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.2rem",
                      fontWeight: "700",
                      margin: "0 auto 16px",
                    }}
                  >
                    {i + 1}
                  </div>
                  <h3
                    style={{
                      fontSize: "1.05rem",
                      fontWeight: "700",
                      color: "#0f172a",
                      marginBottom: 8,
                    }}
                  >
                    {step.title}
                  </h3>
                  <p style={{ fontSize: "0.9rem", color: "#64748b", lineHeight: 1.6 }}>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {faqs.length > 0 && (
        <section style={{ padding: "60px 20px", backgroundColor: "#ffffff" }}>
          <div style={{ maxWidth: "800px", margin: "0 auto" }}>
            <h2
              style={{
                textAlign: "center",
                fontSize: "1.75rem",
                fontWeight: "800",
                color: "#0f172a",
                marginBottom: "32px",
              }}
            >
              Câu hỏi thường gặp
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {faqs.map((faq, i) => (
                <details
                  key={i}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 12,
                    padding: "0",
                    overflow: "hidden",
                    backgroundColor: "#fafbfc",
                  }}
                >
                  <summary
                    style={{
                      padding: "16px 20px",
                      cursor: "pointer",
                      fontWeight: "600",
                      color: "#0f172a",
                      fontSize: "1rem",
                      listStyle: "none",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    {faq.q}
                    <span style={{ fontSize: "1.2rem", color: "#94a3b8" }}>▼</span>
                  </summary>
                  <div
                    style={{
                      padding: "0 20px 16px",
                      color: "#475569",
                      lineHeight: 1.7,
                      fontSize: "0.95rem",
                    }}
                  >
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Rich SEO Content */}
      {seoContent && (
        <section
          style={{
            padding: "60px 20px",
            backgroundColor: "#f8fafc",
            borderTop: "1px solid #f1f5f9",
          }}
        >
          <div
            style={{
              maxWidth: "900px",
              margin: "0 auto",
              color: "#334155",
              lineHeight: 1.8,
              fontSize: "0.95rem",
            }}
          >
            {seoContent}
          </div>
        </section>
      )}

      {children}

      <div style={{ flex: 1 }} />
      <Footer />
    </div>
  );
}
