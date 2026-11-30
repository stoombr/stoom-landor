/**
 * Importa o arquivo semanal de conteúdos (formato landor-editorial-semanal-v1) como RASCUNHOS no Sanity.
 * Os posts entram com status "publicado" e a data sugerida; publicar = revisar no Studio, adicionar a imagem de capa
 * (obrigatória) e clicar Publish
 * (data futura = agendado, o filtro NO_AR só mostra no site a partir da data).
 *
 * Mesmo padrão do landor-site: listas "- " viram bullets, "### " vira H3, "---" vira divisória,
 * e a categoria sai do tema do título antes de cair na regra do CTA.
 * Palavras-chave: as curtas/médias de scripts/palavras-chave.mjs entram antes das de cauda longa do arquivo.
 *
 * Uso:
 *   node scripts/importar-conteudos.mjs ~/Downloads/stoom-2026-W47-conteudos.md --dry   (só confere)
 *   node scripts/importar-conteudos.mjs ~/Downloads/stoom-2026-W47-conteudos.md         (grava)
 *
 * Token (Editor): SANITY_TOKEN no .env.local (gitignored) ou na variável de ambiente.
 */
import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { createClient } from '@sanity/client'
import { enriquecerPalavras } from './palavras-chave.mjs'

const arquivo = process.argv.slice(2).find(a => !a.startsWith('--'))
if (!arquivo) { console.error('Uso: node scripts/importar-conteudos.mjs <arquivo.md> [--dry]'); process.exit(1) }
const md = readFileSync(arquivo, 'utf8')
const key = () => randomBytes(6).toString('hex')
// Categoria pelo link do CTA final (último link do texto)
const CATEGORIA_POR_CTA = {
  '/condominio': 'categoria-condominios', // Condomínios
  '/smart-locker': 'categoria-gestao-operacao', // Gestão da Operação
  '/varejo': 'categoria-varejo-ecommerce', // Varejo e E-commerce
  '/#segmentos': 'categoria-industria', // Indústria
}
// O tema do título vence o CTA (o CTA /smart-locker é genérico e aparece em artigos de qualquer segmento).
// "Gestão da Operação" não tem regra própria: é o destino do CTA /smart-locker; conferir o tema a cada importação.
const CATEGORIA_POR_TITULO = [
  [/condom[ií]nio|portaria|morador/i, 'categoria-condominios'],
  [/\bERP\b|ferramenta|ind[uú]stria|almoxarifado|\bEPI\b/i, 'categoria-industria'],
  [/varejo|loja|e-commerce|pedido|devolu|clique e retire/i, 'categoria-varejo-ecommerce'],
]

