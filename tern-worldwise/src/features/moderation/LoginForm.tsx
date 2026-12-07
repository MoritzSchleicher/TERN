"use client";
import { useState, useRef } from "react";
import { fetchJson } from "@/shared/lib/http-client";
export default function LoginForm({ returnTo }: { returnTo: string }) {
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const lock = useRef(false);
  return <form onSubmit={async e => { e.preventDefault(); if(lock.current)return; lock.current=true; setBusy(true); setError(""); const data=new FormData(e.currentTarget); try { const result=await fetchJson<{returnTo:string}>("/api/admin/login",{method:"POST",body:JSON.stringify({name:data.get("name"),password:data.get("password"),returnTo})}); window.location.assign(result.returnTo); } catch(error) {setError((error as Error).message);} finally{lock.current=false;setBusy(false);} }}>
    <label htmlFor="admin-name">Adminname<input id="admin-name" name="name" autoComplete="username" required maxLength={100}/></label>
    <label htmlFor="admin-password">Passwort<input id="admin-password" name="password" type="password" autoComplete="current-password" required maxLength={1024}/></label>
    {error && <p role="alert">{error}</p>}<button disabled={busy}>{busy?"Anmeldung läuft …":"Anmelden"}</button>
  </form>;
}
