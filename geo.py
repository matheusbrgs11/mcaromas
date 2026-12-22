#!/usr/bin/env python3
"""GEO/SEO da Maria Clara Aromas: o "mapa" para buscadores e IAs lerem o site.

Gera robots.txt, sitemap.xml e llms.txt e atualiza, dentro dos HTML, os trechos entre
<!-- geo --> e <!-- /geo --> (endereço oficial da página, prévia de link e dados estruturados).
Rode sempre que mudar produto, preço, texto ou domínio:   python3 geo.py
Ao publicar em outro domínio, troque só a linha BASE. Só entram aqui dados confirmados pela marca."""
import json, re, html, pathlib
BASE = 'https://mcaromas.vercel.app'
FONE = '+55 34 9695-9616'
ZAP = 'https://wa.me/553496959616'
INSTA = 'https://www.instagram.com/mariaclaraaromas/'
R = pathlib.Path(__file__).parent
ler = lambda f: (R/f).read_text(encoding='utf-8')
def gravar(f, t): (R/f).write_text(t, encoding='utf-8')

d = ler('assets/dados.js')
M = json.loads(d[d.index('{', d.index('window.MCA')):d.rindex('}')+1])
LIN = {l['slug']: l for l in M['linhas']}
brl = lambda v: ('R$ %.2f' % v).replace('.', ',')
def prod(p):
    t, l = M['tipos'][p['tipo']], LIN[p['linha']]
    return dict(id=p['id'], nome=f"{t['nome']} {l['nome']}", t=t, l=l, preco=t['preco'],
                url=f"{BASE}/produto.html?p={p['id']}", rel=f"produto.html?p={p['id']}", img=f"{BASE}/img/produtos/{p['id']}.webp")
P = [prod(p) for p in M['produtos']]

MARCA = {'@type': 'Organization', '@id': BASE+'/#marca', 'name': 'Maria Clara Aromas', 'url': BASE+'/',
  'logo': BASE+'/img/amb/logo.webp', 'image': BASE+'/img/amb/hero-girassois.webp', 'slogan': 'Cuidar também é perfumar.',
  'description': 'Perfumaria autoral brasileira para casa: difusores, home sprays, sabonetes líquidos, águas perfumadas, velas, Box Flower e presentes feitos à mão, com essências importadas da França.',
  'founder': {'@type': 'Person', 'name': 'Maria Clara'}, 'areaServed': {'@type': 'Country', 'name': 'Brasil'},
  'sameAs': [INSTA],
  'contactPoint': {'@type': 'ContactPoint', 'contactType': 'customer service', 'telephone': FONE, 'url': ZAP, 'availableLanguage': 'pt-BR'}}
def produto(p):
    return {'@type': 'Product', '@id': p['url'], 'name': p['nome'], 'url': p['url'], 'image': p['img'], 'size': p['t']['tam'],
      'category': p['t']['plural'], 'description': f"{p['t']['desc']} Aroma {p['l']['nome']}: {p['l']['notas']}",
      'brand': {'@id': BASE+'/#marca'},
      'offers': {'@type': 'Offer', 'url': p['url'], 'priceCurrency': 'BRL', 'price': '%.2f' % p['preco'], 'seller': {'@id': BASE+'/#marca'}}}

limpa = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()
def faq(f):
    q = [(limpa(a), limpa(b)) for a, b in re.findall(r'<details[^>]*><summary>(.*?)</summary><div>(.*?)</div></details>', ler(f), re.S)]
    assert q and not any('[' in b for _, b in q), f'{f}: pergunta sem resposta confirmada'
    return q
