import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Tutor } from '@/entities/tutor'
import { API_URL } from '@/shared/api'
import { renderWithProviders } from '@/shared/lib/test/render'
import { server } from '@/shared/mocks/server'
import { Toaster } from '@/shared/ui/sonner'

import { ApproveTutor } from './ApproveTutor'

const tutor: Tutor = {
  id: 17,
  fullName: 'Sherzod Aliyev',
  subjectId: 2,
  pricePerHourTiyin: 11_000_000,
  bio: 'Birinchi qator.\n\nIkkinchi qator.',
  isApproved: false,
  createdAt: '2026-12-20T05:00:00.000Z',
}
const approveUrl = `${API_URL}/tutors/:id/approve`

function renderApprove() {
  const onApproved = vi.fn()
  renderWithProviders(
    <>
      <ApproveTutor tutor={tutor} subjectName="Matematika" onApproved={onApproved} />
      <Toaster />
    </>,
  )
  const trigger = screen.getByRole('button', { name: 'Tasdiqlash: Sherzod Aliyev' })
  return { user: userEvent.setup(), onApproved, trigger }
}

const dialog = () => screen.getByRole('alertdialog', { name: 'Ustozni tasdiqlaysizmi?' })
const submitButton = () => within(dialog()).getByRole('button', { name: 'Tasdiqlash' })

afterEach(() => {
  toast.dismiss()
})

describe('ApproveTutor', () => {
  it('shows the application in the dialog; "Ortga" sends nothing', async () => {
    const onRequest = vi.fn()
    server.use(http.post(approveUrl, onRequest))
    const { user, trigger } = renderApprove()
    await user.click(trigger)

    expect(dialog()).toHaveTextContent('Matematika')
    expect(dialog().textContent).toContain('110\u00A0000\u00A0soʻm / soat')
    expect(dialog().textContent).toContain(tutor.bio)
    await user.click(within(dialog()).getByRole('button', { name: 'Ortga' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(onRequest).not.toHaveBeenCalled()
  })

  it('sends one request, is disabled meanwhile, then shows the toast and hands over the focus', async () => {
    let calls = 0
    server.use(
      http.post(approveUrl, async () => {
        calls += 1
        await delay(50)
        return HttpResponse.json({ ...tutor, isApproved: true })
      }),
    )
    const { user, trigger, onApproved } = renderApprove()
    await user.click(trigger)
    const submit = submitButton()
    await user.click(submit)

    expect(submit).toBeDisabled()
    expect(submit).toHaveTextContent('Kuting…')
    await user.click(submit)

    expect(await screen.findByText('Ustoz tasdiqlandi')).toBeInTheDocument()
    expect(screen.getByText('Sherzod Aliyev endi katalogda koʻrinadi.')).toBeInTheDocument()
    expect(calls).toBe(1)
    await waitFor(() => expect(onApproved).toHaveBeenCalledOnce())
    expect(trigger).toBeDisabled()
  })

  it('409: says that the status has changed, without a retry', async () => {
    server.use(
      http.post(approveUrl, () =>
        HttpResponse.json({ message: 'x', error: 'Conflict', statusCode: 409 }, { status: 409 }),
      ),
    )
    const { user, trigger, onApproved } = renderApprove()
    await user.click(trigger)
    await user.click(submitButton())

    expect(await screen.findByText('Holat oʻzgargan, roʻyxat yangilandi')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
    await waitFor(() => expect(onApproved).toHaveBeenCalledOnce())
  })

  it('other errors: the toast retries the request', async () => {
    let calls = 0
    server.use(
      http.post(approveUrl, () => {
        calls += 1
        return calls === 1 ? HttpResponse.error() : HttpResponse.json({ ...tutor, isApproved: true })
      }),
    )
    const { user, trigger, onApproved } = renderApprove()
    await user.click(trigger)
    await user.click(submitButton())

    expect(await screen.findByText('Tasdiqlab boʻlmadi')).toBeInTheDocument()
    expect(onApproved).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))

    expect(await screen.findByText('Ustoz tasdiqlandi')).toBeInTheDocument()
    expect(calls).toBe(2)
  })
})
