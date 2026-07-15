import Link from "next/link";
import { Brand } from "./brand";

const navigation = [
  ["Locations", "/locations"], ["Topics", "/topics"], ["Updates", "/updates"], ["Ask", "/ask"], ["Saved", "/saved"],
] as const;

export function SiteHeader() {
  return (
    <header className="siteHeader">
      <div className="headerInner">
        <Brand />
        <nav aria-label="Primary navigation">
          {navigation.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <Link className="headerSearch" href="/search">Search</Link>
      </div>
    </header>
  );
}
