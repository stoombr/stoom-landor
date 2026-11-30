import type { Metadata } from 'next'

// A page.tsx desta rota e 'use client' e nao pode exportar metadata,
// entao title, description e canonical moram aqui.
export const metadata: Metadata = {
  title: 'Parceiros | Stoom',
  description: 'Conheça as empresas e soluções que integram o ecossistema Stoom e levam mais tecnologia, segurança e eficiência às operações com smart lockers.',
  alternates: { canonical: '/institucional/parceiros' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
