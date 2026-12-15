import { useEffect, useRef, useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Building2,
  Cpu,
  Layers,
  Compass,
  Target,
  Scale,
  Hourglass,
  Menu,
  X,
} from 'lucide-react'
import logo from './assets/TLlogolowqual.png'
import './App.css'

const GROUP_NAME = 'TrustLogiq'

const NAV_ITEMS = [
  { label: 'ABOUT', href: '#about' },
  { label: 'INVESTMENT FOCUS', href: '#focus' },
  { label: 'APPROACH', href: '#approach' },
  { label: 'PARTNERSHIPS', href: '#partnerships' },
  { label: 'CONTACT', href: '#contact' },
]

const FOCUS_AREAS = [
  {
    number: '01',
    title: 'Businesses & Ventures',
    description:
      'Selective engagement with businesses and entrepreneurial ventures offering distinctive potential for sustainable development and long-term value creation.',
    icon: <Building2 className="w-8 h-8" />,
  },
  {
    number: '02',
    title: 'Technology & Innovation',
    description:
      'Exploring opportunities across artificial intelligence, digital infrastructure, emerging technologies and evolving business models.',
    icon: <Cpu className="w-8 h-8" />,
  },
  {
    number: '03',
    title: 'Digital & Alternative Assets',
    description:
      'Evaluating selected opportunities in digital assets and alternative investment markets through an independent and risk-conscious perspective.',
    icon: <Layers className="w-8 h-8" />,
  },
]

const PRINCIPLES = [
  {
    number: '01',
    title: 'Independent Thinking',
    description: 'Decisions shaped by independent analysis rather than market sentiment.',
    icon: <Compass className="w-8 h-8" />,
  },
  {
    number: '02',
    title: 'Selective Engagement',
    description: 'A focused approach to opportunities with a clear strategic rationale.',
    icon: <Target className="w-8 h-8" />,
  },
  {
    number: '03',
    title: 'Analytical Discipline',
    description: 'Thorough evaluation of potential, fundamentals and associated risks.',
    icon: <Scale className="w-8 h-8" />,
  },
  {
    number: '04',
    title: 'Long-Term Perspective',
    description: 'Emphasis on sustainable development rather than short-term momentum.',
    icon: <Hourglass className="w-8 h-8" />,
  },
]

