# Backend opcional de sincronização

Servidor em Node puro, **zero dependências**: serve o app (arquivos estáticos
da raiz do repositório), guarda o estado de estudos num arquivo para você
continuar de onde parou em outro aparelho e liga a IA do agente Caco
(com chave própria, ou gratuita sem chave). Sem ele, o app funciona igual — o progresso fica
só no `localStorage` do navegador e o Caco responde com as respostas locais.

## Como rodar

Requer apenas Node.js instalado (versão recente, com `fetch` global — 18+):

```sh
node server/server.js            # http://localhost:8000
PORT=3000 node server/server.js  # outra porta, se quiser
```

Abra o endereço no navegador e use o app normalmente. Para parar, `Ctrl+C`.

## Sincronização de estado

Ao abrir, o app detecta o servidor sozinho, busca o estado salvo e envia as
mudanças automaticamente (veja `js/estado.js`). O estado fica em
`server/estado.json` (escrita atômica, fora do git — veja `.gitignore`).
Apagar esse arquivo zera a sincronização; o navegador mantém a cópia local
e a reenvia na próxima abertura.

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
| `/api/estado`  | GET    | Estado salvo, ou `{}` se ainda não houver nenhum      |
| `/api/estado`  | PUT    | Salva o JSON recebido (objeto, até ~2 MB)             |
| `/api/caco`    | POST   | `{ mensagem, contexto }` → `{ resposta }` (até ~2 MB) |

## Segurança

Não há autenticação: quem alcança a porta pode ler e sobrescrever o estado
— e, com a IA configurada, usar o `/api/caco` gastando a cota da sua chave.
Rode só na sua máquina ou numa rede de confiança; não exponha direto na
internet.

A chave da IA fica **só no servidor**, na variável de ambiente: ela nunca
vai para o navegador, para o código nem para o git. Não cole a chave em
arquivo nenhum do repositório. O servidor também não serve arquivos fora da
raiz do repositório, nem a pasta `server/` (o `estado.json` nunca vai para
a web).
