import Link from "next/link";

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="THE LAW home">
      <span className="brandMark" aria-hidden="true">TL</span>
      <span>THE LAW</span>
    </Link>
  );
}
