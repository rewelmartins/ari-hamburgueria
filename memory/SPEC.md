# Ari Hamburgueria Delivery — living spec

## O que o app faz
Réplica funcional e redesign do cardápio público da Ari Hamburgueria Delivery. Exibe os produtos públicos com os nomes, descrições, preços e imagens encontradas no menu de referência, com uma interface mais clara e uma opção de visual clássico.

## Dados
- Categorias: Hambúrgueres, Combos Individuais, Acompanhamentos e Bebidas.
- Carrinho persistido no `localStorage` do navegador.
- Customizações demonstrativas: ponto da carne, adicionais, remoções e observação.
- Taxa demonstrativa: R$ 6,00, grátis a partir de R$ 50,00.
- Cupom demonstrativo: `ARI10` concede 10% de desconto.

## Fluxos principais
1. Usuário busca ou filtra a categoria.
2. Abre um produto, escolhe customizações e adiciona ao carrinho.
3. Ajusta quantidades, aplica cupom e abre o checkout.
4. Preenche os dados em duas etapas e confirma um pedido demonstrativo.
5. O cabeçalho mantém somente o acesso ao carrinho. Não existe botão visível de download no site.

## Integrações e limites
- Não há autenticação, banco de pedidos ou pagamento real.
- O checkout e o envio para WhatsApp são MOCKADOS/DEMONSTRATIVOS: nenhuma cobrança ou mensagem real é enviada.