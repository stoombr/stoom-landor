/**
 * Estrutura de palavras-chave curtas e médias dos conteúdos do blog.
 *
 * Os arquivos semanais trazem só palavras de cauda longa ("conferência de destinatário e unidade").
 * Na importação, cada artigo ganha antes delas:
 *   1. as palavras-base da categoria (curtas, de alto volume);
 *   2. as palavras de cada tema encontrado no título, na descrição ou nos subtítulos (médias).
 * As de cauda longa do arquivo vêm depois, sem duplicar, até o limite de MAX_PALAVRAS.
 *
 * Para incluir um termo novo: acrescente-o na categoria (vale para todos os artigos dela)
 * ou crie um tema com a expressão regular que o identifica.
 */

export const MAX_PALAVRAS = 12

/** Curtas: entram em todo artigo da categoria. */
export const PALAVRAS_POR_CATEGORIA = {
  'categoria-condominios': ['smart locker', 'locker para condomínio', 'encomendas em condomínio'],
  'categoria-varejo-ecommerce': ['smart locker', 'locker para varejo', 'e-commerce'],
  'categoria-industria': ['smart locker', 'locker industrial', 'almoxarifado'],
  'categoria-gestao-operacao': ['smart locker', 'gestão de lockers', 'operação de lockers'],
  'categoria-smart-lockers': ['smart locker', 'armário inteligente', 'locker inteligente'],
  'categoria-logistica': ['logística', 'last mile', 'gestão de entregas'],
}

/** Médias: entram quando o tema aparece no título, na descrição ou nos H2. */
export const PALAVRAS_POR_TEMA = [
  [/portaria|porteiro|zelador/i, ['portaria']],
  [/encomenda/i, ['gestão de encomendas', 'recebimento de encomendas']],
  [/morador|síndic/i, ['gestão de condomínio']],
  [/devolução de (pedido|compra|produto)|reversa|troca e devolução/i, ['logística reversa', 'devolução de pedidos']],
  [/clique e retire|click and collect|retirada na loja|retirada em loja/i, ['click and collect', 'retirada em loja']],
  [/omnichannel/i, ['omnichannel']],
  [/retirada d[eo]s? pedidos?|pedidos? com vários volumes/i, ['retirada de pedidos']],
  [/ponto de retirada|pickup/i, ['ponto de retirada', 'pickup point']],
  [/\bERP\b|integra/i, ['integração ERP', 'integração de sistemas']],
  [/ferramenta/i, ['controle de ferramentas', 'gestão de ferramentas']],
  [/materia(l|is)|EPI|estoque/i, ['controle de materiais']],
  [/rastreab/i, ['rastreabilidade']],
  [/indicador|KPI|métrica/i, ['indicadores logísticos', 'KPIs de entrega']],
  [/contingência|indisponível|falha|manutenção/i, ['plano de contingência', 'manutenção de lockers']],
  [/implanta|instala/i, ['implantação de lockers', 'instalação de smart lockers']],
  [/dimension|capacidade|ocupação/i, ['dimensionamento de lockers']],
  [/avaria|dano/i, ['mercadoria avariada', 'entrega segura']],
  [/sustent|verde|emiss/i, ['logística sustentável', 'entrega sustentável']],
  [/última milha|last mile/i, ['última milha']],
]

/**
 * Devolve a lista final: categoria → temas → as do arquivo, sem repetir (ignora maiúsculas/acentos de caixa).
 * `texto` = título + descrição + subtítulos do artigo.
 */
export function enriquecerPalavras({ categoria, texto, palavrasArquivo }) {
  const temas = PALAVRAS_POR_TEMA.filter(([re]) => re.test(texto)).flatMap(([, p]) => p)
  const vistas = new Set()
  const saida = []
  for (const p of [...(PALAVRAS_POR_CATEGORIA[categoria] ?? []), ...temas, ...palavrasArquivo]) {
    const n = p.trim().toLowerCase()
    if (n && !vistas.has(n)) { vistas.add(n); saida.push(p.trim()) }
  }
  // Nunca corta as do arquivo: o limite só reduz as curtas/médias excedentes.
  const doArquivo = new Set(palavrasArquivo.map(p => p.trim().toLowerCase()))
  while (saida.length > MAX_PALAVRAS) {
    const i = saida.findLastIndex(p => !doArquivo.has(p.toLowerCase()))
    if (i === -1) break
    saida.splice(i, 1)
  }
  return saida
}
