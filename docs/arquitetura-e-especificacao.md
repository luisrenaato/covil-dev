# 🕳️ Covil Dev — arquitetura e especificação

Este documento descreve o aplicativo completo do Covil Dev para que qualquer pessoa, ou qualquer IA de código, consiga entender, reconstruir e melhorar o projeto a partir deste repositório.

## 🎯 O que o app faz

Aplicativo pessoal de acompanhamento de estudos, mobile-first e sincronizado entre celular e computador. O usuário marca o que fez, avalia a confiança, escreve notas, resolve exercícios, revisa flashcards e pratica código na mão.

## 🧭 Blocos de conteúdo

Três blocos separados, cada um com cor e progresso próprios, 151 tópicos no total:

- **Base 2026** (89 tópicos): lógica e algoritmos, estruturas de dados, POO, Python, Java, JavaScript, TypeScript, Git e versionamento, terminal/Linux, SQL, HTTP/APIs, testes e depuração, boas práticas.
- **Faculdade 2027** (28 tópicos): Engenharia de Software, 3º e 4º períodos completos, disciplina por disciplina, mais HTML/CSS adiantando o 5º.
- **TCE-GO 2026** (34 tópicos): conteúdo programático do edital FCC do concurso TCE-GO, cargo de TI, com questões e peso por disciplina.

Os dados completos, com links de vídeo, material gratuito e documentação de cada tópico, estão em `data/*.json`, exportados da planilha original.

## ✨ Funcionalidades

- Tópicos em ordem de aprendizado, com checkbox de feito, status (Não iniciado, Estudando, Concluído, Revisar), confiança de 0 a 10 e notas livres por tópico, tudo salvo e sincronizado.
- Exercícios por tópico: 454 no total, 3 a 4 por tópico, checkbox próprio, contador por tópico e bloco, dica e gabarito escondidos.
- Flashcards estilo Anki: 302 cards, baralhos por bloco, fila de revisão do dia, avaliação Errei/Difícil/Bom/Fácil com repetição espaçada, criação, edição e exclusão de cards próprios.
- Prática de código: 41 desafios para codar na mão em editor no app, com exigências de linguagem e restrições. JavaScript executa de verdade com casos de teste, Python executa no navegador via Pyodide, Java é na mão com gabarito e autocorreção honesta.
- Progresso geral e por bloco, busca em todos os blocos, filtros por status e área, card de próximo da fila e contagem de dias para a prova do TCE.
- Mascote próprio, o Caco: Cacodemon cartunesco desenhado à mão, redondo vinho, chifrinhos brancos, um olhinho verde no centro e sorrisão de dentinhos, só a carinha sem borda e sem fundo, na logo, no ícone e em estados vazios.
- Agente Caco dentro do app: chat que acompanha o desempenho real (progresso, confiança, exercícios, flashcards devidos, prática, dias para a prova), recomenda o próximo passo, monta o plano do dia, aponta pontos fracos, testa com exercício e tira dúvidas; aba Desempenho com estatísticas por bloco e área, evolução e sugestões. Sem chave de IA, responde localmente a partir dos dados; com o backend opcional e chave no servidor, usa IA de verdade.
- Home limpa de organização: continuar estudando, blocos, mapa em trilha com nós clicáveis, busca e filtros. XP, ofensiva e conquistas só atrás do Perfil.

## 🎨 Identidade visual

- Vibe covil, construir a base em silêncio e subir pronto, com interface tecnológica: cantos chanfrados estilo HUD, nós octogonais, grade fina de circuito e detalhes mono de terminal.
- Pegada Doom, intuito dev: fundo preto, vermelho vinho/sangue escuro, cores chapadas sem degradê, pixelzinhos vermelhos no canto superior direito, blocos em cores diferenciadas (sangue, verde-oliva, laranja brasa).
- Tema escuro, mobile-first, animações leves em CSS, performance é requisito.
- Emojis com moderação, um por seção.

## 🛠️ Stack

HTML, CSS e JavaScript puro, sem build e sem dependências, com estado em localStorage. Backend opcional em Node puro (`server/`) sincroniza o estado entre aparelhos e hospeda a IA do Caco com a chave só no servidor. Python da prática roda no navegador via Pyodide.

## 📁 Estrutura deste repositório

- `README.md` — apresentação do projeto.
- `data/` — conteúdos completos em JSON, um arquivo por aba da planilha original, com links preservados.
- `docs/` — esta especificação.
- `LICENSE` — MIT.

## 🚧 O que melhorar

Ideias abertas para quem for evoluir o projeto: importar os JSON de `data/` como seed do banco, gerar exercícios e flashcards a partir dos tópicos de forma versionada, testes automatizados dos desafios de prática, modo offline, exportação do progresso e acessibilidade completa por teclado.
