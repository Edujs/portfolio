# Portfólio · sites, micro SaaS, páginas de vendas, lojas e cardápios

32 projetos de demonstração para pequenos negócios, todos funcionando direto no navegador. Cada um tem marca, paleta, tipografia e tom de voz próprios.

**Ver ao vivo:** https://edujs.github.io/portfolio/

## Projetos

### Sites institucionais

| Projeto | Segmento | O que dá para testar |
|---|---|---|
| [Sorriso Lume](sites/clinica/) | Clínica odontológica | Formulário de agendamento com escolha de horário, tratamentos com preço, perguntas frequentes |
| [Casa Prumo](sites/imobiliaria/) | Imobiliária | Busca de imóveis com filtros, favoritos, agendamento de visita, simulador de financiamento |
| [Brasa & Sal](sites/restaurante/) | Restaurante | Cardápio em abas (com teclado), horário do dia em destaque, reserva de mesa |
| [Brisa E1](sites/produto/) | Produto · bicicleta elétrica | Efeito parallax em camadas, bicicleta que destaca cada peça ao rolar, seletor de cor, reserva |
| [Fôlego Studio](sites/academia/) | Academia e studio | Grade de aulas por dia e modalidade com reserva, planos com desconto, aula experimental |
| [Patas & Cia](sites/petshop/) | Pet shop | Calculadora de banho e tosa por porte e pelagem, extras, agendamento |
| [Ponte Idiomas](sites/idiomas/) | Escola de idiomas | Teste de nível, turmas filtradas pelo nível, pré-matrícula |
| [Maré Mansa](sites/pousada/) | Pousada | Calendário com datas ocupadas, preço por noite e hóspede, pedido de reserva |

### Micro SaaS

| Projeto | Segmento | O que dá para testar |
|---|---|---|
| [Agendaí](saas/agendamento/) | Salões e barbearias | Agenda semanal, criar, editar e excluir horários, aviso de conflito, faturamento previsto |
| [Caixa Leve](saas/financas/) | Finanças para MEI | Entradas e saídas por mês, meta de saldo, gastos por categoria, lembrete do DAS, exportação CSV |
| [Funil](saas/crm/) | CRM de vendas | Kanban com arrastar e soltar (ou setas), valor por etapa, conversão, filtro por vendedor |
| [Pede Já](saas/delivery/) | Delivery | Cardápio digital, sacola, taxa por bairro, pedido mínimo, pedido formatado para WhatsApp |
| [Trilha](saas/educacao/) | Educação | Área de membros com progresso salvo, anotações por aula, exercícios e certificado |
| [Prateleira](saas/estoque/) | Controle de estoque | Entradas e saídas, alerta de estoque baixo, histórico, lista de compras |
| [Conserta OS](saas/assistencia/) | Assistência técnica | Ordens de serviço por etapa, orçamento com peças, atrasos, mensagem para o cliente |
| [Orça Já](saas/orcamentos/) | Orçamentos | Itens, desconto, validade, documento ao vivo para imprimir, controle dos enviados |
| [Turno Certo](saas/escala/) | Escala de equipe | Turnos por clique, horas por pessoa, cobertura mínima, alertas de folga |

Os micro SaaS guardam os dados no `localStorage` do navegador, então dá para usar, recarregar a página e continuar de onde parou. Para zerar, limpe os dados do site no navegador.

### Páginas de vendas

