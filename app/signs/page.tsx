import type { Metadata } from 'next'
import { SignLibrary } from '@/components/signs/sign-library'
import './signs.css'

export const metadata: Metadata = {
  title: 'Sign library — Yap & Render',
  description:
    'Search and watch every Indian Sign Language word, letter and number the Yap & Render avatar can sign, in English or Hindi.',
}

export default function SignsPage() {
  return <SignLibrary />
}