function App() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const bandVideoRef = useRef(null)

  // Load and play the band video only while it is near the viewport;
  // pause it off-screen and never autoplay for reduced-motion users.
  useEffect(() => {
    const video = bandVideoRef.current
    if (!video) return undefined
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!video.getAttribute('src')) {
              video.setAttribute('src', video.dataset.src)
            }
            if (!reducedMotion) {
              video.play().catch(() => {})
            }
          } else {
            video.pause()
          }
        })
      },
      { threshold: 0.15 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header / Navigation – Block 01 */}
      <header className="border-b border-border/40 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <a href="#top" aria-label={`${GROUP_NAME} home`} className="shrink-0">
              <img src={logo} alt={GROUP_NAME} className="h-12 w-auto" />
            </a>
            <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-xs tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <button
              type="button"
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
          {mobileNavOpen && (
            <nav aria-label="Mobile" className="md:hidden flex flex-col gap-3 pt-4 pb-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="text-sm tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Hero – Block 02 (existing earth/world background and animation preserved) */}
      <section id="top" className="hero-background py-20 lg:py-32 relative">
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-4xl mx-auto">
            <p className="text-xs lg:text-sm tracking-[0.18em] sm:tracking-[0.3em] text-primary mb-6 px-2 leading-relaxed">
              INDEPENDENT PRIVATE INVESTMENT GROUP
            </p>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              <span className="text-animate">Independent by nature.</span>
              <span className="text-primary block mt-2">Selective by conviction.</span>
            </h1>
            <p className="text-xl lg:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              We identify and pursue opportunities across businesses, technologies and emerging
              markets — guided by independent thinking and a long-term perspective.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="enhanced-glow text-lg px-8 py-6">
                <a href="#approach">OUR APPROACH</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* About – Block 03 (replaces former live-market-data area) */}
      <section id="about" className="py-20 section-overlay scroll-mt-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl lg:text-4xl font-bold mb-8">
              <span className="text-glow">A Different Perspective on Investment.</span>
            </h2>
            <p className="text-lg lg:text-xl text-muted-foreground mb-6">
              We are an independent private investment group guided by entrepreneurial thinking,
              analytical discipline and a long-term perspective.
            </p>
            <p className="text-lg lg:text-xl text-muted-foreground mb-6">
              Our approach is built around identifying opportunities, understanding their
              underlying potential and making considered investment decisions.
            </p>
            <p className="text-lg lg:text-xl text-muted-foreground">
              We believe that meaningful value emerges where sound judgment meets vision,
              experience and the willingness to think independently.
            </p>
          </div>
        </div>
      </section>

      {/* Investment Focus – Block 04 (replaces former product/feature area, cards reused) */}
      <section id="focus" className="features-background py-20 relative scroll-mt-24">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              <span className="text-glow">Where We See Opportunity.</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Our investment interests span selected areas where entrepreneurial ambition,
              technological progress and evolving markets create new opportunities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {FOCUS_AREAS.map((area) => (
              <Card key={area.number} className="card-hover enhanced-glow card-background-blur">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit enhanced-glow">
                    <div className="text-primary">{area.icon}</div>
                  </div>
                  <p className="text-sm tracking-widest text-primary mb-2">{area.number}</p>
                  <CardTitle className="text-xl mb-2">{area.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center text-muted-foreground">
                    {area.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Investment Approach – Block 05 (replaces former features area, cards reused) */}
      <section id="approach" className="py-20 section-overlay scroll-mt-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              <span className="text-glow">Conviction Over Convention.</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We believe that successful investment begins long before capital is committed. It
              starts with understanding, critical evaluation and the ability to recognize
              opportunities beyond conventional perspectives.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {PRINCIPLES.map((principle) => (
              <Card key={principle.number} className="card-hover enhanced-glow card-background-blur">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit enhanced-glow">
                    <div className="text-primary">{principle.icon}</div>
                  </div>
                  <p className="text-sm tracking-widest text-primary mb-2">{principle.number}</p>
                  <CardTitle className="text-xl mb-2">{principle.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center text-muted-foreground">
                    {principle.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Visual band between Approach and Partnerships (like General Atlantic's
          "turning-world" cover). Background video: seals diving underwater in
          South Africa by Zlatin Georgiev via Pexels (Free License), transcoded
          to a seamless ping-pong loop. Purely decorative. */}
      <div
        className="relative overflow-hidden h-[clamp(260px,42vh,480px)]"
        aria-hidden="true"
      >
        <video
          ref={bandVideoRef}
          className="absolute inset-0 h-full w-full object-cover"
          data-src="/videos/seal-loop.mp4"
          poster="/videos/seal-poster.jpg"
          muted
          loop
          playsInline
          preload="none"
          tabIndex={-1}
        />
        <div className="sunrise-glow" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#101B2A]/45 via-transparent to-[#101B2A]/55" />
      </div>

      {/* Partnerships – Block 06 (replaces former news/community area) */}
      <section id="partnerships" className="py-20 section-overlay scroll-mt-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl lg:text-4xl font-bold mb-8">
              <span className="text-glow">
                The Right Opportunities Begin with the Right Connections.
              </span>
            </h2>
            <p className="text-lg lg:text-xl text-muted-foreground mb-6">
              We welcome conversations with entrepreneurs, business owners, innovators and
              strategic partners who share an interest in developing meaningful opportunities.
            </p>
            <p className="text-lg lg:text-xl text-muted-foreground mb-8">
              Our focus is on substance, mutual understanding and the potential for long-term
              collaboration.
            </p>
            <Button asChild size="lg" variant="outline" className="enhanced-glow text-lg px-8 py-6">
              <a href="mailto:jk@trustlogiq.de">START A CONVERSATION</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Contact – Block 07 */}
      <section id="contact" className="py-20 section-overlay scroll-mt-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl lg:text-4xl font-bold mb-8">
              <span className="text-glow">Let&apos;s Explore What&apos;s Possible.</span>
            </h2>
            <p className="text-lg lg:text-xl text-muted-foreground mb-8">
              For selected business opportunities, strategic partnerships and investment-related
              enquiries, we welcome direct contact.
            </p>
            <Button asChild size="lg" className="enhanced-glow text-lg px-8 py-6">
              <a href="mailto:jk@trustlogiq.de">GET IN TOUCH</a>
            </Button>
            <p className="text-sm text-muted-foreground mt-4">
              <a
                href="mailto:jk@trustlogiq.de"
                className="hover:text-foreground underline underline-offset-4 transition-colors"
              >
                jk@trustlogiq.de
              </a>
            </p>

            {/*
              Contact form adapted from the holzseb site (JunisRizal/holzseb):
              same field pattern and honeypot anti-spam field, fields reduced to
              what this corporate site needs. Delivery via FormSubmit to the
              confirmed address above (first submission triggers an activation
              email that the mailbox owner must confirm once).
            */}
            <form
              method="POST"
              action="https://formsubmit.co/jk@trustlogiq.de"
              className="max-w-xl mx-auto mt-12 text-left"
            >
              <input type="text" name="_honeypot" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <input type="hidden" name="_subject" value="New enquiry via trustlogiq.de contact form" />
              <input type="hidden" name="_next" value="http://trustlogiq.de/danke/" />
              <input type="hidden" name="_captcha" value="false" />
              <input type="hidden" name="_template" value="table" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="vorname" className="block text-sm text-muted-foreground mb-2">
                    First name *
                  </label>
                  <Input id="vorname" name="vorname" type="text" autoComplete="given-name" required />
                </div>
                <div>
                  <label htmlFor="nachname" className="block text-sm text-muted-foreground mb-2">
                    Last name
                  </label>
                  <Input id="nachname" name="nachname" type="text" autoComplete="family-name" />
                </div>
                <div>
                  <label htmlFor="firma" className="block text-sm text-muted-foreground mb-2">
                    Company
                  </label>
                  <Input id="firma" name="firma" type="text" autoComplete="organization" />
                </div>
                <div>
                  <label htmlFor="telefon" className="block text-sm text-muted-foreground mb-2">
                    Phone
                  </label>
                  <Input id="telefon" name="telefon" type="tel" autoComplete="tel" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="email" className="block text-sm text-muted-foreground mb-2">
                    Email *
                  </label>
                  <Input id="email" name="email" type="email" autoComplete="email" required />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="anliegen" className="block text-sm text-muted-foreground mb-2">
                    Enquiry type
                  </label>
                  <select
                    id="anliegen"
                    name="anliegen"
                    className="flex h-10 w-full rounded-md border border-input bg-[#172536] px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-transparent"
                    defaultValue="Partnership"
                  >
                    <option>Partnership</option>
                    <option>Business opportunity</option>
                    <option>Investment-related enquiry</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="message" className="block text-sm text-muted-foreground mb-2">
                    Message *
                  </label>
                  <Textarea id="message" name="message" rows={5} required />
                </div>
              </div>
              <Button type="submit" size="lg" className="enhanced-glow text-lg px-8 py-6 mt-6 w-full sm:w-auto">
                SEND MESSAGE
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer – Block 08 */}
      <footer className="border-t border-border/40 py-8 section-overlay">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <img src={logo} alt={GROUP_NAME} className="h-10 w-auto" />
          </div>
          <p className="font-semibold mb-1">{GROUP_NAME}</p>
          <p className="text-muted-foreground mb-4">Independent Private Investment Group</p>
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-4 text-sm">
            <a href="/privacy/" className="text-muted-foreground hover:text-foreground transition-colors">
              Privacy Policy
            </a>
            <a href="/legal-notice/" className="text-muted-foreground hover:text-foreground transition-colors">
              Legal Notice
            </a>
            <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">
              Contact
            </a>
          </nav>
          <p className="text-muted-foreground">© 2026 {GROUP_NAME}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