| Projeto | Tipo | Destaques |
|---|---|---|
| [Prompt Certo](vendas/ebook/) | E-book | Dor, conteúdo, bônus, para quem é e não é, prova social, oferta com prazo real, garantia, barra fixa de compra |
| [Método Vitrine](vendas/curso/) | Curso online | Vídeo de vendas, resultados, módulos em acordeão, dois planos de preço |
| [Grão Raro](vendas/assinatura/) | Clube de assinatura | Montador de plano com preço e desconto calculados na hora |
| [Imersão Loja Cheia](vendas/evento/) | Evento online | Contagem regressiva, agenda em abas, ingresso gratuito ou VIP, barra fixa no celular |
| [Ponto Leve](vendas/software/) | Preços de software | Mensal ou anual, simulador por funcionários, plano recomendado, comparação |
| [Raiz](vendas/cosmeticos/) | Produto físico | Kits com desconto, frete por CEP, antes e depois para arrastar, avaliações filtradas |
| [Rota 90](vendas/mentoria/) | Mentoria em grupo | Cronograma, vagas limitadas, aplicação em 3 etapas com validação |

### Lojas virtuais

Todas usam o mesmo motor (`lojas/shop.js` e `lojas/shop.css`): vitrine com filtros e busca, sacola salva no navegador, cupom, frete por CEP com frete grátis acima de um valor, retirada na loja e checkout em 4 etapas. O pagamento é simulado e nada é cobrado.

| Projeto | Segmento | Destaques |
|---|---|---|
| [Linho & Lua](lojas/moda/) | Moda | Tamanhos com esgotados, guia de medidas, cupom BEMVINDA |
| [Papel Pardo](lojas/papelaria/) | Papelaria e presentes | Faixa de preço, cores, embrulho com mensagem, cupom PRESENTE |
| [Empório Serra](lojas/emporio/) | Queijos e quitutes | Venda por peso, filtros de premiados e sem lactose, caixa térmica, cupom CANASTRA |
| [Folha Viva](lojas/plantas/) | Plantas | Teste da luz do ambiente que filtra a vitrine, seguras para pets, tamanhos de vaso, cupom FOLHA10 |

### Cardápios digitais com QR code

Motor comum em `cardapio/menu.js`, com gerador de QR code próprio em `cardapio/qr.js` (sem bibliotecas externas). Abra com `?mesa=12` no endereço para simular a leitura do QR da mesa 12.

| Projeto | Segmento | Destaques |
|---|---|---|
| [Smash da Vila](cardapio/hamburgueria/) | Hamburgueria | Ponto da carne, até 3 adicionais, pedido para a cozinha com acompanhamento |
| [Tigela Tropical](cardapio/acai/) | Açaíteria | Monte a tigela com tamanho, creme e complementos |
| [Boteco Quintal](cardapio/bar/) | Bar | Porção meia ou inteira, chope por copo, conta dividida por pessoa |
| [Forno Leonor](cardapio/pizzaria/) | Pizzaria | Meio a meio, borda recheada, mensagem pronta para WhatsApp, QR code para imprimir |

## Como foi feito

- HTML, CSS e JavaScript puros, sem etapa de build. Cada projeto é uma pasta com um `index.html`.
- Layout responsivo, pensado primeiro para celular.
- Navegação por teclado, foco visível, textos alternativos e respeito à preferência de menos animação.
- Fontes do Google Fonts. Nenhuma imagem externa: as ilustrações são feitas em CSS.

## Rodar no seu computador

Abra o `index.html` no navegador, ou sirva a pasta para as miniaturas carregarem certinho:

```bash
npx serve .
```

## Publicar no GitHub Pages

1. No repositório, abra **Settings > Pages**.
2. Em **Source**, escolha **Deploy from a branch**, branch `main` e pasta `/ (root)`.
3. Salve. Em um ou dois minutos o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

No plano gratuito do GitHub, o Pages só funciona com o repositório **público**. Para mudar, vá em **Settings > General > Danger Zone > Change visibility**.

## Personalizar

- **Lista de projetos da página inicial:** `assets/projects.js`. Para incluir um novo, crie a pasta e acrescente um item.
- **Visual da página inicial:** `assets/style.css`.
- **Contato:** no fim do `index.html`, troque o botão do GitHub pelo seu WhatsApp ou e-mail.

---

Todas as marcas, pessoas, preços e depoimentos são fictícios e servem só para demonstração.
