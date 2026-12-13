# E-commerce (frontend)

Loja virtual em Vue 3: vitrine com categorias, busca, lista de desejos, carrinho com frete e cupom, checkout com Pix e um painel administrativo para gerenciar a loja.

![Vue 3](https://img.shields.io/badge/Vue-3.4-42b883?logo=vuedotjs&logoColor=white)
![Vite 5](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-2-ffd859)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)](LICENSE)

[Ver outros projetos no hub](https://skti-dev.github.io/portfolio-vue-3/)

## Sobre

Frontend do [ecommerce-backend](https://github.com/skti-dev/ecommerce-backend), que precisa estar rodando (com MongoDB) para a loja mostrar produtos. Projeto incompleto: o fluxo de compra existe de ponta a ponta, mas há telas e ajustes pendentes.

| Facilidade de uso | Status |
|---|---|
| Código pra estudo | Incompleto |

## Funcionalidades

- Vitrine com banners em carrossel, seções por categoria, novidades e página de produto com avaliações.
- Busca de produtos, ordenação e paginação.
- Lista de desejos e carrinho, com o último carrinho guardado no navegador.
- Cálculo de frete pelo CEP e cupom de desconto.
- Checkout em etapas com pagamento via Pix (QR code e "copia e cola"), página de sucesso e avaliação do pedido.
- Tema claro e escuro.
- **Painel admin** (`/admin`): produtos, categorias, cupons, banners, novidades, imagens, pedidos e configurações da marca, do site e da entrega.

## Como usar

### Rodar localmente

Requisitos: [Node.js](https://nodejs.org/) 18+, npm e o [backend](https://github.com/skti-dev/ecommerce-backend) rodando em `http://localhost:8005`.

```bash
git clone https://github.com/skti-dev/ecommerce-frontend.git
cd ecommerce-frontend
npm install
cp .env.example .env
npm run dev
```

Abra http://localhost:5173. A loja chama a API definida em `VITE_API_URL`; sem ela, usa `http://localhost:8005/api` em desenvolvimento e `/api` (mesmo domínio) em produção.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (Vite) |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm run format` | Formata o código com Prettier |

## Configuração

```bash
cp .env.example .env
```

| Variável | Obrigatória | Para que serve |
|---|---|---|
| `VITE_API_URL` | Em produção | Endereço da API (ecommerce-backend) |
| `VITE_MAPS_API_KEY` | Não | Google Maps (geocodificação do CEP e mapa no rodapé) |
| `VITE_CRYPT_KEY` | Sim | Chave para cifrar dados guardados no navegador |
| `VITE_GALLERY_ENDPOINT` | Para imagens | Serviço de upload de imagens do painel admin |

Variáveis `VITE_*` vão para o bundle e ficam visíveis no navegador: não coloque segredos de verdade nelas.

## Stack

- [Vue](https://vuejs.org/) 3 (Composition API), Vue Router e Pinia
- Vite 5
- Naive UI, vue3-carousel, vue3-form-wizard, vue-tippy, vue3-toastify
- crypto-js e lodash
- Prettier

## Estrutura

```
src/
├── pages/        # loja (Home, produto, categoria, checkout...) e páginas Admin*
├── components/   # General* (loja) e Admin* (tabelas do painel)
├── stores/       # estado com Pinia
├── services/     # chamadas à API e criptografia
├── composables/  # upload de arquivos e utilidades
├── constants/    # URL da API, status, tabelas fiscais (NCM, CST)
└── router.js
```

## Créditos e avisos

- Frete pela API do [Melhor Envio](https://melhorenvio.com.br/) (via backend) e geocodificação pelo Google Maps.

## Licença

Código sob a licença MIT. Veja [`LICENSE`](LICENSE).

---

Feito por [Augusto Seabra](https://github.com/skti-dev) · parte do [hub de projetos](https://skti-dev.github.io/portfolio-vue-3/)
