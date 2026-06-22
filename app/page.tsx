"use client";
import { FiGithub, FiTwitter, FiLinkedin, FiYoutube } from "react-icons/fi";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { CozyDeskScene } from "@/components/pixel/cozy-desk-scene";

const socials = [
  { href: "https://github.com/vtshah", label: "GitHub", icon: FiGithub },
  { href: "https://x.com/_VineetShah", label: "Twitter", icon: FiTwitter },
  { href: "https://www.linkedin.com/in/vtshah/", label: "LinkedIn", icon: FiLinkedin },
  { href: "https://www.youtube.com/@VineetShahT", label: "YouTube", icon: FiYoutube },
];

function RetroLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-retro-accent underline decoration-2 underline-offset-2 hover:bg-retro-accent/20"
    >
      {children}
    </Link>
  );
}

export default function Portfolio() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="max-w-3xl mx-auto w-full px-4 py-10 flex-grow">
        {/* Hero */}
        <header className="mb-10">
          <div className="flex justify-end mb-4">
            <ThemeToggle />
          </div>

          <CozyDeskScene />

          <div className="text-center mt-6">
            <h1 className="font-pixel text-2xl sm:text-3xl leading-tight text-retro-ink">
              Vineet Shah
            </h1>
            <p className="font-pixel text-[10px] sm:text-xs text-retro-accent mt-3 tracking-wide">
              SOFTWARE ENGINEER
            </p>
            <p className="text-base text-retro-ink/70 mt-2">
              psst — move your mouse, click the desk, find the secret
              <span className="font-pixel text-[8px] align-middle"> ↑↑↓↓←→←→ B A</span>
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 mt-5">
            {socials.map(({ href, label, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                aria-label={label}
                className="pixel-btn w-11 h-11 text-retro-ink"
              >
                <Icon size={20} />
              </Link>
            ))}
          </div>
        </header>

        {/* About */}
        <section className="mb-10">
          <h2 className="font-pixel text-base text-retro-ink mb-2">About</h2>
          <div className="pixel-divider mb-5" />
          <div className="pixel-card p-5 space-y-4 text-retro-ink/90 leading-relaxed">
            <p>
              Hi, I'm Vineet! I'm a founding engineer at{" "}
              <RetroLink href="https://www.getflipturn.com">Flipturn</RetroLink>, an EV
              charging platform. Previously, I worked at{" "}
              <RetroLink href="https://www.samsara.com">Samsara</RetroLink>, an IOT company.
            </p>
            <p>
              I studied computer science at the University of Maryland, College Park.
            </p>
            <p>
              I interned at{" "}
              <RetroLink href="https://www.samsara.com">Samsara</RetroLink>,{" "}
              <RetroLink href="https://aws.amazon.com">AWS</RetroLink>,{" "}
              <RetroLink href="https://www.finra.org">FINRA</RetroLink>, and{" "}
              <RetroLink href="https://www.weatherbug.com">Weatherbug</RetroLink>.
            </p>
            <p>
              Outside of work, I also did a VC fellowship at{" "}
              <RetroLink href="https://www.comma.vc">Comma Capital</RetroLink>, and served on
              the board for the{" "}
              <RetroLink href="https://www.yja.org">Young Jains of America</RetroLink>.
            </p>
          </div>
        </section>

        {/* Projects */}
        <section>
          <h2 className="font-pixel text-base text-retro-ink mb-2">Projects</h2>
          <div className="pixel-divider mb-5" />
          <div className="pixel-card p-8 text-center">
            <p className="font-pixel text-xs text-retro-ink animate-pulse">
              ▹ COMING SOON ◃
            </p>
            <p className="text-retro-ink/60 mt-3">loading next level…</p>
          </div>
        </section>
      </div>

      <footer className="py-8 text-center text-retro-ink/60">
        Built with{" "}
        <RetroLink href="https://exponent.run">exponent.run</RetroLink>
      </footer>
    </div>
  );
}
