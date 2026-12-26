# MC Aromas — novo site da Maria Clara Aromas

**Ver o site no ar: [mcaromas.vercel.app](https://mcaromas.vercel.app)**

Publicado na Vercel: cada envio para a branch `main` atualiza o site.

Teste de publicação feito em 26/12/2026.

A Vercel só publica commits de membros do projeto; os do Vinícius entram no ar junto com o próximo commit do Matheus.

Protótipo navegável do novo e-commerce da [Maria Clara Aromas](https://www.mariaclaraaromas.com/). Produtos e fotos são reais; o pedido, a newsletter e o formulário das noivas abrem o WhatsApp da marca com a mensagem pronta. Ainda não há pagamento nem cálculo de frete no site.

**Versão anterior** (o site com rotas `#/` e o protótipo `/novo`): guardada intacta na branch [`site-matheus`](https://github.com/matheusbrgs11/mcaromas/tree/site-matheus).

## Como abrir

HTML, CSS e JS puros, sem instalar nada:

```bash
python3 serve.py            # http://localhost:5173
```

## Páginas

| Arquivo | Tela |
|---|---|
| `index.html` | Início (hero golden hour, aromas, quiz, história, perguntas) |
| `loja.html` | Loja com filtros |
| `produto.html?p=<slug>` | Produto |
| `quiz.html` | Quiz "Descubra seu aroma" |
| `cantinho.html` | Monte seu cantinho |
| `noivas.html` | Noivas e madrinhas |
| `checkout.html`, `pedido.html` | Monta o pedido e envia pelo WhatsApp |

## Estrutura

```
assets/site.css    sistema visual
assets/site.js     topo, rodapé, sacola, cards e girassol das margens
assets/dados.js    produtos e textos
img/               fotos de produto, ambiente e o girassol desenhado
```

Testes: `?luz=dourada|antes` e `?girassol=traco|aquarela|nenhum` comparam as variações do hero e do girassol.

## GEO: o "mapa" para IAs e buscadores

`python3 geo.py` gera `robots.txt`, `sitemap.xml` e `llms.txt` e atualiza os dados estruturados dos HTML (trechos entre `<!-- geo -->`). Rode de novo sempre que mudar produto, preço, texto ou domínio. Para trocar o domínio, mude só a linha `BASE`.

Os textos dos livros estão em `assets/biblioteca.js` e em `historia.html`: ao editar um, edite o outro.

## A confirmar com a marca

Estes dados ainda não vieram e por isso não aparecem no site:

- Frete grátis a partir de quanto e número de parcelas (`CFG`, no começo de `assets/site.js`)
- CNPJ, endereço e horário da loja
- Prazo e regra de troca, duração do difusor, composição e se os produtos são hipoalergênicos
- Preço da Box Flower, da embalagem de presente e do Kit
- Noivas: antecedência mínima, quantidade mínima e tempo de resposta
- Depoimentos reais de clientes, que a Maria Fernanda quer com destaque na página de produto (05/12). Coloque em `depoimentos`, no começo de `assets/dados.js`: `{"texto":"...","nome":"..."}`. A seção aparece sozinha
- Linhas: ela falou em nove no total (07/12) e o site tem seis
- Pagamento e frete automáticos (hoje a curadoria combina pelo WhatsApp)
- Vídeos do Instagram (a seção usa fotos)
