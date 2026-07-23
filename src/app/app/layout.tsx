import Link from "next/link";
import { AppNav } from "@/components/AppNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link href="/" className="fp-brand">
          Foodprint
        </Link>
        <AppNav />
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
}
