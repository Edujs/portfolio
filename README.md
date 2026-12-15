# Portfólio · sites, micro SaaS e páginas de vendas

Onze projetos de demonstração para pequenos negócios, todos funcionando direto no navegador. Cada um tem marca, paleta, tipografia e tom de voz próprios.

**Ver ao vivo:** `https://edujs.github.io/portfolio/` (depois de ativar o GitHub Pages, veja abaixo)

## Projetos

### Sites institucionais

| Projeto | Segmento | O que dá para testar |
|---|---|---|
| [Sorriso Lume](sites/clinica/) | Clínica odontológica | Formulário de agendamento com escolha de horário, tratamentos com preço, perguntas frequentes |
| [Casa Prumo](sites/imobiliaria/) | Imobiliária | Busca de imóveis com filtros, favoritos, agendamento de visita, simulador de financiamento |
| [Brasa & Sal](sites/restaurante/) | Restaurante | Cardápio em abas (com teclado), horário do dia em destaque, reserva de mesa |
| [Brisa E1](sites/produto/) | Produto · bicicleta elétrica | Efeito parallax em camadas, bicicleta que destaca cada peça ao rolar, seletor de cor, reserva |

### Micro SaaS

| Projeto | Segmento | O que dá para testar |
|---|---|---|
| [Agendaí](saas/agendamento/) | Salões e barbearias | Agenda semanal, criar, editar e excluir horários, aviso de conflito, faturamento previsto |
| [Caixa Leve](saas/financas/) | Finanças para MEI | Entradas e saídas por mês, meta de saldo, gastos por categoria, lembrete do DAS, exportação CSV |
| [Funil](saas/crm/) | CRM de vendas | Kanban com arrastar e soltar (ou setas), valor por etapa, conversão, filtro por vendedor |
| [Pede Já](saas/delivery/) | Delivery | Cardápio digital, sacola, taxa por bairro, pedido mínimo, pedido formatado para WhatsApp |
| [Trilha](saas/educacao/) | Educação | Área de membros com progresso salvo, anotações por aula, exercícios e certificado |

Os micro SaaS guardam os dados no `localStorage` do navegador, então dá para usar, recarregar a página e continuar de onde parou. Para zerar, limpe os dados do site no navegador.

### Páginas de vendas

| Projeto | Tipo | Destaques |
|---|---|---|
| [Prompt Certo](vendas/ebook/) | E-book | Dor, conteúdo, bônus, para quem é e não é, prova social, oferta com prazo real, garantia, barra fixa de compra |
| [Método Vitrine](vendas/curso/) | Curso online | Vídeo de vendas, resultados, módulos em acordeão, dois planos de preço |
| [Grão Raro](vendas/assinatura/) | Clube de assinatura | Montador de plano com preço e desconto calculados na hora |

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
