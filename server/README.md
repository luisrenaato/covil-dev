# Backend opcional de sincronização

Servidor em Node puro, **zero dependências**: serve o app (arquivos estáticos
da raiz do repositório), guarda o estado de estudos num arquivo para você
continuar de onde parou em outro aparelho e, se você configurar uma chave,
liga a IA do agente Caco. Sem ele, o app funciona igual — o progresso fica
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

## Caco com IA (opcional)

Com uma chave configurada, `POST /api/caco` conversa com uma API de chat
compatível com a da OpenAI: o frontend envia `{ "mensagem": "...",
"contexto": "..." }`, onde `contexto` é um resumo textual das suas
estatísticas de estudo, e recebe `{ "resposta": "..." }`. O Caco usa essas
estatísticas para recomendar o próximo passo e tirar dúvidas da trilha
(base, faculdade, concurso), em português direto, um passo de cada vez.

Configuração só por variáveis de ambiente — nenhum segredo no código:

| Variável          | Obrigatória | Padrão                                              |
| ----------------- | ----------- | --------------------------------------------------- |
| `COVIL_IA_CHAVE`  | sim         | — (sem ela, a IA fica desligada)                    |
| `COVIL_IA_URL`    | não         | `https://api.openai.com/v1/chat/completions`        |
| `COVIL_IA_MODELO` | não         | `gpt-4o-mini`                                       |

`COVIL_IA_URL` é a URL **completa** do endpoint de chat completions do
provedor (serve para qualquer API compatível com OpenAI, não só a dela).
Exemplo:

```sh
COVIL_IA_CHAVE=sua-chave-aqui node server/server.js

# outro provedor/modelo compatível:
COVIL_IA_CHAVE=sua-chave-aqui \
COVIL_IA_URL=https://provedor.exemplo/v1/chat/completions \
COVIL_IA_MODELO=nome-do-modelo \
node server/server.js
```

Sem `COVIL_IA_CHAVE`, `POST /api/caco` responde
`501 { "erro": "ia-nao-configurada" }` e o frontend cai nas respostas
locais do Caco — nada quebra. Se o provedor falhar ou demorar mais de
30 segundos, a resposta é um erro genérico (`502`/`504`, sempre no formato
`{ "erro": "..." }`); detalhes do provedor e a chave nunca são repassados
ao navegador.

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
