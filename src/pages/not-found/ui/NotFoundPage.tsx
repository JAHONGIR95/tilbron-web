import { PageContainer } from '@/shared/ui/page-container'
import { NotFoundView } from '@/shared/ui/state-views'

export function NotFoundPage() {
  return (
    <PageContainer className="flex flex-1 items-center justify-center">
      <NotFoundView />
    </PageContainer>
  )
}
