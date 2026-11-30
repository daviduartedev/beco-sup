# Roadmap em lotes · Beco Suplementos

O [PRD](PRD.md) reúne as decisões aprovadas do Grill. Este roadmap divide o MVP em entregas com escopo, dependências e aceite próprios. As referências Q1 a Q24 preservam a numeração do Grill para a etapa de especificação. A divisão dos lotes e as fronteiras técnicas são propostas de execução.

| Lote | Entrega | Depende de |
| --- | --- | --- |
| L01 | Fundação e design system | Nenhum |
| L02 | Acesso administrativo por convite | L01 |
| L03 | Categorias, rascunhos e fotos | L02 |
| L04 | Publicação e visibilidade | L03 |
| L05 | Catálogo público e WhatsApp | L04 |
| L06 | Recuperação e preparação operacional | L05 |
| L07 | Conteúdo real e lançamento | L06 |

## Como iniciar cada lote

Abra uma conversa para o lote e forneça este roadmap, o PRD e os artefatos relevantes dos lotes anteriores. Leve as decisões aprovadas com seus números originais e explicite as pendências de execução e a proposta provisória de cada uma. Antes de invocar a skill, confirme a branch base e a branch de trabalho, o destino das issues e a disponibilidade das skills de estágio no ambiente. [grill-to-ship no GitHub](https://github.com/daviduartedev/skills/blob/main/skills/grill-to-ship/SKILL.md)

1. Prepare a branch e revise o registro de decisões e pendências do lote.
2. Com `to-spec`, converta cada decisão em uma história enxuta, publique a spec e confirme os pontos de verificação.
3. Com `to-tickets`, divida o trabalho em comportamentos observáveis, explicite os bloqueios e marque como **UI** os tickets que alteram telas. Aprove a divisão antes de publicar os tickets.
4. Trabalhe primeiro nos tickets desbloqueados. Para cada ticket **UI**, aprove uma variante de `prototype` antes de implementar. Use `implement`, valide testes e tipos e registre um commit por ticket.
5. Rode `dvd-tests` ao final do lote, registre o resultado de E2E e entregue a checklist manual. Push e PR dependem de solicitação explícita.

As aprovações de cada etapa são dadas na conversa do lote. Os itens de escopo abaixo alimentam a spec e a divisão em tickets.

## L01 · Fundação e design system

**Decisões do Grill** · Q6, Q14 a Q18.

**Escopo**

- Iniciar Next.js e validar o build e a execução de preview com Cloudflare Workers via OpenNext. Preparar a configuração por ambiente e a conexão de teste com o Supabase, com segredos fora do código.
- Configurar shadcn/ui com base React Aria e tokens compartilhados. Partir do [logotipo](assets/beco-logo-referencia.png) e da paleta do PRD, com amarelo `#FCCC00`, preto e branco. Validar a tipografia nas amostras de título, preço e formulário.
- Definir os componentes que as telas de referência usam, incluindo ações, campos e mensagens. Incorporar checagens de travessão e raio e revisar contraste, foco e navegação por teclado. Aplicar os vetos visuais do PRD com apoio da skill `impeccable`.

**Aceite** · O preview abre no runtime de destino. Uma amostra de catálogo e outra de painel, com dados de teste, validam o tema em celular e desktop. As checagens sinalizam travessão em texto de interface e raio fora dos tokens. As amostras servem para validar a linguagem visual.

## L02 · Acesso administrativo por convite

**Decisões do Grill** · Q5 e a remoção de acessos de Q21.

**Escopo**

- Configurar Supabase Auth para contas individuais por convite e um único nível de permissão. Definir como o responsável autorizado emite convites e revoga acessos.
- Implementar aceite de convite, entrada, saída e proteção do painel. Estabelecer a verificação de autorização reutilizada pelas operações administrativas dos lotes seguintes.

**Aceite** · Uma pessoa convidada acessa o painel. Uma pessoa sem acesso, inclusive com acesso revogado, não consegue abrir o painel nem executar operações administrativas protegidas. A verificação cobre chamadas diretas ao servidor.

## L03 · Categorias, rascunhos e fotos

**Decisões do Grill** · Q7 a Q9, Q11 e Q16.

**Escopo**

- Criar o modelo de categorias e produtos no PostgreSQL. Cada combinação de tamanho e sabor é um item com dados próprios. A lista administrativa tem a ação “Cadastrar produto”.
- Permitir criar e renomear categorias e excluir apenas categorias vazias. Cadastrar e editar rascunhos com nome, marca, categoria, tamanho e sabor quando aplicáveis, descrição e preço opcionais.
- Permitir escolher foto de capa e gerenciar fotos adicionais no Supabase Storage. Definir permissões e como preservar o acesso restrito às fotos dos rascunhos.

**Aceite** · Uma pessoa autorizada cria uma categoria e dois rascunhos com versões e fotos distintas, recarrega o painel e encontra os dados preservados. A exclusão da categoria em uso é recusada. Usuários sem acesso não conseguem editar os dados nem obter mídia privada.

## L04 · Publicação e visibilidade

**Decisões do Grill** · Q2, Q3, Q7, Q9, Q19 e Q20.

**Escopo**

- Implementar publicação explícita, edição de produto publicado, ocultação e republicação. Exigir nome, marca, categoria, foto de capa e escolha de disponibilidade no servidor. Manter preço opcional e disponibilidade separada do estado de publicação.
- Preparar a leitura pública para devolver somente produtos publicados e a mídia que pode ser exibida. Definir a atualização das leituras e do cache após editar, publicar ou ocultar.

**Aceite** · A publicação incompleta é recusada. A leitura pública inclui produtos publicados disponíveis e indisponíveis e exclui rascunhos e ocultos. Após uma edição ou ocultação, a próxima leitura pública reflete o estado salvo sem deploy. O L05 verifica a mesma regra pelas telas e URLs públicas.

## L05 · Catálogo público e WhatsApp

**Decisões do Grill** · Q1 a Q4, Q10, Q12, Q16 e Q20.

**Escopo**

- Abrir o site direto no catálogo, com busca por nome ou marca, filtro por categoria, mensagem sem resultados e dados de contato da loja. Priorizar o uso pelo celular.
- Entregar página compartilhável e indexável para cada produto publicado, com fotos, detalhes, preço em reais ou “Consulte o preço” e status de disponibilidade. Excluir rascunhos e ocultos da descoberta e devolver uma página indisponível por link direto.
- Configurar o WhatsApp da loja e a mensagem com o nome e a versão do produto quando aplicável. Para itens indisponíveis, mostrar “Perguntar sobre reposição” e adaptar a mensagem.

**Aceite** · Em celular, encontrar um item por busca e por categoria, abrir a página e chegar ao WhatsApp com a mensagem correta. Conferir o caso de reposição. Alterar preço, foto e disponibilidade no painel e conferir a próxima visita. Ocultar o produto e verificar listagem, busca, URL direta e superfícies de indexação controladas pelo site.

## L06 · Recuperação e preparação operacional

**Decisões do Grill** · Q6, Q21 e Q22.

**Escopo**

- Confirmar o controle da Beco sobre domínio, hospedagem, Supabase e número de WhatsApp. Identificar responsáveis pelo conteúdo e pelos acessos e registrar a delegação técnica. Conferir franquias e instruções para reativar o Supabase em caso de pausa.
- Definir e preparar a rotina semanal de backup do catálogo e das imagens em armazenamento separado da produção. Testar a restauração em ambiente isolado e registrar os responsáveis pela cópia e recuperação.

**Aceite** · A Beco consegue identificar quem opera cada conta, quem revoga acessos e quem restaura os dados. A restauração recupera um conjunto de categorias, produtos e imagens utilizáveis, com evidência registrada. O procedimento de reativação está acessível.

## L07 · Conteúdo real e lançamento

**Decisões do Grill** · Q12, Q13, Q18 e Q20 a Q24.

**Escopo**

- Cadastrar pelo painel o lote inicial de produtos reais. A Beco aprova fotos, preços e disponibilidade e confirma endereço, horário, domínio e WhatsApp oficial.
- Repetir a revisão visual e os fluxos públicos e administrativos com o conteúdo real. Publicar no domínio final após o aceite da Beco e conferir o funcionamento no domínio.
- Combinar quem acompanha o retorno da equipe sobre contatos que mencionam produtos do catálogo e sobre a manutenção de preço e disponibilidade. O acompanhamento inicial é manual.

**Aceite** · A Beco valida o catálogo no domínio final, executa a jornada de consulta e contato no celular e confirma o ciclo convite, rascunho, publicação, edição e ocultação no painel. Registrar a aprovação do conteúdo inicial e a evidência da recuperação testada no L06.
