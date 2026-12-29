import { useTranslation } from 'react-i18next'

import { PageContainer } from '@/shared/ui/page-container'

export function HowItWorksSection() {
  const { t } = useTranslation()
  const steps = t('home.how.steps', { returnObjects: true })

  return (
    <section aria-labelledby="how-title" className="border-y border-border bg-card">
      <PageContainer className="flex flex-col gap-6 py-12 lg:py-16">
        <h2 id="how-title" className="text-2xl font-semibold tracking-tight">
          {t('home.how.title')}
        </h2>
        <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="flex flex-col gap-3 rounded-lg border border-border bg-background p-6"
            >
              <span
                aria-hidden
                className="grid size-10 place-items-center rounded-full bg-accent font-bold text-accent-foreground"
              >
                {index + 1}
              </span>
              <h3 className="text-xl font-semibold">{step.title}</h3>
              <p className="text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </PageContainer>
    </section>
  )
}
