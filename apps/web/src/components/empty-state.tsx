import Link from "next/link";

export function EmptyState({ title, body, action }: { title: string; body: string; action?: { label: string; href: string } }) {
  return (
    <div className="emptyState">
      <span className="eyebrow">Evidence first</span>
      <h2>{title}</h2>
      <p>{body}</p>
      {action ? <Link className="button secondary" href={action.href}>{action.label}</Link> : null}
    </div>
  );
}
