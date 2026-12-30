import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router'
import { LogOut, type LucideIcon, Menu } from 'lucide-react'

import { type RoutePath, ROUTES } from '@/shared/config'
import { cn, useMediaQuery } from '@/shared/lib'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { PageContainer } from '@/shared/ui/page-container'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/shared/ui/sheet'
import { Skeleton } from '@/shared/ui/skeleton'
import { UserAvatar } from '@/shared/ui/user-avatar'

import { navLinkClass } from './nav-link-class'

export type HeaderNavItem = {
  to: string
  label: string
  Icon: LucideIcon
  /** After the label, e.g. the number of new requests. */
  badge?: ReactNode
}

type AccountProps = {
  /** Undefined while the profile loads. */
  fullName?: string
  /** The profile failed to load: the menu works without the name. */
  isError: boolean
  roleLabel: string
}

type UserHeaderProps = {
  navItems: HeaderNavItem[]
  /** Left out for a role without a profile (admin). */
  account?: AccountProps
  /** Where the brand leads; the home page by default. */
  brandTo?: RoutePath
  /** Short label next to the brand, e.g. "Admin". */
  brandBadge?: string
}

const brandClass =
  'flex shrink-0 items-center gap-2 rounded-sm font-bold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

/** Avatar, name and role. Nothing on error: the menu must work without the profile. */
function CurrentUser({ fullName, isError, roleLabel, large = false }: AccountProps & { large?: boolean }) {
  if (!fullName && isError) return null

  const avatarSize = large ? 'size-10' : 'size-8'
  return (
    <div className="flex min-w-0 items-center gap-3">
      {fullName ? (
        <UserAvatar
          fullName={fullName}
          className={avatarSize}
          fallbackClassName={large ? 'text-sm' : 'text-xs'}
        />
      ) : (
        <Skeleton aria-hidden className={cn('shrink-0 rounded-full', avatarSize)} />
      )}
      <div className="flex min-w-0 flex-col">
        {fullName ? (
          <span className={cn('truncate', large ? 'font-semibold' : 'max-w-40 text-sm font-medium')}>
            {fullName}
          </span>
        ) : (
          <Skeleton aria-hidden className="my-0.5 h-4 w-28 rounded-sm" />
        )}
        <span className="text-xs text-muted-foreground">{roleLabel}</span>
      </div>
    </div>
  )
}

/** Header of a signed-in user: desktop bar and a side menu on mobile. The role decides the sections. */
export function UserHeader({ navItems, account, brandTo = ROUTES.home, brandBadge }: UserHeaderProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const isDesktop = useMediaQuery('(min-width: 48rem)')

  // The menu belongs to the location it was opened on, so any navigation closes it.
  const [openOnKey, setOpenOnKey] = useState<string | null>(null)
  // Forget it after a navigation, so Back to that location does not reopen the menu.
  if (openOnKey !== null && openOnKey !== location.key) setOpenOnKey(null)
  const open = openOnKey === location.key && !isDesktop

  // TODO(F4): log out through the session. Until then the button does nothing.
  const logout = () => {}

  const brand = (
    <>
      {t('common.brand')}
      {brandBadge && (
        <Badge variant="secondary" className="tracking-normal">
          {brandBadge}
        </Badge>
      )}
    </>
  )

  return (
    <header className="relative z-40 border-b border-border bg-card">
      <PageContainer className="flex h-14 items-center gap-6 md:h-16 lg:gap-10">
        <Link to={brandTo} className={cn(brandClass, 'text-xl')}>
          {brand}
        </Link>

        <nav aria-label={t('header.navLabel')} className="hidden shrink-0 gap-1 md:flex">
          {navItems.map(({ to, label, badge }) => (
            <NavLink key={to} to={to} className={cn(navLinkClass, 'gap-2 hover:text-accent-foreground')}>
              {label}
              {badge}
            </NavLink>
          ))}
        </nav>

        <div className="grow" />

        <div className="hidden min-w-0 items-center gap-3 md:flex lg:gap-6">
          {account && <CurrentUser {...account} />}
          <Button type="button" variant="ghost" onClick={logout}>
            <LogOut aria-hidden />
            {t('header.logout')}
          </Button>
        </div>

        <Sheet open={open} onOpenChange={(next) => setOpenOnKey(next ? location.key : null)}>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              className="-mr-2 md:hidden"
              aria-label={t('header.openMenu')}
            >
              <Menu aria-hidden className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent aria-describedby={undefined} className="gap-2 px-3 pt-2 pb-6">
            <SheetTitle className="sr-only">{t('header.menu')}</SheetTitle>
            <div className="flex h-12 items-center justify-between pl-1">
              <Link to={brandTo} className={cn(brandClass, 'text-lg')}>
                {brand}
              </Link>
              <SheetClose />
            </div>
            {account && (
              <div className="border-b border-border px-1 pt-3 pb-4">
                <CurrentUser {...account} large />
              </div>
            )}
            <nav aria-label={t('header.navLabel')} className="flex flex-col gap-1 pt-2">
              {navItems.map(({ to, label, Icon, badge }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={cn(navLinkClass, 'h-12 gap-3 text-base hover:text-accent-foreground')}
                >
                  <Icon aria-hidden className="size-5" />
                  <span className="grow">{label}</span>
                  {badge}
                </NavLink>
              ))}
            </nav>
            <div className="mt-auto border-t border-border pt-3">
              <Button
                type="button"
                variant="ghost"
                className="h-12 w-full justify-start gap-3 px-3 text-base"
                onClick={logout}
              >
                <LogOut aria-hidden className="size-5" />
                {t('header.logout')}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </PageContainer>
    </header>
  )
}
