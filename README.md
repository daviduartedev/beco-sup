# Beco Suplementos

Next.js no Cloudflare Workers via OpenNext. Banco PostgreSQL, autenticação e fotos no Neon.

Requer Node.js 24.11 ou superior e npm.

## Configuração

O workspace está vinculado ao projeto Neon `withered-rain-41244487`, organização `org-jolly-cell-78469535`, branch `production`. Os serviços estão declarados em `neon.ts`. O bucket `uploads` é privado.

1. Rode `npm ci`.
2. Autentique com `neon login` e execute `neon deploy` para provisionar os serviços e preencher `.env.local`.
3. Configure `NEON_AUTH_COOKIE_SECRET` em `.env.local`, com um valor aleatório de pelo menos 32 caracteres.
4. Execute `npm run db:migrate` para aplicar as migrações em transação. A CLI usa a conexão direta nas migrações. A aplicação usa a conexão pooled.
5. Autorize a origem de desenvolvimento no Neon Auth, por exemplo `neon neon-auth domain add http://localhost:3100`.
6. O bootstrap `npm run db:contas` cria os perfis documentados de teste enquanto o cadastro no Neon Auth estiver habilitado. A senha gerada fica em `.env.local`. Depois do bootstrap, mantenha novos cadastros desligados no Neon Auth. Contas administrativas precisam de um registro em `public.admins`.

`npm run db:seed` é opcional. Cria categorias e três produtos de teste com as fotos locais. Preserva produtos já existentes. Os créditos das fotos estão em `supabase/seed/fotos/CREDITOS.md`.

Marcas, preços e fotos do seed são fictícios e servem apenas para testes. A vitrine deve usar os produtos e as imagens reais aprovados pela Beco.

## Execução e validação

- `npm run dev -- --port 3100` inicia o desenvolvimento.
- `npm run build` gera o build do Next.js.
- `npm run start -- --port 3100` serve esse build localmente.
- `npm run build:worker` empacota a aplicação via OpenNext.
- `npm run preview -- --port 8787` executa o Worker local.
- `npm test` verifica busca, filtros, preços, mensagens do WhatsApp e regressões do carrinho, incluindo sincronização entre abas e armazenamento indisponível.
- `npm run typecheck` verifica o TypeScript.
- `npm run check:ui` verifica textos e raios.
- `/api/health/neon` verifica uma leitura real no banco.

Para o preview do Workers, copie as credenciais Neon e o segredo de sessão para `.dev.vars`. Na publicação no Cloudflare, configure-os como segredos do Worker. `.env.local`, `.dev.vars` e `.neon` ficam fora do Git.

## Publicação na Vercel

Use o projeto `beco-sup` da equipe `duartedavibjj-4486s-projects`, com Node.js 24, instalação por `npm ci` e build por `npm run build`.

Configure `DATABASE_URL`, `NEON_AUTH_BASE_URL` e `NEON_AUTH_COOKIE_SECRET` como variáveis de servidor. Para as fotos, copie as credenciais Neon para `BECO_STORAGE_ACCESS_KEY_ID`, `BECO_STORAGE_SECRET_ACCESS_KEY`, `BECO_STORAGE_ENDPOINT` e `BECO_STORAGE_REGION`. No Cloudflare e no desenvolvimento, os nomes `AWS_*` continuam aceitos.

Autorize o domínio publicado no Neon Auth, usando `neon neon-auth domain add https://seu-dominio --project-id withered-rain-41244487 --branch production`. O painel continua em `/painel`, com os mesmos usuários do Neon.

Na Vercel, o painel aceita até 4 MB por foto e 4 MB por envio, com validação no formulário e no servidor, para respeitar o limite padrão das funções. É possível enviar mais fotos em salvamentos separados. O limite no Cloudflare permanece em 5 MB por foto e 25 MB por envio.

`.vercelignore` impede o envio de credenciais locais, caches e logs na publicação pela CLI.

## Catálogo e painel

A página inicial abre no catálogo, com busca, categorias, ordenação e carrinho. Os filtros ficam na URL. A vitrine e a página do produto consultam os cadastros publicados na próxima visita ou recarga.

O tema usa azul profundo com o amarelo Beco, Manrope nos títulos e Archivo nos textos. O cabeçalho claro reúne busca, atendimento e carrinho, com navegação por categorias em uma faixa própria. O banner amarelo em gradiente integra a foto da Beco e é seguido pelas orientações de compra. O catálogo usa fundo claro e prioriza duas colunas no celular. No painel, as ações de produto ficam à direita no desktop e no rodapé fixo no celular.

O painel em `/painel` permite gerenciar categorias, produtos, capa e fotos adicionais. Cada combinação de tamanho e sabor tem cadastro e link próprios. Publicar exige nome, marca, categoria, capa e disponibilidade. As ações de escrita conferem a sessão e a autorização administrativa no servidor.

O acesso administrativo é feito digitando `/painel` diretamente. A loja pública não exibe links para o painel no cabeçalho ou no rodapé.

O catálogo mostra os filtros aplicados, permite removê-los separadamente e mantém categoria e ordenação no histórico do navegador. A seção Como comprar explica o carrinho, o subtotal estimado e o envio pelo WhatsApp.

O painel mostra os requisitos para publicar, valida fotos antes do envio e protege alterações não salvas. Enter nos campos de texto e Ctrl / ⌘ + S salvam sem publicar rascunhos. Exclusões exigem confirmação; categorias com produtos não podem ser excluídas. O guia em `/painel/ajuda` explica os fluxos. As notificações usam React Toastify.

Dados e referências das fotos são salvos em transação. Edições concorrentes são recusadas para evitar sobrescrever dados. Fotos de rascunhos e ocultos exigem acesso administrativo em `/midia`. O bucket permanece privado.

O carrinho é salvo no navegador. O WhatsApp recebe produto, versão, quantidade e subtotal estimado. `NEXT_PUBLIC_WHATSAPP_NUMBER` pode substituir o número da loja no build. Endereço e horário ainda precisam de confirmação da Beco.

As migrações Supabase anteriores permanecem como histórico em `supabase/migrations`. O backend atual usa as migrações em `database/migrations`.
