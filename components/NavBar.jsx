import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

export default function NavBar({ active }) {
  return (
    <header className="topnav">
      <div className="topnav-inner">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden="true">D</span>
          DSARP explained
        </Link>
        <nav className="topnav-links" aria-label="Pages">
          <Link href="/pipeline" className={active === "pipeline" ? "is-active" : ""}>
            Pipeline in simple words
          </Link>
          <Link href="/" className={active === "architecture" ? "is-active" : ""}>
            Architecture (C4)
          </Link>
          <Link href="/stages" className={active === "stages" ? "is-active" : ""}>
            Stages in depth
          </Link>
          <Link href="/story" className={active === "story" ? "is-active" : ""}>
            Watch a smell
          </Link>
          <a href="https://github.com/indudhara59/DSARP" className="topnav-gh">
            Source code
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
