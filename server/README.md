# Backend opcional: conta, sincronização e Caco

Servidor em Node puro, **zero dependências**: serve o app (arquivos estáticos
da raiz do repositório), oferece **conta opcional por e-mail + senha** para
sincronizar progresso e personagem entre aparelhos (dados criptografados em
repouso) e liga a IA do agente Caco (com chave própria, ou gratuita sem
chave). Sem ele — ou sem conta — o app funciona igual: o progresso fica só
no `localStorage` do navegador e o Caco responde com as respostas locais.
No GitHub Pages não há backend, então login não funciona lá.

## Como rodar

Requer apenas Node.js instalado (versão recente, com `fetch` global — 18+):

```sh
node server/server.js            # http://localhost:8000 (conta desligada sem a chave)
PORT=3000 node server/server.js  # outra porta, se quiser

# com conta ativa: chave de 32 bytes (base64 ou hex), gerada uma vez
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
COVIL_CHAVE_DADOS=sua-chave-base64 node server/server.js
```

A chave nunca vai para o código nem para o Git. Guarde-a fora do
repositório, com backup: sem ela os dados cifrados não abrem.

Abra o endereço no navegador e use o app normalmente. Para parar, `Ctrl+C`.

## Conta e sincronização de estado

Conta é **opcional**. No Perfil do app, a pessoa aceita o cookie essencial
de sessão (banner de consentimento; recusar = uso local sem login) e cria
conta com e-mail e senha (mínimo 10 caracteres). Logada, o app busca o
estado da conta e envia as mudanças automaticamente (veja `js/estado.js`
e `js/conta.js`); deslogada, nada sai do aparelho.

Por dentro: senha com **scrypt + salt**, sessão com token aleatório em
cookie `HttpOnly; SameSite=Lax` (servidor guarda só o hash, expira em 30
dias), e estado + perfil de cada usuário cifrados com **AES-256-GCM** em
`server/dados-contas.json` (escrita atômica, permissão `0600`, fora do
git). E-mail não fica em texto puro (busca por HMAC). Cadastro e login
respondem mensagens genéricas anti-enumeração e têm rate limit de
10/min por IP. Sem `COVIL_CHAVE_DADOS` válida, cadastro/login respondem
503 e nada é salvo em texto puro.

Ainda **não** há recuperação de senha por e-mail nem confirmação de
e-mail — veja o que falta para produção em [../SECURITY.md](../SECURITY.md).

## Caco com IA: três modos

`POST /api/caco` recebe `{ "mensagem": "...", "contexto": "..." }`, onde
`contexto` é um resumo textual das suas estatísticas de estudo, e responde
`{ "resposta": "...", "modo": "..." }`. O Caco usa essas estatísticas para
recomendar o próximo passo e tirar dúvidas da trilha (base, faculdade,
concurso), em português direto, um passo de cada vez. Ele tenta, nesta
ordem:

1. **Chave própria** (`modo: "chave"`) — o caminho confiável. Se
   `COVIL_IA_CHAVE` estiver definida, conversa com uma API de chat
   compatível com a da OpenAI. A opção gratuita recomendada é a chave do
   Gemini (Google AI Studio, sem cartão):
   `COVIL_IA_URL=https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`
   e `COVIL_IA_MODELO=gemini-2.5-flash`.
2. **Gratuito sem chave** (`modo: "gratis"`) — sem cadastro nem token: o
   servidor chama uma cadeia de provedores gratuitos (Pollinations em
   modelos diferentes e LLM7), trocando automaticamente quando um cai
   ou limita. Aviso honesto: esse modo é
   **instável e limitado** — pode cair, demorar ou limitar o uso a qualquer
   hora, e a qualidade varia. Serve para usar sem criar nada; para depender
   dele no dia a dia, a chave do Gemini é o caminho confiável. Desliga com
   `COVIL_IA_GRATIS=0`; `COVIL_IA_GRATIS_URL`/`COVIL_IA_GRATIS_MODELO`
   trocam o provedor/modelo.
3. **Respostas locais** — se os dois falharem (ou sem backend), o frontend
   cai nas respostas locais do Caco a partir dos seus dados: plano do dia,
   onde está travado, desempenho, teste com exercício. Nada quebra.

