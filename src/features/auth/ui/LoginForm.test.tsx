import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { renderWithProviders } from '@/shared/lib/test/render'

import { LoginForm, type LoginFormProps } from './LoginForm'

function setup(props: Partial<LoginFormProps> = {}) {
  const onSubmit = vi.fn()
  const user = userEvent.setup()
  renderWithProviders(<LoginForm onSubmit={onSubmit} isSubmitting={false} {...props} />)
  return {
    user,
    onSubmit,
    phone: () => screen.getByLabelText('Telefon raqami'),
    password: () => screen.getByLabelText('Parol'),
    submit: () => screen.getByRole('button', { name: 'Kirish' }),
  }
}

describe('LoginForm', () => {
  it('shows the phone as "90 123 45 67" with +998 outside the value, ignoring letters and extra digits', async () => {
    const { user, phone } = setup()

    await user.type(phone(), '90a12345678999')
    expect(phone()).toHaveValue('90 123 45 67')
    expect(screen.getByText('+998')).toBeInTheDocument()
  })

  it('accepts a pasted full number', async () => {
    const { user, phone } = setup()

    await user.click(phone())
    await user.paste('+998 90 123 45 67')
    expect(phone()).toHaveValue('90 123 45 67')
  })

  it('submits the API body with the phone as +998901234567', async () => {
    const { user, onSubmit, phone, password, submit } = setup()

    await user.type(phone(), '901234567')
    await user.type(password(), 'parol2026')
    await user.click(submit())

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ phone: '+998901234567', password: 'parol2026' })
  })

  it('shows field errors with aria-invalid and aria-describedby, and focuses the first invalid field', async () => {
    const { user, onSubmit, phone, password, submit } = setup()

    await user.type(phone(), '9012345')
    await user.click(submit())

    expect(onSubmit).not.toHaveBeenCalled()
    expect(phone()).toHaveAttribute('aria-invalid', 'true')
    expect(phone()).toHaveAccessibleDescription('Raqamni toʻliq kiriting, masalan: 90 123 45 67')
    expect(password()).toHaveAttribute('aria-invalid', 'true')
    expect(password()).toHaveAccessibleDescription('Parolni kiriting')
    expect(phone()).toHaveFocus()
  })

  it('needs only a non-empty password (the 8-character rule is for registration)', async () => {
    const { user, onSubmit, phone, password, submit } = setup()

    await user.type(phone(), '901234567')
    await user.type(password(), 'abc')
    await user.click(submit())

    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('shows and hides the password', async () => {
    const { user, password } = setup()
    const toggle = screen.getByRole('button', { name: 'Parolni koʻrsatish' })

    expect(password()).toHaveAttribute('type', 'password')
    await user.click(toggle)
    expect(password()).toHaveAttribute('type', 'text')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await user.click(toggle)
    expect(password()).toHaveAttribute('type', 'password')
  })

  it('shows serverError in an alert above the submit button', () => {
    const { submit } = setup({ serverError: 'Telefon yoki parol notoʻgʻri' })

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Telefon yoki parol notoʻgʻri')
    expect(alert.compareDocumentPosition(submit()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('disables the button with "Kuting…" while submitting and does not submit again', async () => {
    const { user, onSubmit, phone, password } = setup({ isSubmitting: true })

    const button = screen.getByRole('button', { name: 'Kuting…' })
    expect(button).toBeDisabled()

    await user.type(phone(), '901234567')
    await user.type(password(), 'parol2026{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('ignores a programmatic submit while isSubmitting', async () => {
    const { user, onSubmit, phone, password } = setup({ isSubmitting: true })

    await user.type(phone(), '901234567')
    await user.type(password(), 'parol2026')
    fireEvent.submit(screen.getByRole('form', { name: 'Kirish' }))
    await waitFor(() => expect(phone()).not.toHaveAttribute('aria-invalid'))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('can be filled and submitted with the keyboard only', async () => {
    const { user, onSubmit, phone, password, submit } = setup()

    await user.tab()
    expect(phone()).toHaveFocus()
    await user.keyboard('901234567')
    await user.tab()
    expect(password()).toHaveFocus()
    await user.keyboard('parol2026')
    await user.tab() // show/hide button
    await user.tab()
    expect(submit()).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ phone: '+998901234567', password: 'parol2026' })
  })

  it('links to registration', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Roʻyxatdan oʻting' })).toHaveAttribute('href', '/register')
  })
})
