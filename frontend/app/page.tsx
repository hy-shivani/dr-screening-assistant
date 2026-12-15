import { LandingNavbar } from '@/components/landing/navbar'
import { HeroSection } from '@/components/landing/hero-section'
import { AboutSection } from '@/components/landing/about-section'
import { HowItWorksSection } from '@/components/landing/how-it-works-section'
import { DrClassificationSection } from '@/components/landing/dr-classification-section'
import { TechnologySection } from '@/components/landing/technology-section'
import { ContactAndFooter } from '@/components/landing/contact-footer'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingNavbar />
      <main>
        <HeroSection />
        <AboutSection />
        <HowItWorksSection />
        <DrClassificationSection />
        <TechnologySection />
        <ContactAndFooter />
      </main>
    </div>
  )
}
