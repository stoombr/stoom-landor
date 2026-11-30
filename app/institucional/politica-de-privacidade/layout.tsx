import type { Metadata } from 'next'

// A page.tsx desta rota e 'use client' e nao pode exportar metadata,
// entao title, description e canonical moram aqui.
export const metadata: Metadata = {
  title: 'Política de Privacidade | Stoom',
  description: 'Saiba como a Stoom coleta, usa e protege dados pessoais, em conformidade com a LGPD, e como exercer seus direitos como titular.',
  alternates: { canonical: '/institucional/politica-de-privacidade' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