Configuração só por variáveis de ambiente — nenhum segredo no código:

| Variável               | Obrigatória | Padrão                                              |
| ---------------------- | ----------- | --------------------------------------------------- |
| `COVIL_CHAVE_DADOS`    | p/ conta    | — (sem ela, conta desligada; uso local normal)      |
| `COVIL_COOKIE_SECURE`  | não         | — (`1` força cookie `Secure` atrás do seu proxy HTTPS) |
| `COVIL_IA_CHAVE`       | não         | — (sem ela, vai direto pro gratuito sem chave)      |
| `COVIL_IA_URL`         | não         | `https://api.openai.com/v1/chat/completions`        |
| `COVIL_IA_MODELO`      | não         | `gpt-4o-mini`                                       |
| `COVIL_IA_GRATIS`      | não         | ligado (`0` desliga o gratuito sem chave)           |
| `COVIL_IA_GRATIS_URL`  | não         | `https://text.pollinations.ai/openai`               |
| `COVIL_IA_GRATIS_MODELO` | não       | `openai-fast`                                       |

`COVIL_IA_URL` é a URL **completa** do endpoint de chat completions do
provedor (serve para qualquer API compatível com OpenAI, não só a dela).
Exemplos:

```sh
# sem chave nenhuma: Caco no modo gratuito (instável)
node server/server.js

# chave própria do Gemini (grátis, confiável):
COVIL_IA_CHAVE=sua-chave-aqui \
COVIL_IA_URL=https://generativelanguage.googleapis.com/v1beta/openai/chat/completions \
COVIL_IA_MODELO=gemini-2.5-flash \
node server/server.js
```

Se nenhum provedor responder, o endpoint devolve um erro genérico
(`502 { "erro": "ia-indisponivel" }`) e o frontend usa as respostas locais;
detalhes do provedor e a chave nunca são repassados ao navegador. Tempos
limite: 30s para a chave própria, 20s para o gratuito.

## API

| Rota           | Método | O que faz                                             |
| -------------- | ------ | ----------------------------------------------------- |
| `/api/saude`   | GET    | `{ "ok": true }` — o servidor está vivo               |
| `/api/conta`   | GET    | `{ logado, contasAtivas, email }` da sessão atual     |
| `/api/conta/cadastro` | POST | Cria conta (resposta genérica anti-enumeração)  |
| `/api/conta/login`    | POST | Entra; define o cookie de sessão HttpOnly       |
| `/api/conta/logout`   | POST | Sai; apaga a sessão e limpa o cookie            |
| `/api/estado`  | GET    | Estado da conta logada (401 sem sessão)               |
| `/api/estado`  | PUT    | Salva o estado da conta, cifrado (até ~2 MB)          |
| `/api/caco`    | POST   | `{ mensagem, contexto }` → `{ resposta }` (até ~2 MB) |

Mutações de conta/estado exigem o header `X-Covil-Conta: 1` (anti-CSRF,
além do `SameSite=Lax`).

## Segurança

Conta com senha scrypt, sessão HttpOnly com hash no servidor e dados
AES-256-GCM — detalhes, cookies (essencial x opcional) e o que falta para
produção (HTTPS, recuperação de senha, backup da chave) em
[../SECURITY.md](../SECURITY.md). Resumo: publique só atrás de HTTPS
(proxy reverso com TLS + `COVIL_COOKIE_SECURE=1`); sem HTTPS, senha e
cookie viajam expostos. Com a IA configurada, quem alcança a porta pode
usar o `/api/caco` gastando a cota da sua chave (rate limit ajuda, não
resolve) — em rede aberta, considere desligar o gratuito ou proteger a rota.

As chaves (`COVIL_CHAVE_DADOS`, `COVIL_IA_CHAVE`) ficam **só no servidor**,
em variável de ambiente: nunca no navegador, no código nem no git. Não
cole chave em arquivo nenhum do repositório. O servidor também não serve
arquivos fora da raiz do repositório, nem a pasta `server/` (as contas
cifradas nunca vão para a web).
