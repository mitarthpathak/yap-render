import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Page not found — Yap & Render' }

// Replaces Next.js's default 404, which had no main landmark or way back.
export default function NotFound() {
  return (
    <main className="avatar-load-placeholder" style={{ position: 'fixed' }}>
      <div
        style={{
          display: 'grid',
          justifyItems: 'center',
          gap: '.7rem',
          maxWidth: '22rem',
          padding: '0 1rem',
          textAlign: 'center',
        }}
      >
        <h1 style={{ margin: 0, color: 'var(--foreground)', fontSize: '1.5rem' }}>Page not found</h1>
        <p style={{ margin: 0 }}>This address does not match any page on Yap &amp; Render.</p>
        <Link
          href="/"
          className="voice-input"
          style={{ minHeight: 34, background: 'var(--lime)', color: 'var(--primary)', textDecoration: 'none' }}
        >
          Back to the translator
        </Link>
      </div>
    </main>
  )
}
