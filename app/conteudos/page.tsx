import type { Metadata } from 'next'
import { getConteudos, getCategorias } from '@/lib/sanity'
import ConteudosHomeClient from './ConteudosHomeClient'

export const revalidate = 60

const DESCRICAO = 'Artigos, insights e novidades sobre logística inteligente, smart lockers e gestão de entregas.'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string }>
}): Promise<Metadata> {
  const pagina = Number.parseInt((await searchParams).pagina ?? '', 10)
  const sufixo = pagina > 1 ? ` – Página ${pagina}` : ''
  return {
    title: `Conteúdos${sufixo} | Stoom`,
    description: DESCRICAO,
    alternates: { canonical: pagina > 1 ? `/conteudos?pagina=${pagina}` : '/conteudos' },
  }
}

export default async function ConteudosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const [conteudos, categorias] = await Promise.all([getConteudos(), getCategorias()])
  const { q } = await searchParams
  return <ConteudosHomeClient conteudos={conteudos} categorias={categorias} initialSearch={q ?? ''} />
}
