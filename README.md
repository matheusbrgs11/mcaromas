# MC Aromas — prévia do novo site da Maria Clara Aromas

**Ver o site no ar: [mcaromas.vercel.app](https://mcaromas.vercel.app)**

Publicado na Vercel: cada envio para a branch `main` atualiza o site automaticamente.

Protótipo navegável de redesign do e-commerce da [Maria Clara Aromas](https://www.mariaclaraaromas.com/), com o objetivo de posicionar a marca mais perto das casas de perfumaria para casa de alto padrão (Diptyque, Byredo, Trudon, Jo Malone) sem romper com a identidade atual: logo com girassol, Playfair Display em itálico, o coral (agora mais terroso) e o verde do logotipo.

## Como abrir

Não precisa instalar nada. Na pasta do projeto:

```bash
python3 serve.py
```

Depois abra http://localhost:5173. O `serve.py` desliga o cache, para o navegador nunca mostrar uma versão antiga. Também dá para abrir o `index.html` direto, com dois cliques. Também funciona em qualquer hospedagem estática (GitHub Pages, Netlify, Vercel).

## Estrutura

```
index.html          página inicial + casca das páginas internas
assets/styles.css   design tokens, componentes e responsivo
assets/app.js       dados do catálogo, roteador e todas as interações
assets/portal.js    a porta do jardim (abertura animada)
```

## Navegação

SPA sem dependências, com rotas por hash e `history.pushState`. Toda página interna e toda sobreposição tem um botão **Voltar**, que retorna à tela anterior; o botão voltar do navegador faz o mesmo.

| Rota | Tela |
|---|---|
| `#/` | Início |
| `#/casa` | Loja, com filtros por formato e aroma e ordenação (`?t=Difusor&a=lavanda&s=asc`) |
| `#/aromas`, `#/aroma/:slug` | As seis assinaturas e a linha de cada uma |
| `#/produto/:id` | Página de produto (galeria, notas, quantidade, comprar agora, avise-me) |
| `#/presentes` | Edição limitada, Coffret e **Monte sua caixa presente** |
| `#/atelie`, `#/circulo` | História da marca e clube de acesso antecipado |
| `#/favoritos`, `#/conta` | Lista de desejos e conta (demonstração) |
| `#/checkout`, `#/pedido/:n` | Checkout simulado e confirmação |
| `#/sacola`, `#/busca`, `#/menu`, `#/avise/:id` | Sobreposições (também fecham com Voltar ou Esc) |
| `#/info/:slug` | Entregas, trocas, contato, corporativo, privacidade |

A sacola, os favoritos e os pedidos de teste ficam no `localStorage` do navegador.

## A porta do jardim (abertura)

A marca se apresenta como um jardim encantado, então o site começa diante de um muro de pedra com hera, girassóis e lavanda, ao entardecer, com uma porta rústica de madeira em arco. A luz dourada escapa pela fresta, pela soleira e pela fechadura, e vagalumes passeiam pela cena.

Ao clicar em **Abrir a porta**, tocar na porta, rolar a página ou apertar Enter, as folhas destravam e se abrem para dentro, a luz invade a cena com raios, poeira dourada e pétalas, e a câmera atravessa o vão até a página principal.

- Tudo é desenhado por código em `assets/portal.js`: veios e nós da madeira, ferragens, pedras e musgo (canvas e CSS 3D, sem imagens).
- Aparece uma vez por sessão, só na página inicial. Links diretos (`#/casa`, `#/produto/...`) entram sem a porta.
- **Pular** (ou Esc) fecha na hora. Quem configurou o aparelho para reduzir animações entra direto.
- Para ver de novo: link "Entrar de novo pela porta do jardim" no rodapé, ou abra `/?porta`.

## Interações (inspiradas no 21st.dev, reescritas em JS puro)

- Scroll Media Expansion Hero: a foto nasce numa moldura em arco e ocupa a tela ao rolar
- Blur Reveal no título
- Italic Sweep Scroll Text com os nomes dos aromas
- Shimmering Text no selo de edição limitada
- Interactive Image Accordion com os seis aromas
- Product Hover Showcase: foto de estúdio vira foto de ambiente
- Underline to Background e Progressive Blur no cabeçalho
- Motion Footer com a assinatura "Maria Clara"

O botão **Anotações da prévia**, na página inicial, explica o gatilho de compra de cada seção.

## Conteúdo provisório (confirmar antes de publicar)

- Notas olfativas de cada aroma
- História do ateliê e citação da fundadora
- Box Flower Café: preço (R$ 289), tiragem (120) e estoque (37). Escassez precisa ser real.
- Coffret Descoberta: produto sugerido, ainda não existe
- Frete cortesia acima de R$ 300, valores de frete e parcelamento
- Login, cadastro, checkout e formulários são demonstração: nada é enviado

As fotos são carregadas do CDN do site atual (Wix). Para produção, o ideal é refazer as fotos de produto com fundo neutro e boa luz, ou gerar modelos 3D.
