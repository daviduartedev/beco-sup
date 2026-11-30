# PRD da Beco Suplementos

**Status** · Escopo do MVP aprovado em 10 de novembro de 2026

## Objetivo

Permitir que clientes encontrem os suplementos da Beco, consultem preço e disponibilidade e iniciem uma conversa com a loja pelo WhatsApp. A equipe da Beco mantém o catálogo pelo painel administrativo, com alterações publicadas sem depender de um novo deploy.

O MVP atende dois públicos: visitantes que consultam o catálogo, principalmente pelo celular, e pessoas da loja que cadastram e atualizam os produtos. Carrinho, pedidos, pagamentos, integração de estoque, importação em massa e analytics ficam fora do MVP.

## Catálogo público

| Requisito | Comportamento |
| --- | --- |
| Página inicial | Abrir diretamente no catálogo, com busca e categorias em evidência. Exibir endereço, horário de atendimento e WhatsApp da loja. |
| Busca e filtro | Encontrar produtos publicados por nome ou marca e filtrar por categoria. Exibir uma mensagem que ajude o visitante a ajustar a busca quando não houver resultados. |
| Página de produto | Ter um link próprio, compartilhável e indexável. Mostrar foto de capa, fotos adicionais quando houver, nome, marca, categoria, tamanho e sabor quando aplicáveis, descrição quando preenchida, preço e disponibilidade. |
| Preço | Exibir o valor em reais quando cadastrado e “Consulte o preço” quando ausente. |
| Disponibilidade | Exibir “Disponível” ou “Indisponível” conforme a escolha da equipe. Produtos indisponíveis continuam no catálogo. A quantidade em estoque fica fora da exibição pública. |
| Contato | Abrir uma conversa com o número oficial da Beco e preencher uma mensagem com o nome e a identificação da versão do produto, quando aplicável. Para produtos indisponíveis, exibir “Perguntar sobre reposição” e adaptar a mensagem. O visitante envia a mensagem pelo WhatsApp. |

## Administração do catálogo

- **Acesso.** Contas individuais criadas por convite, com um único nível de permissão. Somente pessoas autorizadas podem gerenciar produtos, categorias e fotos.
- **Produtos.** O painel abre na lista de produtos, com a ação “Cadastrar produto”. Cada combinação de tamanho e sabor é cadastrada como um item próprio, com foto, preço e disponibilidade independentes.
- **Campos.** Nome, marca, categoria, foto de capa e disponibilidade são obrigatórios para publicar. Descrição, preço e fotos adicionais são opcionais. A loja fornece imagens reais do produto, incluindo embalagem e rótulo quando disponíveis.
- **Categorias.** Cada produto pertence a uma categoria. A equipe pode criar e renomear categorias e excluir as que estiverem vazias.
- **Publicação.** Produtos novos começam como rascunho. Publicar exige uma ação explícita e a seleção de “Disponível” ou “Indisponível”, sem preenchimento automático da disponibilidade. Ocultar preserva o cadastro para futura republicação.
- **Visibilidade.** Rascunhos e produtos ocultos ficam fora da listagem, da busca, da indexação e do acesso público por link direto. Um produto publicado e indisponível continua acessível.
- **Atualização.** Mudanças em um produto publicado aparecem na próxima visita ou recarga, sem deploy. Ao ocultar um item, a próxima visita deve removê-lo da listagem e dos resultados de busca e mostrar uma página indisponível no link direto.

## Design system

