'use client'

import { lazy, Suspense, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Hand, Repeat, Search } from 'lucide-react'
import type { AvatarRequest, AvatarState, SignProgress } from '@/components/avatar/AvatarPlayer'
import { SpeedControl } from '@/components/translator/translator-controls'
import { STAGE_COLOURS, StageWord } from '@/components/translator/stage-word'
import { PHONE_QUERY, useMediaQuery } from '@/lib/use-media-query'
import { usePrefersReducedMotion } from '@/lib/sign/use-reduced-motion'
import { SIGN_LIBRARY, WORD_SIGN_COUNT, searchSigns, type LibrarySign } from '@/lib/sign-library'
import { useSignSpeed } from '@/lib/use-sign-speed'

const AvatarPlayer = lazy(() =>
  import('@/components/avatar/AvatarPlayer').then((module) => ({ default: module.AvatarPlayer })),
)

const STATUS: Record<AvatarState, string> = {
  loading: 'loading',
  ready: 'ready',
  signing: 'signing',
  error: 'unavailable',
}

/** Every sign the avatar knows, searchable in English and Hindi and played on tap. */
export function SignLibrary() {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<LibrarySign | null>(null)
  const [requests, setRequests] = useState<AvatarRequest[]>([])
  const [speed, setSpeed] = useSignSpeed()
  const [state, setState] = useState<AvatarState>('loading')
  const [progress, setProgress] = useState<SignProgress | null>(null)
  const requestIdRef = useRef(0)
  const isPhone = useMediaQuery(PHONE_QUERY)
  const reducedMotion = usePrefersReducedMotion()
  // On phones each sign played gets the next backdrop colour.
  const plays = requests.at(-1)?.id ?? 0
  const categories = searchSigns(query)
  const count = categories.reduce((sum, { signs }) => sum + signs.length, 0)

  const play = (sign: LibrarySign) => {
    setSelected(sign)
    // The avatar plays each request once, so only the newest has to be kept.
    setRequests([{ id: ++requestIdRef.current, phrase: sign.token, append: false, spell: sign.spelled }])
  }

  return (
    <main className="signs-page">
      <header className="signs-header">
        <Link className="brand" href="/" aria-label="yap & render home">
          <span className="brand-mark">
            <img src="/yap-render-logo-mark-96.png" alt="" />
          </span>
          <span>yap &amp; render</span>
        </Link>
        <Link className="signs-back" href="/">
          <ArrowLeft size={15} /> Translator
        </Link>
      </header>

      <div className="signs-heading">
        <h1>Sign library</h1>
        <p>
          Watch all {WORD_SIGN_COUNT} words, the alphabet and the numbers our avatar can sign. The signs are animated
          approximations and still need review by Deaf ISL signers, so please check important ones with a signer.
        </p>
      </div>

      <div className="signs-layout">
        <section
          className="signs-viewer"
          aria-label="Avatar"
          data-stage={plays && !reducedMotion ? STAGE_COLOURS[(plays - 1) % STAGE_COLOURS.length] : 'coral'}
        >
          <div className="signs-canvas">
            {isPhone && progress && <StageWord progress={progress} reduced={reducedMotion} />}
            <Suspense
              fallback={
                <div className="avatar-load-placeholder" role="status">
                  <Hand size={30} strokeWidth={1.2} />
                </div>
              }
            >
              <AvatarPlayer requests={requests} speed={speed} onStateChange={setState} onProgress={setProgress} />
            </Suspense>
            <span className="canvas-badge">
              <span className="live-dot" /> ISL AVATAR · {STATUS[state]}
            </span>
          </div>
          <div className="signs-now">
            <div role="status">
              <strong>{selected ? selected.label : 'Pick a sign'}</strong>
              <span>
                {selected
                  ? [...selected.english, ...selected.hindi.slice(0, 4)].join(' · ') ||
                    (selected.spelled ? 'Fingerspelling' : 'Word sign')
                  : 'It plays here.'}
              </span>
            </div>
            <SpeedControl className="terminal-speed" speed={speed} onSpeed={setSpeed} />
            <button
              type="button"
              className="terminal-play"
              aria-label="Replay this sign"
              title="Replay this sign"
              disabled={!selected}
              onClick={() => selected && play(selected)}
            >
              <Repeat size={14} />
            </button>
          </div>
        </section>

        <section className="signs-browser" aria-label="Signs">
          <label className="signs-search">
            <Search size={16} aria-hidden="true" />
            <span className="sign-sr-only">Search signs in English or Hindi</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search: water, vehicle, पानी…"
            />
          </label>
          <p className="signs-count" role="status">
            {query.trim()
              ? `${count} ${count === 1 ? 'sign' : 'signs'} found`
              : `${count} signs in ${SIGN_LIBRARY.length} groups`}
          </p>
          {categories.map(({ title, signs }) => (
            <section key={title} className="signs-group">
              <h2>{title}</h2>
              <ul>
                {signs.map((sign) => (
                  <li key={sign.id}>
                    <button
                      type="button"
                      aria-pressed={selected?.id === sign.id}
                      aria-label={
                        sign.spelled ? `${title === 'Numbers' ? 'Number' : 'Letter'} ${sign.label}` : undefined
                      }
                      onClick={() => play(sign)}
                    >
                      {sign.label}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!count && (
            <p className="signs-empty">
              No sign matches “{query.trim()}”. The translator fingerspells words without a sign:{' '}
              <Link href={`/?${new URLSearchParams({ text: query.trim() })}`}>see it spelled</Link>.
            </p>
          )}
        </section>
      </div>
    </main>
  )
}
