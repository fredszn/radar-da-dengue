import type { ReactNode } from 'react'

const Icone = ({ children }: { children: ReactNode }) => (
  <svg
    className="icone"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

/** Sinal de feito: a própria pessoa resolve. */
export const IconeResolver = () => (
  <Icone>
    <circle cx="12" cy="12" r="10" />
    <path d="m7.5 12.5 3 3 6-7" />
  </Icone>
)

/** Duas pessoas: alguém vem ajudar. */
export const IconeAjuda = () => (
  <Icone>
    <circle cx="8.5" cy="7.5" r="3.5" />
    <path d="M2 20c0-4 2.5-6.5 6.5-6.5S15 16 15 20" />
    <path d="M15.5 4.3a3.5 3.5 0 0 1 0 6.4M18 14c2.5.8 4 3 4 6" />
  </Icone>
)
