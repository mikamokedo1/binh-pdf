import Link from 'next/link';

export default function Header() {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="navbar-brand">
          <img
            src="/favicon.svg"
            alt="SuaPDF"
            className="navbar-brand-icon"
            style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'contain' }}
          />
          SuaPDF
        </Link>
        <div className="navbar-links">
          <Link href="/#tools" className="navbar-link">Công cụ</Link>
          <Link href="/#features" className="navbar-link">Tính năng</Link>
          <Link href="/edit-pdf" className="navbar-link navbar-cta">Bắt đầu miễn phí</Link>
        </div>
      </div>
    </nav>
  );
}
