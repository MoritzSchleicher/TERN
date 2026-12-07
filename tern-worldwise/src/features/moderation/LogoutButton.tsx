"use client";
import { useState } from "react";
import { fetchJson } from "@/shared/lib/http-client";
export default function LogoutButton() { const [error,setError]=useState("");return <><button onClick={async()=>{try{await fetchJson("/api/admin/logout",{method:"POST"});window.location.assign("/admin/login");}catch(e){setError((e as Error).message);}}}>Abmelden</button>{error&&<p role="alert">{error}</p>}</>; }