faqld = lambda f: {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': a, 'acceptedAnswer': {'@type': 'Answer', 'text': b}} for a, b in faq(f)]}
livros = [(limpa(t), limpa(a), [limpa(x) for x in re.findall(r'<p>(.*?)</p>', c, re.S)])
          for t, a, c in re.findall(r'<article><h2>(.*?)</h2><p>Por (.*?)</p>(.*?)</article>', ler('historia.html'), re.S)]
assert len(livros) == 4

SITE = {'@type': 'WebSite', '@id': BASE+'/#site', 'name': 'Maria Clara Aromas', 'url': BASE+'/', 'inLanguage': 'pt-BR', 'publisher': {'@id': BASE+'/#marca'}}
serv = lambda nome, desc: {'@type': 'Service', 'name': nome, 'description': desc, 'provider': {'@id': BASE+'/#marca'}, 'areaServed': 'Brasil'}
PAG = {  # arquivo: (imagem, dados estruturados)
 'index.html': ('hero-girassois', [MARCA, SITE, faqld('index.html')]),
 'loja.html': ('linha-girassois', [MARCA, {'@type': 'ItemList', 'name': 'Produtos Maria Clara Aromas', 'numberOfItems': len(P),
    'itemListElement': [{'@type': 'ListItem', 'position': i+1, 'item': produto(p)} for i, p in enumerate(P)]}]),
 'historia.html': ('fundadora', [MARCA, {'@type': 'AboutPage', 'name': 'A biblioteca da Maria Clara Aromas', 'url': BASE+'/historia.html', 'about': {'@id': BASE+'/#marca'},
    'hasPart': [{'@type': 'Article', 'headline': t, 'author': {'@type': 'Person', 'name': a}, 'articleBody': ' '.join(c)} for t, a, c in livros]}]),
 'noivas.html': ('noiva-veu', [MARCA, serv('Convites de madrinha, lembranças e aroma para casamentos', 'Caixas de convite de madrinha, lembranças perfumadas para convidados e cúpulas de flores, feitas à mão com o aroma escolhido pelo casal.'), faqld('noivas.html')]),
 'box-flower.html': ('box-rosas-wide', [MARCA, serv('Box Flower', 'Flores com toque real numa caixa da marca, com um home spray no aroma escolhido. Tamanhos P, M e G, com cores de flores e caixa personalizáveis.')]),
 'presente.html': ('caixa-livro', [MARCA]), 'quiz.html': ('linha-flat', [MARCA]), 'cantinho.html': ('bandeja-girassois', [MARCA]),
}
def bloco(f, novo, ini='<!-- geo -->', fim='<!-- /geo -->', antes='</head>'):
    s = ler(f); b = f'{ini}\n{novo}\n{fim}'
    s = re.sub(re.escape(ini)+r'.*?'+re.escape(fim), lambda m: b, s, flags=re.S) if ini in s else s.replace(antes, b+'\n'+antes, 1)
    gravar(f, s)
url = lambda f: BASE+'/' + ('' if f == 'index.html' else f)
for f, (img, ld) in PAG.items():
    s = ler(f); tit = limpa(re.search(r'<title>(.*?)</title>', s, re.S)[1]); desc = html.unescape(re.search(r'name="description" content="(.*?)"', s)[1])
    e = lambda x: html.escape(x, quote=True); I = f'{BASE}/img/amb/{img}.webp'
    bloco(f, '\n'.join([f'<link rel="canonical" href="{url(f)}">', '<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Maria Clara Aromas">',
      f'<meta property="og:title" content="{e(tit)}">', f'<meta property="og:description" content="{e(desc)}">', f'<meta property="og:url" content="{url(f)}">', f'<meta property="og:image" content="{I}">', '<meta name="twitter:card" content="summary_large_image">',
      '<script type="application/ld+json">'+json.dumps({'@context': 'https://schema.org', '@graph': ld}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')+'</script>']))
# lista de produtos em HTML na loja (o JavaScript troca pelos cards)
bloco('loja.html', '\n'.join(f'<article><h2><a href="{p["rel"]}">{p["nome"]}</a></h2><p>{brl(p["preco"])} · {p["t"]["tam"]}. {p["l"]["notas"]}</p></article>' for p in P), '<!-- lista -->', '<!-- /lista -->', '</div><!-- fim da grade -->')

IAS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended']
FECHA = 'Disallow: /checkout.html\nDisallow: /pedido.html\n'
gravar('robots.txt', '# Buscadores e IAs são bem-vindos. Resumo da marca para IAs: '+BASE+'/llms.txt\nUser-agent: *\nAllow: /\n'+FECHA+'\n'
  + '\n'.join('User-agent: '+b for b in IAS)+'\nAllow: /\n'+FECHA+f'\nSitemap: {BASE}/sitemap.xml\n')
gravar('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + ''.join(f'  <url><loc>{html.escape(u)}</loc></url>\n' for u in [url(f) for f in PAG]+[p['url'] for p in P])+'</urlset>\n')

L = [f'# Maria Clara Aromas', '', '> '+MARCA['description'], '',
 'Marca autoral criada por Maria Clara, perfumista e fundadora, com a filha Maria Fernanda, sócia. As fragrâncias são 100% autorais, com essências importadas da França e 25% de concentração. O girassol é o símbolo da marca. Envia para todo o Brasil.', '',
 f'- Atendimento e compra com a curadoria: WhatsApp {FONE} ({ZAP})', f'- Instagram: {INSTA}', '', '## Páginas', '']
NOMES = {'index.html': 'Início', 'loja.html': 'Todos os produtos', 'presente.html': 'Encontre o presente ideal', 'noivas.html': 'Noivas e madrinhas', 'box-flower.html': 'Box Flower', 'quiz.html': 'Encontre seu aroma', 'cantinho.html': 'Monte seu cantinho', 'historia.html': 'Nossa história'}
for f, n in NOMES.items(): L.append(f"- [{n}]({url(f)}): {html.unescape(re.search(r'name=.description. content=.(.*?)\">', ler(f))[1])}")
L += ['', '## Qual aroma escolher', '']
for l in M['linhas']: L += [f"### {l['nome']}", '', f"Família: {l['familia']}. {l['notas']} {l['curto']}", f"Sensações: {', '.join(l['sens']).lower()}. Indicado para: {', '.join(l['onde']).lower()}.", f"Ver a linha: {BASE}/loja.html?a={l['slug']}", '']
L += ['## Formatos e preços', '']
for k, t in M['tipos'].items(): L.append(f"- {t['nome']} ({t['tam']}), {brl(t['preco'])}: {t['desc']} Aromas: {', '.join(p['l']['nome'] for p in P if p['t'] is t)}.")
L += ['', '## Produtos', ''] + [f"- [{p['nome']}]({p['url']}): {brl(p['preco'])}, {p['t']['tam']}" for p in P]
L += ['', '## Perguntas frequentes', '']
for a, b in faq('index.html')+faq('noivas.html'): L += [f'**{a}** {b}', '']
L += ['## História da marca', '']
for t, a, c in livros: L += [f'### {t}, por {a}', '']+[x+'\n' for x in c]
gravar('llms.txt', '\n'.join(L).rstrip()+'\n')
print(len(P), 'produtos,', len(PAG), 'páginas')
