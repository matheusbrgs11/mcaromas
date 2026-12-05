# MC Aromas — novo site da Maria Clara Aromas

**Ver o site no ar: [mcaromas.vercel.app](https://mcaromas.vercel.app)**

Publicado na Vercel: cada envio para a branch `main` atualiza o site.

A Vercel só publica commits de membros do projeto; os do Vinícius entram no ar junto com o próximo commit do Matheus.

Protótipo navegável do novo e-commerce da [Maria Clara Aromas](https://www.mariaclaraaromas.com/). Produtos e fotos são reais; sacola, frete, pagamento e pedido são simulados, nada é enviado.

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
| `checkout.html`, `pedido.html` | Finalizar compra e pedido confirmado (simulados) |

## Estrutura

```
assets/site.css    sistema visual
assets/site.js     topo, rodapé, sacola, cards e girassol das margens
assets/dados.js    produtos e textos
img/               fotos de produto, ambiente e o girassol desenhado
```

Testes: `?luz=dourada|antes` e `?girassol=traco|aquarela|nenhum` comparam as variações do hero e do girassol.

## A confirmar com a marca

Frete grátis a partir de quanto, parcelas, embalagem de presente, preço da Box Flower e do Kit, prazo de troca, CNPJ, depoimentos reais. Valores entre colchetes no site são essas lacunas.
