import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { server } from '@/shared/mocks/server'

import type { RegisterRequest } from '../lib/to-request'
import { RegisterForm, type RegisterFormProps } from './RegisterForm'

// formatMoney puts U+00A0 in amounts; write expectations with plain spaces and convert.
const nbsp = (text: string) => text.replace(/(\d) (?=\d)|(\d) (?=soʻm)/g, '$1$2\u00A0')

const BIO = 'Matematikadan 6 yillik tajriba. DTM va olimpiadaga tayyorlayman, darslar mashq bilan oʻtadi.'

function setup(props: Partial<RegisterFormProps> = {}) {
  const onSubmit = vi.fn<(values: RegisterRequest) => void>()
  const user = userEvent.setup()
  renderWithProviders(<RegisterForm onSubmit={onSubmit} isSubmitting={false} {...props} />)
  return { user, onSubmit }
}

const field = (name: string) => screen.getByLabelText(name)
const submitButton = () => screen.getByRole('button', { name: 'Roʻyxatdan oʻtish' })

async function fillBase(user: ReturnType<typeof userEvent.setup>) {
  await user.type(field('Ism va familiya'), 'Dilnoza Rahimova')
  await user.type(field('Telefon raqami'), '934567890')
  await user.type(field('Parol'), 'matematika2026')
}

async function chooseTutor(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('radio', { name: 'Ustoz' }))
}

async function fillTutor(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole('combobox', { name: 'Fan' }))
  await user.click(await screen.findByRole('option', { name: 'Matematika' }))
  await user.type(field('Soatlik narx'), '150000')
  await user.type(field('Oʻzingiz haqingizda'), BIO)
}

