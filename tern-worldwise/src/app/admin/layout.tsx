import Link from "next/link";
import "./admin.css";
export const dynamic = "force-dynamic";
export default function AdminLayout({ children }: { children: React.ReactNode }) { return <main className="admin-shell"><header><a href="/admin">TERN · Redaktion</a><Link href="/">Zum Spiel</Link></header>{children}</main>; }
