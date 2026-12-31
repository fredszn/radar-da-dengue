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

export const IconeChuva = () => (
  <Icone>
    <path d="M7 15a4.5 4.5 0 0 1 .3-9A6 6 0 0 1 18.6 7.5 3.8 3.8 0 0 1 18 15Z" />
    <path d="m8 18-1 3M12.5 18l-1 3M17 18l-1 3" />
  </Icone>
)

export const IconeSol = () => (
  <Icone>
    <circle cx="12" cy="12" r="4.5" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
  </Icone>
)
