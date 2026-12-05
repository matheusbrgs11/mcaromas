# MC Aromas — prévia do novo site da Maria Clara Aromas

**Ver o site no ar: [mcaromas.vercel.app](https://mcaromas.vercel.app)**

Publicado na Vercel: cada envio para a branch `main` atualiza o site automaticamente.

Outras versões no mesmo endereço: o protótipo em [/novo](https://mcaromas.vercel.app/novo/) e o novo site do Vinícius em [/site](https://mcaromas.vercel.app/site/).

Protótipo navegável do novo e-commerce da [Maria Clara Aromas](https://www.mariaclaraaromas.com/), construído a partir dos materiais da própria marca:

- **Briefing UX/UI para novo Tema de E-commerce**: estrutura da home, listagem, página de produto e funcionalidades especiais.
- **Brandbook**: paleta, tipografia, girassol, tom de voz e a maquete do site.
- **Manual de produtos**: textos de cada linha, sensações, onde usar e notas olfativas.
- **Pasta "Materiais e Referências" do Drive**: identidade, inspirações, produtos, serviços, público, requisitos, diretrizes de experiência, comunicação e a história da marca.
- **Referências de concorrentes**: Minussi (frases afetivas), Amyi (quiz e kit de descoberta), L'Occitane (vitrine em arcos), Parafinesse (presente pela emoção) e Tania Bulhões (sofisticação e selos).

## Como abrir

Não precisa instalar nada. Na pasta do projeto:

```bash
python3 serve.py
```

Depois abra http://localhost:5173. O `serve.py` desliga o cache, para o navegador nunca mostrar uma versão antiga. Também funciona em qualquer hospedagem estática (GitHub Pages, Netlify, Vercel).

## Identidade visual

- **Cores do brandbook:**
  - amarelos FDF8E1 a F9DC5C;
  - verdes pistache D7E3C3 a 6A7C54;
  - Mocha Mousse (A47864) e Cambridge Brown (6F4433);
  - salmão F2776E a FACDA1;
  - rosa claro.
- **Tipografia:** Allura (caligrafia), Libre Baskerville (títulos) e Open Sans (texto).
- **Títulos:** caixa alta com a inicial em caligrafia, como na maquete do brandbook. Na função `T()`, um `*` antes da palavra marca a inicial em caligrafia.
- **Ornamento:** girassol em traço fino.

## Estrutura

```
index.html          cabeçalho, rodapé, newsletter, WhatsApp e sobreposições
assets/styles.css   paleta, tipografia, componentes e responsivo
assets/app.js       catálogo, textos da marca, roteador e todas as páginas
```

## Navegação

SPA sem dependências, com rotas por hash e `history.pushState`. Toda página interna e toda sobreposição tem um botão **Voltar**.

| Rota | Tela |
|---|---|
| `#/` | Início |
| `#/loja` | Produtos com filtros por categoria (`c`), fragrância (`f`), finalidade (`u`) e ordem (`s`) |
| `#/fragrancias`, `#/fragrancia/:slug` | As linhas e a página de cada uma |
| `#/produto/:id` | Produto: galeria, notas e sensações, assinatura, compre junto, modo de uso, história, avaliações |
| `#/box-flower` | Personalização da Box Flower (encomenda pelo WhatsApp) |
| `#/presentes` | Kits presenteáveis por fragrância (caixa estampada ou caixa livro) |
| `#/lembrancinhas` | Lembrancinhas e identidade olfativa para empresas |
| `#/nossa-historia` | História da marca, a arte da perfumaria, missão, visão e valores |
| `#/quiz` | Quiz sensorial "Descubra seu perfume" |
| `#/assinatura` | Programa de assinatura sensorial (proposta) |
| `#/diario`, `#/diario/:slug` | Diário com conteúdo da marca |
| `#/favoritos`, `#/conta` | Lista de desejos, login e histórico de pedidos (demonstração) |
| `#/checkout`, `#/pedido/:n` | Checkout com frete pelo CEP, cupom e envio como presente |
| `#/notas` | Anotações da prévia: como cada item do briefing foi atendido |
| `#/sacola`, `#/busca`, `#/menu`, `#/avise/:id` | Sobreposições (fecham com Voltar ou Esc) |

Carrinho, favoritos e pedidos de teste ficam no `localStorage` do navegador.

## Imagens

- **Só materiais da marca:** o site usa apenas imagens dos documentos, dos links e das referências enviadas pela marca.
- **Marca d'água de girassóis** (`assets/img/`), aplicada bem de leve no banner, nas seções da home e nas páginas internas:
  - girassol em aquarela e estampa floral de traço: extraídos do Brandbook;
  - girassol realista e girassóis pendentes no céu dourado: fotos de referência enviadas pela marca.
- **Banner em luz de fim de tarde (golden hour):** só produtos, sem fotos de pessoas.
- **Fotos de estúdio:** vêm do site atual (Wix).
- **Fotos de ambiente, da marca e da Maria Clara:** são carregadas da pasta "5. Conteúdo e Recursos Visuais" do Drive, pelo endereço público do Google.
- **Atenção:** a página usa `<meta name="referrer" content="no-referrer">`, porque o Google recusa essas fotos quando o pedido informa o site de origem.
- **No site final:** as fotos devem ser hospedadas na própria plataforma.

## A confirmar com a marca

- Preços sem valor público:
  - Box Flower (P, M, G), Kit Experiências Sensoriais e Cúpula de Flores;
  - linhas Girassóis Premium, Paixão em Chamas e Raízes;
  - valor das caixas dos kits.
  - Esses itens aparecem com "Preço a confirmar" e botão de encomenda pelo WhatsApp.
- Preços dos produtos das linhas: são os do site atual. Volumes seguem o documento de produtos.
- Regras de assinatura, frete grátis, cupons, valores de frete (simulados) e parcelamento.
- Depoimentos: o bloco está como exemplo de layout e precisa receber os depoimentos reais.
- Fotos de produto com fundo branco para todas as linhas e vídeos curtos dos produtos em uso.
- Login, cadastro, checkout e formulários são demonstração: nada é enviado.
