'use client'

// Scripts de rastreamento do site: GTM (que injeta Google Ads e Clarity),
// GA4, HubSpot, Meta Pixel e LinkedIn Insight.
//
// Em quase todas as rotas eles carregam como sempre (afterInteractive). Nas
// rotas de ROTAS_ADIADAS eles so entram na primeira interacao do visitante
// (rolar, tocar, mover o mouse, teclar) ou depois de ATRASO_MAXIMO_MS, o que
// vier primeiro.
//
// Por que: no /smart-locker o TBT do PageSpeed mobile oscilava de 100 a
// 1.310 ms conforme a rodada, e quase tudo era desses scripts caindo juntos
// na janela medida (o codigo proprio da pagina fica em ~50 ms).
// Custo aceito pelo usuario em 11/12/2026: quem sai antes de interagir e antes
// do atraso maximo nao conta PageView no GA4/Meta/Ads/Clarity. Formulario nao
// e afetado: ninguem envia sem interagir, entao os scripts e o cookie
// hubspotutk ja estao la. NAO aplicar nas LPs de campanha (/varejo,
// /condominio): la a atribuicao dos anuncios depende desse PageView.
//
// Uma vez liberados, ficam liberados: o layout nao remonta na navegacao, e
// sair de uma rota adiada para outra libera na hora.

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Script from 'next/script'

const ROTAS_ADIADAS = new Set(['/smart-locker'])
const ATRASO_MAXIMO_MS = 5000
const EVENTOS_INTERACAO = ['pointerdown', 'touchstart', 'scroll', 'wheel', 'keydown', 'mousemove'] as const

export default function TrackingScripts() {
  const pathname = usePathname()
  const adiar = ROTAS_ADIADAS.has(pathname)
  const [liberado, setLiberado] = useState(false)

  useEffect(() => {
    if (!adiar || liberado) return
    const liberar = () => setLiberado(true)
    const timer = window.setTimeout(liberar, ATRASO_MAXIMO_MS)
    const opcoes = { once: true, passive: true } as const
    EVENTOS_INTERACAO.forEach((e) => window.addEventListener(e, liberar, opcoes))
    return () => {
      window.clearTimeout(timer)
      EVENTOS_INTERACAO.forEach((e) => window.removeEventListener(e, liberar))
    }
  }, [adiar, liberado])

  if (adiar && !liberado) return null

  return (
    <>
      <Script
        id="gtm-script"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-TLN423QH');`,
        }}
      />
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-S12SFW8SV2"
        strategy="afterInteractive"
      />
      <Script
        id="ga4-script"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-S12SFW8SV2');`,
        }}
      />
      <Script id="hs-script-loader" src="//js.hs-scripts.com/51547160.js" strategy="afterInteractive" />
      <Script
        id="meta-pixel-script"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '999675166432051');
fbq('track', 'PageView');`,
        }}
      />
      <Script
        id="linkedin-insight-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `_linkedin_partner_id = "10718305";
window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
window._linkedin_data_partner_ids.push(_linkedin_partner_id);`,
        }}
      />
      <Script
        id="linkedin-insight-loader"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `(function(l) {
if (!l){window.lintrk = function(a,b){window.lintrk.q.push([a,b])};
window.lintrk.q=[]}
var s = document.getElementsByTagName("script")[0];
var b = document.createElement("script");
b.type = "text/javascript";b.async = true;
b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
s.parentNode.insertBefore(b, s);
})(window.lintrk);`,
        }}
      />
    </>
  )
}
