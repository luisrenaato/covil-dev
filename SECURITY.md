# Segurança do Covil Dev

O Covil Dev é um app estático (GitHub Pages) com um backend opcional
(`server/server.js`, Node puro) para conta opcional, sincronização e o
agente Caco. Este documento diz, sem promessa mágica, o que já está
protegido e o que falta para publicar com usuários de verdade.

## Conta opcional: como funciona

- **Sem conta, nada muda:** o app funciona 100% local, progresso no
  `localStorage` do navegador, e o servidor não guarda nada seu.
- **Com conta (e-mail + senha):** progresso e perfil (nickname,
  personagem, foto, cor, acessório) sincronizam entre aparelhos.
- **No GitHub Pages login não funciona** — lá só há arquivos estáticos,
  sem servidor. A interface explica isso; a conta exige o backend
  próprio hospedado (`node server/server.js` atrás de HTTPS).

## O que já está implementado

- **Senha com scrypt + salt** aleatório por usuário (N=16384, r=8, p=1,
  64 bytes), comparação em tempo constante. Senha nunca em texto puro,
  nunca no log, nunca na resposta. Mínimo de 10 caracteres.
- **Sessão segura:** token aleatório de 32 bytes em cookie
  `HttpOnly; SameSite=Lax; Path=/` (e `Secure` sob HTTPS ou com
  `COVIL_COOKIE_SECURE=1` atrás do seu proxy). No servidor guardamos só
  o **hash** do token, com expiração de 30 dias; logout apaga a sessão
  no servidor e limpa o cookie.
- **Dados criptografados em repouso:** estado + perfil de cada usuário
  vão para `server/dados-contas.json` cifrados com **AES-256-GCM**
  (IV aleatório por gravação, autenticação da cifra, AAD por usuário).
  A chave de 32 bytes vem **só** da variável de ambiente
  `COVIL_CHAVE_DADOS` (base64 ou hex), nunca do código nem do Git.
  **Sem chave válida, cadastro/login ficam desligados (503)** — a gente
  prefere não ter conta a salvar dado em texto puro.
  Gerar uma chave: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
  Guarde a chave fora do repositório e faça backup dela: **perdeu a
  chave, os dados cifrados não abrem** (nem pra gente).
- **E-mail fora do texto puro:** a busca da conta é por HMAC do e-mail
  normalizado; o e-mail em si fica dentro do bloco criptografado.
- **Anti-enumeração:** cadastro responde a mesma mensagem genérica
  exista ou não a conta (com o mesmo custo de scrypt), e login errado
  responde igual para e-mail inexistente e senha errada.
- **Rate limit** por IP e rota: login/cadastro 10/min, `/api/caco`
  20/min, `/api/estado` 120/min, com `Retry-After`.
- **Anti-CSRF:** além do `SameSite=Lax`, toda mutação de conta/estado
  exige o header próprio `X-Covil-Conta: 1` e, se vier `Origin`, ele
  precisa ser do mesmo host.
- **Estado só com sessão:** `GET/PUT /api/estado` sem login responde
  401; cada usuário só lê e grava o próprio estado cifrado.
- **Chave de IA nunca no cliente nem no GitHub.** `COVIL_IA_CHAVE` só
  existe como variável de ambiente no servidor.
- **Headers de segurança no backend:** CSP restritiva, `nosniff`,
  `Referrer-Policy: no-referrer`, anti-clickjacking
  (`frame-ancestors 'none'` + `X-Frame-Options: DENY`),
  `Permissions-Policy` e `Cross-Origin-Opener-Policy`.
- **Anti-XSS:** todo texto do usuário (chat, notas, nickname, respostas,
  cards) é escapado antes de entrar no HTML; links de recurso só
  `https://`; foto de perfil só `data:image/png|jpeg|webp` pequena e
  validada no servidor.
- **Limites e validação:** corpo até 2 MB, estado até ~1,5 MB só com
  seções conhecidas e tipos conferidos, nickname até 30 caracteres,
  foto até ~400 KB em base64, `Content-Type: application/json`
  obrigatório em POST/PUT.
- **Arquivos protegidos:** sem path traversal; pasta `server/` (contas
  cifradas incluídas) e arquivos ocultos nunca são servidos.
  `dados-contas.json` é gravado com permissão `0600`, escrita atômica
  e está no `.gitignore`, junto de `.env*` e chaves.

## Cookies: essencial x opcional (avaliação)

- **Essencial (único cookie):** `covil_sessao`, só existe depois do
  login e serve apenas para manter você logado. Sem ele, conta e
  sincronização não funcionam. Cookie estritamente necessário não
  exigiria banner pela LGPD/GDPR, mas o Covil pede consentimento claro
  mesmo assim: **recusar = uso local sem login, nada quebra**, e dá pra
  rever a escolha no rodapé ("Cookies e privacidade"). Recusar estando
  logado encerra a sessão.
- **Opcionais: nenhum.** Sem rastreamento, sem analytics, sem anúncio,
  sem cookie de terceiro nosso. (Os provedores gratuitos de IA são serviços externos com
  políticas próprias; o app manda sua pergunta e um resumo de estatísticas
  de progresso pra eles responderem no contexto — nunca o banco inteiro,
  notas, foto ou senha.)
- A escolha de consentimento fica no `localStorage` do aparelho
  (`covil-dev-cookies-v1`), não é enviada ao servidor.

## O que falta para produção (honesto)

- **HTTPS obrigatório** para publicar o backend (proxy reverso com TLS,
  ex.: Caddy/Nginx + Let's Encrypt, `COVIL_COOKIE_SECURE=1` e HSTS).
  Sem HTTPS, senha e cookie de sessão viajam expostos na rede.
- **Recuperação de senha por e-mail:** ainda não existe (exige serviço
  de envio e tokens de reset com expiração). Hoje, esqueceu a senha,
  perdeu o acesso à conta — o progresso local do aparelho continua.
- **Confirmação de e-mail e exclusão de conta/dados (LGPD):** faltam
  para abrir ao público; hoje qualquer e-mail sintaticamente válido
  cadastra, e apagar conta é manual no servidor.
- **Backup:** backup do `dados-contas.json` **e** da `COVIL_CHAVE_DADOS`
  (separados), com teste de restauração. Sem a chave, o backup cifrado
  é inútil; sem backup, perdeu o disco, perdeu as contas.
- **Banco de dados:** o arquivo JSON serve para uso pessoal/pequeno;
  escala pede banco de verdade, com criptografia em repouso do provedor
  além da nossa camada AES-GCM.
- **Limites do modelo:** quem controla o servidor e tem a chave consegue
  decifrar os dados (criptografia em repouso protege contra vazamento
  do arquivo/disco, não contra o dono do servidor). Não existe
  "criptografia mágica no cliente" que mude isso sem tirar a
  sincronização do servidor — quem promete, está vendendo fumaça.
- **Dependências:** runtime sem dependências; se ganhar alguma, audite
  com `npm audit` e fixe versões.

## Achou um problema?

Não abra issue pública com detalhe explorável nem com chave/dado
pessoal. Avise o mantenedor em privado e, se vazou uma chave sua,
revogue-a no provedor na hora e gere outra.