describe('RegisterForm', () => {
  it('starts as Oʻquvchi without tutor fields', () => {
    setup()

    expect(screen.getByRole('radio', { name: 'Oʻquvchi' })).toBeChecked()
    expect(screen.queryByLabelText('Fan')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Soatlik narx')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Oʻzingiz haqingizda')).not.toBeInTheDocument()
  })

  it('submits a student without the tutor key', async () => {
    const { user, onSubmit } = setup()

    await fillBase(user)
    await user.click(submitButton())

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      role: 'student',
      fullName: 'Dilnoza Rahimova',
      phone: '+998934567890',
      password: 'matematika2026',
    })
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('tutor')
  })

  it('requires a password of at least 8 characters', async () => {
    const { user, onSubmit } = setup()

    await fillBase(user)
    await user.clear(field('Parol'))
    await user.type(field('Parol'), '1234567')
    expect(field('Parol')).toHaveAccessibleDescription('Kamida 8 ta belgi')
    await user.click(submitButton())

    expect(onSubmit).not.toHaveBeenCalled()
    expect(field('Parol')).toHaveAttribute('aria-invalid', 'true')
    expect(field('Parol')).toHaveAccessibleDescription('Parol kamida 8 ta belgidan iborat boʻlsin')
  })

  it('shows the tutor fields for Ustoz and requires them', async () => {
    const { user, onSubmit } = setup()

    await chooseTutor(user)
    await fillBase(user)
    await user.click(submitButton())

    expect(onSubmit).not.toHaveBeenCalled()
    expect(await screen.findByRole('combobox', { name: 'Fan' })).toHaveAccessibleDescription('Fanni tanlang')
    expect(field('Soatlik narx')).toHaveAttribute('aria-invalid', 'true')
    expect(field('Soatlik narx')).toHaveAccessibleDescription('Narxni butun son bilan kiriting')
    expect(field('Oʻzingiz haqingizda')).toHaveAccessibleDescription(/Kamida 50 ta belgi yozing/)
  })

  it('drops the tutor fields and their errors when switching back to Oʻquvchi', async () => {
    const { user, onSubmit } = setup()

    await chooseTutor(user)
    await fillBase(user)
    await user.click(submitButton())
    expect(onSubmit).not.toHaveBeenCalled()

    await user.click(screen.getByRole('radio', { name: 'Oʻquvchi' }))
    expect(screen.queryByLabelText('Soatlik narx')).not.toBeInTheDocument()

    // Back to Ustoz: the old tutor errors are gone until the next submit.
    await user.click(screen.getByRole('radio', { name: 'Ustoz' }))
    expect(field('Soatlik narx')).not.toHaveAttribute('aria-invalid')
    expect(field('Oʻzingiz haqingizda')).not.toHaveAttribute('aria-invalid')
    expect(await screen.findByRole('combobox', { name: 'Fan' })).not.toHaveAttribute('aria-invalid')
    expect(screen.queryByText('Narxni butun son bilan kiriting')).not.toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Oʻquvchi' }))
    await user.click(submitButton())
    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit.mock.calls[0][0].role).toBe('student')
  })

  it('focuses the first invalid field in visual order', async () => {
    const { user } = setup()

    await chooseTutor(user)
    await fillBase(user)
    await user.click(submitButton())
    expect(await screen.findByRole('combobox', { name: 'Fan' })).toHaveFocus()
  })

  it('removes the digit before a space with Backspace', async () => {
    const { user } = setup()
    const phone = field('Telefon raqami') as HTMLInputElement

    await user.type(phone, '901234567')
    // Caret right after the space: "90 |123 45 67"
    phone.setSelectionRange(3, 3)
    await user.keyboard('{Backspace}')
    expect(phone).toHaveValue('91 234 56 7')
  })

  it('checks the price range in soʻm', async () => {
    const { user } = setup()

    await chooseTutor(user)
    await user.type(field('Soatlik narx'), '5000')
    await user.click(submitButton())
    expect(field('Soatlik narx')).toHaveAccessibleDescription(nbsp('Narx 10 000 soʻmdan kam boʻlmasin'))

    await user.clear(field('Soatlik narx'))
    await user.type(field('Soatlik narx'), '2500000')
    await user.click(submitButton())
    expect(field('Soatlik narx')).toHaveAccessibleDescription(nbsp('Narx 2 000 000 soʻmdan oshmasin'))
  })

  it('submits a tutor with the price converted to tiyin', async () => {
    const { user, onSubmit } = setup()

    await chooseTutor(user)
    await fillBase(user)
    await fillTutor(user)
    expect(field('Soatlik narx')).toHaveValue('150 000')
    await user.click(submitButton())

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      role: 'tutor',
      fullName: 'Dilnoza Rahimova',
      phone: '+998934567890',
      password: 'matematika2026',
      tutor: { subjectId: 2, pricePerHourTiyin: 15_000_000, bio: BIO },
    })
  })

  it('counts the bio characters', async () => {
    const { user } = setup()

    await chooseTutor(user)
    expect(screen.getByText('0 / 500')).toBeInTheDocument()
    await user.type(field('Oʻzingiz haqingizda'), 'Salom')
    expect(screen.getByText('5 / 500')).toBeInTheDocument()
    expect(field('Oʻzingiz haqingizda')).toHaveAttribute('maxlength', '500')
  })

  it('offers a retry when subjects fail to load', async () => {
    server.use(http.get(`${API_URL}/subjects`, () => HttpResponse.json({}, { status: 500 })))
    const { user } = setup()

    await chooseTutor(user)
    const alert = (await screen.findByText('Fanlarni yuklab boʻlmadi')).closest<HTMLElement>('[role="alert"]')!
    expect(alert).toBeInTheDocument()

    // Submitting points the user to the retry button, next to "Fanni tanlang".
    await fillBase(user)
    await user.click(submitButton())
    const retry = within(alert).getByRole('button', { name: 'Qayta urinish' })
    expect(retry).toHaveFocus()
    expect(retry).toHaveAccessibleDescription('Fanni tanlang')

    server.resetHandlers()
    await user.click(retry)
    expect(await screen.findByRole('combobox', { name: 'Fan' })).toBeInTheDocument()
  })

  it('shows serverError in an alert and the submitting state', () => {
    setup({ serverError: 'Bu telefon raqam roʻyxatdan oʻtgan', isSubmitting: true })

    expect(screen.getByRole('alert')).toHaveTextContent('Bu telefon raqam roʻyxatdan oʻtgan')
    expect(screen.getByRole('button', { name: 'Kuting…' })).toBeDisabled()
  })

  it('shows "Arizangiz qabul qilindi" after a successful tutor registration', async () => {
    function Harness() {
      const [isSuccess, setSuccess] = useState(false)
      return <RegisterForm onSubmit={() => setSuccess(true)} isSubmitting={false} isSuccess={isSuccess} />
    }
    const user = userEvent.setup()
    renderWithProviders(<Harness />)

    await chooseTutor(user)
    await fillBase(user)
    await fillTutor(user)
    await user.click(submitButton())

    const heading = await screen.findByRole('heading', { level: 1, name: 'Arizangiz qabul qilindi' })
    expect(heading).toHaveFocus()
    expect(screen.getByText(/Arizangiz admin tomonidan koʻrib chiqiladi/)).toBeInTheDocument()
    expect(screen.getByText('Dilnoza Rahimova')).toBeInTheDocument()
    expect(screen.getByText('Matematika')).toBeInTheDocument()
    expect(screen.getByText('150 000 soʻm / soat')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bosh sahifaga qaytish' })).toHaveAttribute('href', '/')
  })

  it('keeps the form for a student when isSuccess is set (the caller navigates)', async () => {
    function Harness() {
      const [isSuccess, setSuccess] = useState(false)
      return <RegisterForm onSubmit={() => setSuccess(true)} isSubmitting={false} isSuccess={isSuccess} />
    }
    const user = userEvent.setup()
    renderWithProviders(<Harness />)

    await fillBase(user)
    await user.click(submitButton())

    expect(screen.queryByRole('heading', { name: 'Arizangiz qabul qilindi' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Roʻyxatdan oʻtish' })).toBeInTheDocument()
  })

  it('does not submit again while isSubmitting, even if the form is submitted programmatically', async () => {
    const onSubmit = vi.fn()
    const user = userEvent.setup()
    renderWithProviders(<RegisterForm onSubmit={onSubmit} isSubmitting />)

    await fillBase(user)
    fireEvent.submit(screen.getByRole('form', { name: 'Roʻyxatdan oʻtish' }))
    await waitFor(() => expect(field('Ism va familiya')).not.toHaveAttribute('aria-invalid'))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('can choose Ustoz and submit with the keyboard only', async () => {
    const { user, onSubmit } = setup()

    await user.tab()
    expect(screen.getByRole('radio', { name: 'Oʻquvchi' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Ustoz' })).toBeChecked()

    await user.tab()
    expect(field('Ism va familiya')).toHaveFocus()
    await user.keyboard('Dilnoza Rahimova')
    await user.tab()
    await user.keyboard('934567890')
    await user.tab()
    await user.keyboard('matematika2026')
    await user.tab() // show/hide password

    await user.tab()
    const subject = await screen.findByRole('combobox', { name: 'Fan' })
    expect(subject).toHaveFocus()
    await user.keyboard('{Enter}')
    await screen.findByRole('listbox')
    await user.keyboard('{ArrowDown}{Enter}') // Ingliz tili → Matematika
    expect(subject).toHaveTextContent('Matematika')
    await user.tab()
    expect(field('Soatlik narx')).toHaveFocus()
    await user.keyboard('150000')
    await user.tab()
    await user.keyboard(BIO)
    // Enter in a textarea is a new line, so go to the button.
    await user.tab()
    expect(submitButton()).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      role: 'tutor',
      tutor: { subjectId: 2, pricePerHourTiyin: 15_000_000, bio: BIO },
    })
  })

  it('links to login', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Kirish' })).toHaveAttribute('href', '/login')
  })
})
