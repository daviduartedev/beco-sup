# Beco Suplementos

Requer Node.js 24.11 ou superior e npm.

- `npm ci` instala as dependências.
- `npm run dev` inicia o servidor de desenvolvimento do Next.js.
- `npm run typecheck` gera os tipos de rotas e verifica o TypeScript.
- `npm run build:worker` gera o Worker via OpenNext.
- `npm run preview -- --port 8787` inicia o preview local no runtime do Cloudflare Workers.

Em Windows, consulte as orientações de compatibilidade do [OpenNext](https://opennext.js.org/cloudflare/get-started).

## Conexão de teste com o Supabase

1. No projeto Supabase de teste, aplique a migração SQL em `supabase/migrations` pelo SQL Editor. A função executa uma leitura constante, sem acessar dados do catálogo.
2. Copie `.dev.vars.example` para `.dev.vars` e preencha a URL e a chave publicável do projeto. Para outro ambiente do Worker, configure os mesmos nomes nas variáveis desse ambiente.
3. Rode o build e inicie o preview. Acesse `/api/health/supabase` para verificar a leitura. O resultado esperado é HTTP 200 com `{"status":"ok"}`. O endpoint também informa configuração ausente, configuração inválida ou falha de leitura.
