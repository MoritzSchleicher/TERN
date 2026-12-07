import { safeReturnTo } from "@/server/auth/password";
import LoginForm from "@/features/moderation/LoginForm";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) { return <section><h1>Admin-Anmeldung</h1><p>Melde dich an, um den Beitrag zu prüfen.</p><LoginForm returnTo={safeReturnTo((await searchParams).returnTo)} /></section>; }