O catálogo e o painel compartilham o tema Beco e os componentes de **shadcn/ui com a base oficial React Aria**. Os tokens de cor, tipografia, espaçamento e raio formam a referência da interface. O logotipo, os materiais atuais e o manual de marca, quando disponível, orientam a escolha dos valores. Validar o tema em uma tela do catálogo e uma do painel antes de expandi-lo. [Documentação do shadcn/ui](https://ui.shadcn.com/docs/changelog/2026-07-react-aria)

O [logotipo fornecido pela Beco](assets/beco-logo-referencia.png) é a referência visual inicial. A amostra do fundo define o amarelo `#FCCC00` como candidato para ações e destaques, com texto preto. Para a interface, usar como ponto de partida preto `#000000` e branco `#FFFFFF`. O cinza `#545454` e a cápsula fazem parte da arte do logotipo. Os componentes seguem a paleta e os raios da tabela abaixo.

Tipografia definida em 17 de novembro de 2026, por comparação nas telas reais: Poppins 700 em caixa normal para títulos e preços, Archivo para textos e formulários. A fonte condensada usada antes nos títulos foi descartada.

| Regra | Critério de revisão |
| --- | --- |
| Cores | Amarelo e preto como cores principais, com detalhes em branco. Superfícies sólidas, contraste legível e widgets sem tons apagados. Reservar o amarelo para ações, foco e destaques. |
| Bordas | Cards, painéis e fotos com cantos retos. Botões e campos com raio de até 4 px. Tags retangulares, sem formato de cápsula. |
| Hierarquia | Dar prioridade às fotos reais e às informações que ajudam a escolher um suplemento. Cada destaque visual deve ter uma função na tarefa da tela. |
| Composição | Vetar texto em gradiente, vidro fosco, faixas laterais decorativas, badges redundantes e cards aninhados sem função. Usar a skill `impeccable` como referência para identificar esses padrões durante a revisão. |
| Redação | Textos da interface em português, sem travessão. Usar ações específicas e indicar o próximo passo em mensagens de erro ou em telas vazias. |
| Acessibilidade | Conferir contraste, rótulos, foco visível e navegação por teclado. Verificar a leitura dos estados de disponibilidade e dos erros sem depender apenas da cor. |

Toda mudança de interface passa por checagem automatizada de travessões nos textos e raios fora dos tokens. A revisão das telas renderizadas no celular e no desktop verifica composição, cores, contraste e estados. [Skill Impeccable](https://www.skills.sh/pbakaus/impeccable/impeccable)

## Infraestrutura e operação

- **Aplicação.** Next.js no Cloudflare Workers via OpenNext.
- **Dados, acesso e fotos.** Supabase Free para PostgreSQL, autenticação administrativa e armazenamento de imagens.
- **Custo.** Meta de US$ 0 por mês em serviços enquanto o uso couber nas franquias. O domínio é cobrado à parte. O Supabase Free pode pausar o projeto após uma semana de inatividade. O responsável pela operação terá instruções de reativação. [Next.js no Cloudflare](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) · [Preços do Workers](https://developers.cloudflare.com/workers/platform/pricing/) · [Preços do Supabase](https://supabase.com/pricing)
- **Controle.** A Beco controla domínio, hospedagem, banco e número de WhatsApp. A equipe de desenvolvimento recebe acesso técnico. A Beco indica quem aprova o conteúdo inicial, mantém os acessos e solicita a remoção de contas de quem sair.
- **Backup.** Manter uma cópia semanal do catálogo e das imagens separada da produção. Registrar os responsáveis pela cópia e pela recuperação e testar a restauração antes do lançamento.

## Critérios de aceite do lançamento

1. No celular, um visitante encontra um produto real por busca ou categoria, abre seu link e chega ao WhatsApp oficial com a mensagem correta. Validar também o caminho de reposição para um item indisponível.
2. Uma pessoa da Beco aceita o convite, cadastra um produto como rascunho, publica após preencher os campos obrigatórios, altera a disponibilidade e oculta o cadastro. Cada alteração é verificada na próxima visita ou recarga. Após ocultar, o produto some da listagem e da busca e fica inacessível por link direto.
3. A Beco valida o lote inicial de produtos cadastrados pelo painel, incluindo fotos, preços e disponibilidade, e confere endereço, horário e WhatsApp no domínio final.
4. As telas passam pelas checagens do design system e pela revisão renderizada no celular e no desktop.
5. A rotina de backup tem responsáveis definidos, a restauração foi testada e as instruções de reativação estão disponíveis.

## Acompanhamento após o lançamento

A loja avalia a adoção pelo retorno da equipe. Os sinais iniciais são clientes que chegam ao WhatsApp mencionando produtos do catálogo e a capacidade da equipe de manter preço e disponibilidade em dia.

## Insumos para publicação

A Beco já forneceu o logotipo de referência. Os demais insumos são os materiais complementares de marca, se disponíveis, o domínio, o número oficial de WhatsApp, o endereço, o horário de atendimento, os acessos iniciais do painel e o lote de produtos com fotos e dados aprovados.
