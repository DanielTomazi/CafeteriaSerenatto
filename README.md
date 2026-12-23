<div align="center">
  <img src="./public/images/logo.webp" alt="Logo Serenatto" width="225">

  <h3>Site do Café & Bistrô Serenatto, feito em Angular com cena 3D, animações de rolagem e pedido interativo.</h3>

[![Website](https://img.shields.io/badge/Website-Live-brightgreen)](https://bistro-serenatto.vercel.app)
![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-0AE448?logo=gsap&logoColor=black)
![Sass](https://img.shields.io/badge/Sass-CC6699?logo=sass&logoColor=white)

</div>

![Página inicial com uma xícara de café em 3D](./docs/inicio.webp)

## Sobre o projeto

O **Serenatto** é o site de um café & bistrô fictício. A primeira versão usava HTML, CSS, JavaScript e Bootstrap. Esta versão foi migrada para **Angular**, com componentes standalone, signals e uma identidade visual nova: verde folha de café, o latão do logotipo e cantos em formato de folha.

## Conheça o site

### Início

A xícara da imagem acima não é uma foto: é uma cena em Three.js com geometria criada por código. O vapor é um shader e a arte do latte é desenhada em canvas. Clique na xícara ou em **Mexer o café** para girar a bebida. Ao rolar a página, a câmera sobe até olhar dentro da xícara.

### Sobre

O texto se acende palavra por palavra conforme a rolagem, e a foto se expande até ocupar a tela inteira.

![Foto do café se expandindo durante a rolagem](./docs/sobre.webp)

### Serviços

Três painéis que se abrem ao passar o mouse. O botão **Quero detalhes** abre uma gaveta lateral com as informações de cada serviço.

![Painéis expansíveis de Café & Bistrô, Buffet e Delivery](./docs/servicos.webp)

### Do grão à sua xícara

No desktop, a seção fica fixa e a rolagem vertical move a história na horizontal. No celular, ela vira um carrossel de deslizar.

![Etapas de produção do café em rolagem horizontal](./docs/jornada.webp)

### Cardápio

Seis categorias e uma busca que ignora acentos ("pao" encontra "Pão de Queijo"). Ao adicionar um item, a foto voa até a sacola. Aqui também dá para ver o **tema claro**, que se abre em círculo a partir do botão no topo.

![Cardápio na categoria Doces, em tema claro](./docs/cardapio.webp)

### Pedido

A sacola calcula o total, fica salva no navegador e gera uma mensagem de WhatsApp com o resumo do pedido.

![Gaveta com itens, quantidades e total do pedido](./docs/pedido.webp)

### Desenhe o seu café

Arraste os pontos do gráfico para montar seu perfil de sabor. O site compara o desenho com o perfil de cada café e recomenda o mais próximo. Também funciona com as setas do teclado.

![Gráfico de sabor interativo com o café recomendado](./docs/sabor.webp)

### Espaço

Marcadores sobre a foto mostram o que o ambiente oferece. No celular, a imagem desliza até o ponto escolhido.

![Foto do salão com marcadores interativos](./docs/espaco.webp)

### Contato

Formulário com validação, máscara de telefone e avaliação em estrelas. O telefone é opcional para quem prefere resposta por email.

![Formulário de contato](./docs/contato.webp)

### No celular

O layout foi adaptado para telas a partir de 320px, com menu em tela cheia, abas deslizantes e áreas de toque confortáveis.

![Quatro telas do site no celular](./docs/mobile.webp)

## Tecnologias

| Tecnologia | Uso no projeto |
| --- | --- |
| Angular 22 | Componentes standalone, signals e formulários reativos |
| Three.js | Xícara, grãos e vapor em 3D, carregados em um pacote separado |
| GSAP e ScrollTrigger | Animações ligadas à rolagem |
| Lenis | Rolagem suave |
| Sass | Estilos por componente e tokens de design |
| Vitest | Testes unitários |

## Acessibilidade

- Navegação por teclado, inclusive no gráfico de sabor
- Animações reduzidas para quem ativa essa preferência no sistema
- Uma foto substitui a cena 3D quando o navegador não tem WebGL

## Como executar

Requer Node.js 22.22.3 ou superior da linha 22, 24.15 ou superior da linha 24, ou 26 em diante.

```bash
git clone https://github.com/seu-usuario/CafeteriaSerenatto.git
cd CafeteriaSerenatto
npm install
npm start
```

Acesse `http://localhost:4200`.

| Comando | O que faz |
| --- | --- |
| `npm start` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção em `dist/serenatto/browser` |
| `npm test` | Executa os testes unitários |

## Estrutura

```
src/
├── app/
│   ├── core/          # Dados, modelos e serviços (pedido, tema, rolagem)
│   ├── layout/        # Cabeçalho e rodapé
│   ├── sections/      # Uma pasta para cada seção da página
│   └── shared/        # Gavetas, ícones, avisos e animação de entrada
├── index.html
└── styles.scss        # Tokens de design e estilos globais
public/                # Imagens e favicon
docs/                  # Capturas usadas neste README
```

Para mudar produtos e preços, edite `src/app/core/data/catalog.data.ts`. Os textos das demais seções ficam em `site.data.ts`, na mesma pasta.

## Observações

Este é um projeto demonstrativo: produtos, preços, endereço e telefone são fictícios, e o envio do formulário de contato é simulado.

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](./LICENSE).

Desenvolvido por **Daniel Tomazi**.
