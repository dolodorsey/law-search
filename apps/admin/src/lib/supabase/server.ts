import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (values: { name: string; value: string; options: CookieOptions }[]) => {
        try { values.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* Server Components cannot always write cookies. */ }
      },
    },
  });
}

export async function getAdminUser() {
  const db = await getSupabase();
  if (!db) return { db: null, user: null, roles: [] as string[] };
  const { data: { user } } = await db.auth.getUser();
  if (!user) return { db, user: null, roles: [] as string[] };
  const { data } = await db.from("user_roles").select("role").eq("user_id", user.id);
  return { db, user, roles: (data ?? []).map((item) => String(item.role)) };
}
