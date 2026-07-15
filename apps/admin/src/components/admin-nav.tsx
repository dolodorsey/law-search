import Link from "next/link";
const items = [["Operations", "/"], ["Jurisdictions", "/jurisdictions"], ["Sources", "/sources"], ["Imports", "/imports"], ["Review queue", "/reviews"], ["Releases", "/releases"], ["Audit", "/audit"]] as const;
export function AdminNav() { return <aside className="adminNav"><Link className="adminBrand" href="/"><span>TL</span><div><strong>THE LAW</strong><small>Operations</small></div></Link><nav>{items.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}</nav><footer>Evidence before publication</footer></aside>; }
