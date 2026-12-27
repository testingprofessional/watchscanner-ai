import Link from "next/link";

export default function Header() {
  return (
    <header className="header">
      <Link href="/" className="logo">
        <span className="logo-icon">W</span>
        <span>WatchScanner AI</span>
      </Link>

      <span className="header-label">AI WATCH IDENTIFICATION</span>
    </header>
  );
}