import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { StudentProfilePage } from './StudentProfilePage'

const meUrl = `${API_URL}/students/me`
const serverError = () =>
  HttpResponse.json({ message: 'x', error: 'Internal Server Error', statusCode: 500 }, { status: 500 })

function renderPage() {
  renderWithProviders(
    <>
      <StudentProfilePage />
      <Toaster />
    </>,
  )
  return userEvent.setup()
}
const findName = () => screen.findByRole('textbox', { name: 'Ism va familiya' })

afterEach(() => {
  toast.dismiss()
})

describe('StudentProfilePage', () => {
  it('shows the name and the formatted phone, which cannot be edited', async () => {
    renderPage()

    expect(await findName()).toHaveValue('Dilnoza Rahimova')
    const phone = screen.getByRole('textbox', { name: 'Telefon raqami' })
    expect(phone).toHaveValue('+998 90 123 45 67')
    expect(phone).toBeDisabled()
    expect(phone).toHaveAccessibleDescription('Telefon raqamini oʻzgartirib boʻlmaydi.')
  })

  it('saves the trimmed name, updates the page and shows the toast', async () => {
    const user = renderPage()
    const input = await findName()
    await user.clear(input)
    await user.type(input, '  Dilnoza Karimova ')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))

    expect(await screen.findByText('Profil saqlandi')).toBeInTheDocument()
    expect(screen.getByText('Oʻzgarishlar saqlandi.')).toBeInTheDocument()
    expect(await screen.findByText('Dilnoza Karimova')).toBeInTheDocument()
    await waitFor(() => expect(input).toHaveValue('Dilnoza Karimova'))
  })

  it.each([
    ['', 'Ism va familiyani kiriting'],
    ['A', 'Ism kamida 2 ta belgidan iborat boʻlsin'],
    ['a'.repeat(101), 'Ism 100 ta belgidan oshmasin'],
  ])('invalid name: message under the field, no request', async (value, message) => {
    const onPatch = vi.fn()
    server.use(http.patch(meUrl, onPatch))
    const user = renderPage()
    const input = await findName()
    await user.clear(input)
    if (value) await user.type(input, value)
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription(message)
    expect(input).toHaveFocus()
    expect(onPatch).not.toHaveBeenCalled()
  })

  it('failed save: keeps the typed name and the toast retries', async () => {
    server.use(http.patch(meUrl, serverError, { once: true }))
    const user = renderPage()
    const input = await findName()
    await user.clear(input)
    await user.type(input, 'Dilnoza Karimova')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))

    expect(await screen.findByText('Saqlab boʻlmadi')).toBeInTheDocument()
    expect(input).toHaveValue('Dilnoza Karimova')
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await screen.findByText('Profil saqlandi')).toBeInTheDocument()
  })

  it('shows the stored name when only spaces were added', async () => {
    const user = renderPage()
    const input = await findName()
    await user.type(input, '  ')
    await user.click(screen.getByRole('button', { name: 'Saqlash' }))

    expect(await screen.findByText('Profil saqlandi')).toBeInTheDocument()
    await waitFor(() => expect(input).toHaveValue('Dilnoza Rahimova'))
  })

  it('error state with a retry', async () => {
    server.use(http.get(meUrl, serverError, { once: true }))
    const user = renderPage()

    expect(await screen.findByRole('heading', { name: 'Profilni yuklab boʻlmadi' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
    expect(await findName()).toBeInTheDocument()
  })
})
