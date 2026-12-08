import { beforeEach, describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Header } from '../../src/components/Header'
import { useAuth } from '../../src/hooks/useAuth'
import type { Role } from '../../src/types'

vi.mock('../../src/hooks/useAuth', () => ({
  useAuth: vi.fn(),
}))

type AuthValue = ReturnType<typeof useAuth>

const mockUseAuth = vi.mocked(useAuth)

function renderHeader(
  role: Role | null,
  user: AuthValue['user'] = { id: 'user-1' } as AuthValue['user']
) {
  mockUseAuth.mockReturnValue({
    user,
    session: null,
    role,
    profile: null,
    loading: false,
    signIn: vi.fn(),
    signOut: vi.fn(async () => {}),
    refresh: vi.fn(async () => {}),
  } as AuthValue)

  render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>
  )
}

describe('T-C-1: Header component', () => {
  beforeEach(() => {
    mockUseAuth.mockReset()
  })

  it('renders the wordmark Straina, navigation links, and visitor Sign in button', () => {
    renderHeader(null, null)

    // Wordmark
    expect(screen.getByText('Straina')).toBeInTheDocument()

    // Nav links
    expect(screen.getByRole('link', { name: /explore/i })).toHaveAttribute('href', '/explore')
    expect(screen.getByRole('link', { name: /about/i })).toHaveAttribute('href', '/about')

    // Visitor sign-in
    expect(screen.getByRole('link', { name: /sign in/i })).toHaveAttribute('href', '/sign-in')
  })

  it('does not render admin screen links for visitors', () => {
    renderHeader(null, null)

    expect(screen.queryByRole('link', { name: 'Manage Users' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Manage Data Sources' })).not.toBeInTheDocument()
  })

  it('renders links to both admin screens for admins', () => {
    renderHeader('admin')

    expect(screen.getByRole('link', { name: 'Manage Users' })).toHaveAttribute(
      'href',
      '/admin/users'
    )
    expect(screen.getByRole('link', { name: 'Manage Data Sources' })).toHaveAttribute(
      'href',
      '/admin/sources'
    )

    expect(screen.getByRole('link', { name: /explore/i })).toHaveAttribute('href', '/explore')
    expect(screen.getByRole('link', { name: /about/i })).toHaveAttribute('href', '/about')
  })

  it.each(['data_submitter', 'analyst'] as const)(
    'does not render admin screen links for %s users',
    (role) => {
      renderHeader(role)

      expect(screen.queryByRole('link', { name: 'Manage Users' })).not.toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Manage Data Sources' })).not.toBeInTheDocument()
    }
  )

  it('does not render admin screen links without a signed-in user', () => {
    renderHeader('admin', null)

    expect(screen.queryByRole('link', { name: 'Manage Users' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Manage Data Sources' })).not.toBeInTheDocument()
  })
})
