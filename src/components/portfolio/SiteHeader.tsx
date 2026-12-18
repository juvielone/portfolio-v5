import { SECTIONS } from "@/content/data";
import JMark from "./JMark";
import ThemeToggle from "./ThemeToggle";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex max-w-[42rem] items-center justify-between gap-4 px-6 py-3 text-sm md:py-4">
        <a
          href="#about"
          aria-label="Juvie Lagos, back to top"
          className="-m-2 inline-flex p-2 text-primary transition-opacity duration-300 hover:opacity-75"
        >
          <JMark className="h-7 w-7" />
        </a>
        <div className="flex items-center gap-3 sm:gap-5">
          <nav aria-label="Sections">
            <ul className="flex gap-4 text-muted-foreground sm:gap-5">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="relative transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-400 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-foreground hover:after:scale-x-100"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
