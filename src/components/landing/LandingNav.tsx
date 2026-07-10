import Link from 'next/link'

const NAV_LINKS: { href: string; label: string; isRoute?: boolean }[] = [
  { href: '#agents', label: 'Agents' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#pricing', label: 'Pricing' },
  { href: '/demo', label: 'Demo', isRoute: true },
]

export function LandingNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-border-secondary/60 bg-background/85 backdrop-blur-xl">
      <div className="landing-container flex h-[4.25rem] items-center justify-between gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground">
            <span className="text-sm font-bold text-background">M</span>
          </div>
          <span className="text-base font-semibold tracking-tight text-foreground">MediSync AI</span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) =>
            link.isRoute ? (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-secondary transition-colors duration-fast hover:text-foreground"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-secondary transition-colors duration-fast hover:text-foreground"
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/sign-in"
            className="hidden text-sm font-medium text-secondary transition-colors duration-fast hover:text-foreground sm:inline"
          >
            Sign in
          </Link>
          <a href="#request-demo" className="landing-btn-primary px-4 py-2 text-sm">
            Request a Demo
          </a>
        </div>
      </div>
    </header>
  )
}
