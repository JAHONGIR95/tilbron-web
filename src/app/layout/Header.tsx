import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router'
import { Menu, X } from 'lucide-react'

import { ROUTES } from '@/shared/config'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import { PageContainer } from '@/shared/ui/page-container'
import { Separator } from '@/shared/ui/separator'

const navLinkClass =
  'inline-flex h-10 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-[current=page]:bg-muted aria-[current=page]:text-foreground'

/** Guest header. Role-based items come with the session (hand-written auth). */
export function Header() {
  const { t } = useTranslation()
  const location = useLocation()
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)

  // The menu belongs to the location it was opened on, so any navigation closes it.
  const [openOnKey, setOpenOnKey] = useState<string | null>(null)
  const open = openOnKey === location.key

  const close = (returnFocus: boolean) => {
    setOpenOnKey(null)
    if (returnFocus) toggleRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenOnKey(null)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    // The menu and backdrop are positioned under the bar: keep the page still.
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
    }
  }, [open])

  return (
    <header className="relative z-40 border-b border-border bg-background">
      <PageContainer className="flex h-14 items-center gap-6 md:h-16">
        <Link
          to={ROUTES.home}
          className="rounded-sm text-xl font-bold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {t('common.brand')}
        </Link>

        <nav aria-label={t('header.navLabel')} className="hidden gap-1 md:flex">
          <NavLink to={ROUTES.tutorsCatalog} className={navLinkClass}>
            {t('header.tutors')}
          </NavLink>
        </nav>

        <div className="grow" />

        <div className="hidden items-center gap-2 md:flex">
          <Button asChild variant="ghost">
            <Link to={ROUTES.login}>{t('header.login')}</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to={ROUTES.register}>{t('header.register')}</Link>
          </Button>
        </div>

        <Button
          ref={toggleRef}
          type="button"
          variant="ghost"
          size="icon-lg"
          className="-mr-2 md:hidden"
          aria-label={open ? t('header.closeMenu') : t('header.openMenu')}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => (open ? close(false) : setOpenOnKey(location.key))}
        >
          {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
        </Button>
      </PageContainer>

      {open && (
        <div className="absolute inset-x-0 top-full md:hidden">
          <div
            aria-hidden
            className="fixed inset-x-0 top-14 bottom-0 bg-foreground/50"
            onClick={() => close(true)}
          />
          <nav
            id={menuId}
            aria-label={t('header.navLabel')}
            className="relative flex flex-col gap-1 border-t border-border bg-card px-4 pt-2 pb-4 shadow-md"
          >
            <NavLink to={ROUTES.home} end className={cn(navLinkClass, 'h-12 text-base')}>
              {t('header.home')}
            </NavLink>
            <NavLink to={ROUTES.tutorsCatalog} className={cn(navLinkClass, 'h-12 text-base')}>
              {t('header.tutors')}
            </NavLink>
            <Separator className="my-2" />
            <div className="flex flex-col gap-2">
              <Button asChild variant="outline" size="lg" className="w-full">
                <Link to={ROUTES.login}>{t('header.login')}</Link>
              </Button>
              <Button asChild size="lg" className="w-full">
                <Link to={ROUTES.register}>{t('header.register')}</Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
