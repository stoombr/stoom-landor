import type { Metadata } from 'next'

// A page.tsx desta rota e 'use client' e nao pode exportar metadata,
// entao title, description e canonical moram aqui.
export const metadata: Metadata = {
  title: 'Quem somos | Stoom',
  description: 'Há mais de 10 anos a Stoom transforma a logística de entregas com smart lockers acessíveis, seguros e conectados. Conheça nossa história e o Grupo Landor.',
  alternates: { canonical: '/institucional/quem-somos' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
