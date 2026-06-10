import Link from "next/link";
import { APPS } from "@/lib/apps-registry";
import { BottomNav } from "@/components/shell/BottomNav";
import { SignOutButton } from "@/components/shell/SignOutButton";

export default function HomePage() {
  return (
    <div className="app">
      <main className="page">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <h1 className="page-title">Hub</h1>
            <p className="page-sub">your projects, one place</p>
          </div>
          <SignOutButton />
        </div>
        <div className="tiles">
          {APPS.map((a) =>
            a.enabled ? (
              <Link key={a.id} href={a.href} className="tile" style={{ "--tc": a.color } as React.CSSProperties}>
                <span className="tic"><svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: a.icon }} /></span>
                <span>
                  <span className="tname">{a.name}</span>
                  <span className="tdesc" style={{ display: "block" }}>{a.desc}</span>
                </span>
              </Link>
            ) : (
              <div key={a.id} className="tile disabled" style={{ "--tc": a.color } as React.CSSProperties}>
                <span className="tic"><svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: a.icon }} /></span>
                <span>
                  <span className="tname">{a.name}</span>
                  <span className="tdesc" style={{ display: "block" }}>{a.desc}</span>
                </span>
                <span className="soon">Coming soon</span>
              </div>
            ),
          )}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
