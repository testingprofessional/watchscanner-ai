import Link from "next/link";

export default function ScanButton() {
  return (
    <Link href="/scanner" className="scan-button">
      <span>◎</span>
      Start horloge scan
      <span>→</span>
    </Link>
  );
}