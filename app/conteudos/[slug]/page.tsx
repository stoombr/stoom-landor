import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getConteudo, getConteudos, type Conteudo } from '@/lib/sanity'
import { jsonLdScript, SITE_URL } from '@/lib/json-ld'
import ConteudoSlugClient from './ConteudoSlugClient'

export const revalidate = 60

export async function generateStaticParams() {
  const conteudos = await getConteudos()
  return conteudos.map(c => ({ slug: c.slug.current }))
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params
  const conteudo = await getConteudo(params.slug)
  if (!conteudo) return { title: 'Conteúdo não encontrado | Stoom' }

  const ogImage = conteudo.heroImage?.asset?.url

  return {
    title: `${conteudo.titulo} | Stoom`,
    alternates: { canonical: `/conteudos/${params.slug}` },
    description: conteudo.descricao || conteudo.titulo,
    keywords: conteudo.palavrasChave,
    openGraph: {
      title: conteudo.titulo,
      description: conteudo.descricao || '',
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: conteudo.titulo }] : [],
      type: 'article',
      publishedTime: conteudo.dataPublicacao,
    },
    twitter: {
      card: 'summary_large_image',
      title: conteudo.titulo,
      description: conteudo.descricao || '',
      images: ogImage ? [ogImage] : [],
    },
  }
}

export default async function ConteudoPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params
  const conteudo = await getConteudo(params.slug)
  if (!conteudo || conteudo.status !== 'publicado') notFound()
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(blogPostingJsonLd(conteudo, params.slug)) }}
      />
      <ConteudoSlugClient conteudo={conteudo} />
    </>
  )
}

const stoom = {
  '@type': 'Organization',
  name: 'Stoom',
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/stoom-primario.svg` },
}

function blogPostingJsonLd(conteudo: Conteudo, slug: string) {
  const url = `${SITE_URL}/conteudos/${slug}`
  const datePublished = conteudo.dataPublicacao || conteudo._createdAt
  // Post agendado/importado antes da data de publicação tem _updatedAt anterior a ela.
  const dateModified =
    conteudo._updatedAt && datePublished && new Date(conteudo._updatedAt) > new Date(datePublished)
      ? conteudo._updatedAt
      : datePublished
  const image = conteudo.heroImage?.asset?.url

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: conteudo.titulo,
    description: conteudo.descricao || conteudo.titulo,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    ...(datePublished && { datePublished, dateModified }),
    inLanguage: 'pt-BR',
    ...(image && { image: [image] }),
    ...(conteudo.palavrasChave?.length && { keywords: conteudo.palavrasChave.join(', ') }),
    ...(conteudo.categoria?.titulo && { articleSection: conteudo.categoria.titulo }),
    author: stoom,
    publisher: stoom,
  }
}
