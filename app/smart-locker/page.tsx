import type { Metadata } from 'next'
import SmartLockerClient from './SmartLockerClient'

// Titulo e descricao escritos para CTR (GSC, set-nov/2026: ~5,6 mil impressoes,
// 1,5% de CTR na posicao 7; "smart locker" com 0,4%). Trazem os termos com
// impressao e sem clique: "smart locker", "armario inteligente" e
// "encomendas". Titulo com ate 60 caracteres e descricao com ate ~155, para o
// Google nao cortar.
const TITULO = 'Smart Locker para Encomendas | Armário Inteligente Stoom'
const DESCRICAO =
  'Smart locker para condomínios, varejo e empresas: encomendas retiradas 24h por QR Code, sem fila na portaria e com rastreio completo. Fale com a Stoom.'
// Preview de WhatsApp/LinkedIn corta perto de 90 caracteres.
const DESCRICAO_OG = 'Encomendas retiradas 24h por QR Code, sem fila na portaria e com rastreio completo.'

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: '/smart-locker' },
  // openGraph/twitter da rota substituem os do layout por inteiro, entao a
  // imagem e repetida aqui (sem isso o compartilhamento mostrava o texto da home).
  openGraph: {
    type: 'website',
    url: '/smart-locker',
    siteName: 'Stoom',
    locale: 'pt_BR',
    title: TITULO,
    description: DESCRICAO_OG,
    images: [{ url: '/thumb-stoom.webp', width: 1200, height: 630, alt: 'Smart Locker Stoom' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITULO,
    description: DESCRICAO_OG,
    images: ['/thumb-stoom.webp'],
  },
}

export default function SmartLockerPage() {
  return <SmartLockerClient />
}
