import { CtaSection } from './CtaSection'
import { FeaturedTutorsSection } from './FeaturedTutorsSection'
import { HeroSection } from './HeroSection'
import { HowItWorksSection } from './HowItWorksSection'
import { SubjectsSection } from './SubjectsSection'

export function HomePage() {
  return (
    <>
      <HeroSection />
      <SubjectsSection />
      <FeaturedTutorsSection />
      <HowItWorksSection />
      <CtaSection />
    </>
  )
}
