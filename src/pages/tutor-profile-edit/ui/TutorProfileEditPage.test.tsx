import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { getMyTutor, updateMyTutor } from '@/shared/mocks/db'
import { setDevRole } from '@/shared/mocks/dev-role'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { TutorProfileEditPage } from './TutorProfileEditPage'

const meUrl = `${API_URL}/tutors/me`
const WARNING = 'Profilingiz hali tasdiqlanmagan'
const BIO = 'Ingliz tilidan 6 yillik tajriba. Darslar suhbat va yozma mashqlar bilan oʻtadi.'
const serverError = () =>
  HttpResponse.json({ message: 'x', error: 'Internal Server Error', statusCode: 500 }, { status: 500 })

function renderPage() {
  renderWithProviders(
    <>
      <TutorProfileEditPage />
      <Toaster />
    </>,
  )
  return userEvent.setup()
}
const findPrice = () => screen.findByRole('textbox', { name: 'Soatlik narx' })
const bioField = () => screen.getByRole('textbox', { name: 'Bio' })
const save = () => screen.getByRole('button', { name: 'Saqlash' })
const preview = () => screen.getByRole('complementary', { name: 'Koʻrinish' })

beforeEach(() => setDevRole('tutor'))
afterEach(() => {
  toast.dismiss()
  server.events.removeAllListeners()
})

describe('TutorProfileEditPage', () => {
  it('prefills the form; an approved tutor sees no warning', async () => {
    renderPage()

    expect(await findPrice()).toHaveValue('150 000')
    expect(bioField()).toHaveValue(getMyTutor().bio)
    expect(screen.getByText(`${getMyTutor().bio.length} / 500`)).toBeInTheDocument()
    expect(screen.queryByText(WARNING)).not.toBeInTheDocument()
    expect(within(preview()).getByRole('link', { name: /Profilni koʻrish/ })).toHaveAttribute('href', '/tutors/1')
  })

  it('warns a tutor who is not approved, without a link to the missing public profile', async () => {
    server.use(http.get(meUrl, () => HttpResponse.json({ ...getMyTutor(), isApproved: false })))
    renderPage()

    expect(await screen.findByText(WARNING)).toBeInTheDocument()
    expect(await findPrice()).toBeEnabled()
    expect(within(preview()).queryByRole('link')).not.toBeInTheDocument()
  })

  it('sends the price in tiyin and the trimmed bio, then shows the toast', async () => {
    let body: unknown
    server.events.on('request:start', async ({ request }) => {
      if (request.method === 'PATCH') body = await request.clone().json()
    })
    const user = renderPage()
    const price = await findPrice()
    await user.clear(price)
    await user.type(price, '175000')
    await user.clear(bioField())
    await user.type(bioField(), ` ${BIO} `)
    expect(within(preview()).getByText(/^175\s000\ssoʻm$/)).toBeInTheDocument()
    await user.click(save())

    expect(await screen.findByText('Profil saqlandi')).toBeInTheDocument()
    expect(body).toEqual({ pricePerHourTiyin: 17_500_000, bio: BIO })
    await waitFor(() => expect(bioField()).toHaveValue(BIO))
    expect(price).toHaveValue('175 000')
  })

  it('invalid fields: messages, focus on the first one, no request', async () => {
    const onPatch = vi.fn()
    server.use(http.patch(meUrl, onPatch))
    const user = renderPage()
    const price = await findPrice()
    await user.clear(price)
    await user.clear(bioField())
    await user.type(bioField(), 'IELTS 8.0')
    await user.click(save())

    expect(await screen.findByText('Soatlik narxni kiriting')).toBeInTheDocument()
    expect(price).toHaveAttribute('aria-invalid', 'true')
    expect(price).toHaveAccessibleDescription('Soatlik narxni kiriting')
    expect(price).toHaveFocus()
    expect(bioField()).toHaveAccessibleDescription('Kamida 50 ta belgi yozing 9 / 500')
    // The preview falls back to the saved price.
    expect(within(preview()).getByText(/^150\s000\ssoʻm$/)).toBeInTheDocument()
    expect(onPatch).not.toHaveBeenCalled()
  })

  it('failed save: keeps the typed price and the toast retries', async () => {
    server.use(http.patch(meUrl, serverError, { once: true }))
    const user = renderPage()
    const price = await findPrice()
    await user.clear(price)
    await user.type(price, '175000')
    await user.click(save())

    expect(await screen.findByText('Saqlab boʻlmadi')).toBeInTheDocument()
    expect(price).toHaveValue('175 000')
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await screen.findByText('Profil saqlandi')).toBeInTheDocument()
    expect(getMyTutor().pricePerHourTiyin).toBe(17_500_000)
  })

  it('keeps what is typed while the save runs', async () => {
    server.use(
      http.patch(meUrl, async () => {
        await delay(100)
        return HttpResponse.json(updateMyTutor({ pricePerHourTiyin: 15_000_000, bio: BIO }))
      }),
    )
    const user = renderPage()
    await findPrice()
    await user.clear(bioField())
    await user.type(bioField(), BIO)
    await user.click(save())
    await user.type(bioField(), ' Yana.')

    expect(await screen.findByText('Profil saqlandi')).toBeInTheDocument()
    expect(bioField()).toHaveValue(`${BIO} Yana.`)
  })

  it('error state with a retry', async () => {
    server.use(http.get(meUrl, serverError, { once: true }))
    const user = renderPage()

    expect(await screen.findByRole('heading', { name: 'Profilni yuklab boʻlmadi' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await findPrice()).toBeInTheDocument()
  })
})
