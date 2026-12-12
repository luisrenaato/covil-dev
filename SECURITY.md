# Segurança do Covil Dev

O Covil Dev é um app estático (GitHub Pages) com um backend opcional
(`server/server.js`, Node puro) para sincronizar progresso e conversar
com o Caco. Este documento diz, sem promessa mágica, o que já está
protegido e o que falta para publicar com usuários de verdade.

## O que já está implementado

- **Chave de IA nunca no cliente nem no GitHub.** A chave própria
  (`COVIL_IA_CHAVE`) só existe como variável de ambiente no servidor,
  nunca aparece no código, nas respostas ou nos logs. O modo gratuito
  sem chave não usa segredo nenhum.
- **Headers de segurança no backend:** CSP restritiva (scripts só do
  próprio site, Google Fonts e CDN do Pyodide), `X-Content-Type-Options:
  nosniff`, `Referrer-Policy: no-referrer`, `frame-ancestors 'none'` +
  `X-Frame-Options: DENY` (anti-clickjacking), `Permissions-Policy` e
  `Cross-Origin-Opener-Policy`.
- **Anti-XSS:** todo texto do usuário (chat, notas, respostas de
  atividade, cards) é escapado antes de entrar no HTML, e links de
  recurso só são aceitos se forem `https://` (nada de `javascript:`).
- **Limites e validação nas APIs:** corpo máximo de 2 MB, mensagem do
  Caco até 4.000 caracteres, contexto até 8.000, estado só com seções
  conhecidas e tipos conferidos, `Content-Type: application/json`
  obrigatório em POST/PUT.
- **Rate limit simples** por IP e rota (`/api/caco` 20/min,
  `/api/estado` 120/min), com `Retry-After`. É freio contra abuso e
  gasto de cota, não defesa contra ataque distribuído.
- **Arquivos estáticos protegidos:** sem path traversal, pasta `server/`
  e arquivos ocultos (`.git`, `.env`) nunca são servidos.
- **`.gitignore` de segredos:** `.env*`, chaves `.pem`/`.key`,
  credenciais e o `server/estado.json` (dado pessoal) fora do Git.
- **Cookies:** o app não usa cookies hoje. Se um dia houver sessão, o
  cookie deve ser `HttpOnly; SameSite=Lax; Secure; Path=/` (Secure só
  funciona sob HTTPS) e nunca guardar dado sensível no cliente.

## O que falta para produção (honesto)

- **Autenticação:** hoje o backend não tem login. Quem alcança a porta
  lê e sobrescreve o estado e gasta a cota da IA. Rode só na sua
  máquina/rede de confiança. Publicar exige contas, sessão segura e
  estado separado por usuário.
- **HTTPS:** obrigatório para qualquer publicação (o GitHub Pages já
  serve HTTPS; o backend próprio precisa de proxy reverso com TLS,
  ex.: Caddy/Nginx + Let's Encrypt, e aí sim HSTS).
- **Criptografia em repouso no servidor:** o `estado.json` é texto
  puro no disco. Em produção, use disco/volume criptografado do
  provedor ou banco com criptografia em repouso. Não existe
  "criptografia mágica no cliente" que proteja dado de quem controla
  o servidor ou o navegador — quem promete isso está vendendo fumaça.
- **Backups e logs:** backup do estado, log de acesso sem dado pessoal
  e alerta de erro antes de abrir para outras pessoas.
- **Dependências:** o projeto não tem dependências de runtime; se
  ganhar alguma, audite com `npm audit` e fixe versões.

## Achou um problema?

Não abra issue pública com detalhe explorável nem com chave/dado
pessoal. Avise o mantenedor em privado e, se vazou uma chave sua,
revogue-a no provedor na hora e gere outra.
