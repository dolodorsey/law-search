"use client";
import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";

export function LoginForm() {
  const [message, setMessage] = useState("");
  const submit = async (formData: FormData) => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return setMessage("Supabase is not configured.");
    const client = createBrowserClient(url, key);
    const { error } = await client.auth.signInWithPassword({ email: String(formData.get("email")), password: String(formData.get("password")) });
    if (error) return setMessage(error.message);
    window.location.href = "/";
  };
  return <form className="loginForm" action={submit}><input type="email" name="email" placeholder="Email" required /><input type="password" name="password" placeholder="Password" required /><button className="button" type="submit">Sign in</button><p>{message}</p></form>;
}
