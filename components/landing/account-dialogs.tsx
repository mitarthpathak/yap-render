'use client'

import { type FormEvent, type RefObject, useState } from 'react'
import { ArrowDownRight, Hand, LayoutDashboard, LogIn, X } from 'lucide-react'
import { registerLocalAccount, signInLocalAccount, type LocalAccount } from '@/lib/local-account'
import { LandingDialog } from './landing-dialog'

export type AuthMode = 'signin' | 'signup'

/** Sign in to, or create, a profile kept in this browser (lib/local-account.ts). */
export function AuthDialog({
  dialogRef,
  initialMode,
  reduced,
  onSignedIn,
  onClose,
}: {
  dialogRef: RefObject<HTMLElement | null>
  initialMode: AuthMode
  reduced: boolean
  onSignedIn: (account: LocalAccount) => void
  onClose: () => void
}) {
  const [mode, setMode] = useState(initialMode)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const signingUp = mode === 'signup'

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '')
    const password = String(data.get('password') || '')
    setBusy(true)
    setError(null)
    try {
      const result = signingUp
        ? await registerLocalAccount(String(data.get('name') || ''), email, password)
        : await signInLocalAccount(email, password)
      if (result.ok) onSignedIn(result.account)
      else setError(result.error)
    } catch {
      setError('Something went wrong while checking your profile. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <LandingDialog
      dialogRef={dialogRef}
      cardClassName="auth-modal"
      labelledBy="auth-title"
      reduced={reduced}
      onClose={onClose}
    >
      <button className="auth-close" onClick={onClose} aria-label="Close account dialog">
        <X size={18} />
      </button>
      <span className="auth-mark">
        <Hand size={18} />
      </span>
      <p className="eyebrow">Yap / Render profile</p>
      <h2 id="auth-title">{signingUp ? 'Create your profile.' : 'Welcome back.'}</h2>
      <form onSubmit={submit} className="auth-form" aria-describedby="auth-note">
        {signingUp && (
          <label>
            Name
            <input name="name" required maxLength={80} autoComplete="name" placeholder="Your name" />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={signingUp ? 'new-password' : 'current-password'}
            placeholder="At least 6 characters"
          />
        </label>
        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        <button className="auth-submit" type="submit" disabled={busy} aria-busy={busy}>
          {busy ? 'Checking…' : signingUp ? 'Create profile' : 'Sign in'} <LogIn size={15} />
        </button>
        <p className="auth-note" id="auth-note">
          Profiles are saved only in this browser on this device. Nothing is sent to a server.
        </p>
      </form>
      <button
        className="auth-switch"
        onClick={() => {
          setMode(signingUp ? 'signin' : 'signup')
          setError(null)
        }}
      >
        {signingUp ? 'Already have a profile? Sign in' : 'New here? Create a profile'}
      </button>
    </LandingDialog>
  )
}

export function DashboardDialog({
  dialogRef,
  account,
  voiceLanguage,
  reduced,
  onOpenTranslator,
  onClose,
}: {
  dialogRef: RefObject<HTMLElement | null>
  account: LocalAccount
  voiceLanguage: string
  reduced: boolean
  onOpenTranslator: () => void
  onClose: () => void
}) {
  return (
    <LandingDialog
      backdropClassName="dashboard-backdrop"
      dialogRef={dialogRef}
      cardClassName="dashboard-modal"
      labelledBy="dashboard-title"
      reduced={reduced}
      onClose={onClose}
    >
      <button className="auth-close" onClick={onClose} aria-label="Close dashboard">
        <X size={18} />
      </button>
      <div className="dashboard-heading">
        <span className="auth-mark">
          <LayoutDashboard size={18} />
        </span>
        <div>
          <p className="eyebrow">Your dashboard</p>
          <h2 id="dashboard-title">Hello, {account.name}.</h2>
        </div>
      </div>
      <div className="dashboard-profile">
        <span className="dashboard-avatar">{account.name.charAt(0).toUpperCase()}</span>
        <div>
          <strong>{account.name}</strong>
          <span>{account.email}</span>
        </div>
      </div>
      <div className="dashboard-stats" aria-label="Profile status">
        <div>
          <span>Profile</span>
          <strong>This device</strong>
        </div>
        <div>
          <span>Translator</span>
          <strong>Ready</strong>
        </div>
        <div>
          <span>Voice language</span>
          <strong>{voiceLanguage}</strong>
        </div>
      </div>
      <div className="dashboard-details">
        <p>Profile details</p>
        <dl>
          <div>
            <dt>Name</dt>
            <dd>{account.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{account.email}</dd>
          </div>
        </dl>
      </div>
      <button className="auth-submit" onClick={onOpenTranslator}>
        Open translator <ArrowDownRight size={15} />
      </button>
    </LandingDialog>
  )
}
