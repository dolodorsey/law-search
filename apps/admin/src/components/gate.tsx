import Link from "next/link";
export function AccessGate({ configured, signedIn, roles }: { configured: boolean; signedIn: boolean; roles: string[] }) {
  if (!configured) return <div className="gate"><span>Configuration required</span><h1>Connect the dedicated Supabase project</h1><p>The operations console will not use the shared MCP Gateway database. Add the dedicated project URL and publishable key when it exists.</p></div>;
  if (!signedIn) return <div className="gate"><span>Authentication required</span><h1>Sign in to operations</h1><p>Drafts, reviews, source health, and releases are protected by database roles.</p><Link className="button" href="/login">Sign in</Link></div>;
  if (!roles.some((role) => ["data_operator", "researcher", "reviewer", "senior_reviewer", "publisher", "admin"].includes(role))) return <div className="gate"><span>Access denied</span><h1>No operations role assigned</h1><p>Your account is authenticated but is not authorized to access legal operations.</p></div>;
  return null;
}