function spans(texto) {
  const children = [], markDefs = []
  const re = /\[([^\]]+)\]\(([^)]+)\)/g; let i = 0, m
  while ((m = re.exec(texto))) {
    if (m.index > i) children.push({ _type: 'span', _key: key(), marks: [], text: texto.slice(i, m.index) })
    const k = key(); markDefs.push({ _type: 'link', _key: k, href: m[2] })
    children.push({ _type: 'span', _key: key(), marks: [k], text: m[1] }); i = re.lastIndex
  }
  if (i < texto.length) children.push({ _type: 'span', _key: key(), marks: [], text: texto.slice(i) })
  if (/[*_`#]/.test(texto.replace(/\[[^\]]+\]\([^)]+\)/g, ''))) console.warn('⚠ markdown não tratado:', texto.slice(0, 80))
  return { children, markDefs }
}
const bloco = (style, texto, extra = {}) => ({ _type: 'block', _key: key(), style, ...extra, ...spans(texto) })
const secao = (txt, nome) => txt.split(`### ${nome}\n`)[1].split(/\n### /)[0].trim()

function paraPortableText(corpoMd) {
  const out = []
  for (const par of corpoMd.split(/\n\s*\n/)) {
    const t = par.trim()
    if (!t) continue
    if (/^---+$/.test(t)) { out.push({ _type: 'divisoria', _key: key(), style: 'hr' }); continue }
    if (t.startsWith('### ')) { out.push(bloco('h3', t.slice(4).trim())); continue }
    if (t.startsWith('## ')) { out.push(bloco('h2', t.slice(3).trim())); continue }
    const linhas = t.split('\n')
    // parágrafo com lista: linhas de texto antes viram parágrafo, itens "- " viram bullets
    const ini = linhas.findIndex(l => /^\s*[-*] /.test(l))
    if (ini === -1) { out.push(bloco('normal', linhas.map(l => l.trim()).join(' '))); continue }
    if (ini > 0) out.push(bloco('normal', linhas.slice(0, ini).map(l => l.trim()).join(' ')))
    for (const l of linhas.slice(ini)) {
      if (/^\s*[-*] /.test(l)) out.push(bloco('normal', l.replace(/^\s*[-*] /, '').trim(), { listItem: 'bullet', level: 1 }))
      else console.warn('⚠ linha solta dentro de lista:', l.slice(0, 80))
    }
  }
  // divisória final sobrando (sem CTA depois) não faz sentido
  while (out.at(-1)?._type === 'divisoria') out.pop()
  return out
}

const docs = [...md.matchAll(/<!-- INICIO_CONTEUDO \d+ -->([\s\S]*?)<!-- FIM_CONTEUDO \d+ -->/g)].map(([, t]) => {
  const id = t.match(/ID: "([^"]+)"/)[1]
  const data = new Date(t.match(/Data de publicação sugerida: "([^"]+)"/)[1]).toISOString()
  const corpoMd = t.split('### Conteúdo\n')[1].trim()
  const corpo = paraPortableText(corpoMd)
  const cta = [...corpoMd.matchAll(/\]\((https:\/\/(?:www\.)?stoom\.com\.br[^)]*)\)/g)].pop()?.[1]
    .replace(/^https:\/\/(www\.)?stoom\.com\.br/, '').replace(/(.)\/$/, '$1') || '/'
  const titulo = secao(t, 'Título')
  const descricao = secao(t, 'Descrição')
  const categoria = CATEGORIA_POR_TITULO.find(([re]) => re.test(titulo))?.[1] ?? CATEGORIA_POR_CTA[cta]
  if (!categoria) console.warn(`⚠ ${id}: CTA "${cta}" sem categoria mapeada — defina no Studio`)
  return {
    _id: 'drafts.' + id.replace(':', '-'),
    _type: 'conteudo',
    titulo,
    slug: { _type: 'slug', current: secao(t, 'Slug sugerida') },
    descricao,
    palavrasChave: enriquecerPalavras({
      categoria,
      texto: [titulo, descricao, ...corpo.filter(b => b.style === 'h2').map(b => b.children.map(c => c.text).join(''))].join('\n'),
      palavrasArquivo: secao(t, 'Palavras-chave').split('\n').map(l => l.replace(/^- /, '').trim()).filter(Boolean),
    }),
    ...(categoria ? { categoria: { _type: 'reference', _ref: categoria } } : {}),
    status: 'publicado',
    dataPublicacao: data,
    corpo,
  }
})

for (const d of docs) {
  const links = d.corpo.flatMap(b => b.markDefs?.map(m => m.href) ?? [])
  const n = s => d.corpo.filter(s).length
  console.log(`${d._id}\n  "${d.titulo}" | /${d.slug.current} | ${d.dataPublicacao} | cat ${d.categoria?._ref ?? '—'}\n  descrição ${d.descricao.length} chars | ${d.corpo.length} blocos (${n(b => b.style === 'h2')} h2, ${n(b => b.style === 'h3')} h3, ${n(b => b.listItem)} bullets, ${n(b => b._type === 'divisoria')} divisória) | links: ${links.join(', ')}\n  palavras (${d.palavrasChave.length}): ${d.palavrasChave.join(' · ')}`)
  if (d.descricao.length > 160) console.warn('  ⚠ descrição > 160')
}
if (!docs.length) throw new Error('nenhum conteúdo encontrado no arquivo')
if (process.argv.includes('--dry')) process.exit(0)

const token = (process.env.SANITY_TOKEN || (readFileSync(new URL('../.env.local', import.meta.url), 'utf8').match(/^SANITY_TOKEN=(.*)$/m) || [])[1] || '').trim()
if (!token) { console.error('Defina SANITY_TOKEN'); process.exit(1) }
const client = createClient({ projectId: 'lyajz0yy', dataset: 'production', apiVersion: '2024-01-01', token, useCdn: false })
// slug já usado por outro conteúdo publicado?
const ocupados = await client.fetch('*[_type=="conteudo" && slug.current in $s && !(_id in path("drafts.**"))]{_id,"s":slug.current}', { s: docs.map(d => d.slug.current) })
if (ocupados.length) { console.error('Slug já existe:', ocupados); process.exit(1) }
const tx = client.transaction(); docs.forEach(d => tx.createOrReplace(d))
const r = await tx.commit()
console.log('✅ gravados como rascunho:', r.results.map(x => x.id).join(', '))
