// Explicações curtas por área + guias de estudo por bloco.
//
// As chaves de EXPLICACOES_POR_AREA são EXATAMENTE os nomes de área que
// aparecem em data/base-2026.json, data/faculdade-2027.json e
// data/tce-go-2026.json (coluna "Área / Linguagem" das linhas com ordem
// numérica): 13 da Base + 11 da Faculdade + 15 do TCE = 39 áreas.
// data/exercicios.json não tem áreas próprias (é indexado por tópico),
// por isso não entra aqui.
//
// Cada explicação tem sempre os mesmos campos, para a interface poder
// renderizar sem conhecer a área:
//   bloco        "base" | "faculdade" | "tce"
//   oQueE        o que a área é, em 1–2 frases
//   passoAPasso  ordem curta de estudo dentro da área
//   exemplo      um caso concreto pequeno
//   erroComum    a armadilha mais frequente de quem está começando
//   comoPraticar um jeito concreto de treinar (sem depender de link novo)
//
// Sem URLs de propósito: vídeo/material/documentação de cada tópico já
// vivem nos data/*.json; aqui é só a didática.

export const EXPLICACOES_POR_AREA = {
  // ---------------------------------------------------------- Base 2026
  "Lógica e Algoritmos": {
    bloco: "base",
    oQueE: "A base de tudo: transformar um problema em passos claros (algoritmo) usando variáveis, operadores, condições, laços e funções, antes de pensar em linguagem.",
    passoAPasso: [
      "Entenda entrada → processamento → saída de um problema pequeno.",
      "Treine variáveis, tipos e operadores avaliando expressões na mão.",
      "Monte condicionais e laços e preveja a saída antes de rodar.",
      "Só depois avance para recursividade, Big O, busca e ordenação.",
    ],
    exemplo: "Somar as notas de uma lista: comece com soma = 0, percorra cada nota somando, no fim divida pela quantidade — isso é um algoritmo, em qualquer linguagem.",
    erroComum: "Começar a codar sem escrever o passo a passo; aí o erro vira caça ao tesouro em vez de ajuste de um passo conhecido.",
    comoPraticar: "Pegue um enunciado curto, resolva primeiro no papel com um exemplo e um caso de borda (lista vazia, zero, valor repetido), e só então codifique.",
  },
  "Estruturas de Dados": {
    bloco: "base",
    oQueE: "Jeitos de organizar dados na memória (lista, pilha, fila, hash, árvore, grafo) — cada um torna algumas operações baratas e outras caras.",
    passoAPasso: [
      "Para cada estrutura, pergunte: como insere, como remove, como busca?",
      "Anote o custo de cada operação (O(1), O(log n), O(n)).",
      "Desenhe a estrutura com 4–5 elementos antes de codar.",
      "Escolha pela operação mais frequente do problema, não pela mais famosa.",
    ],
    exemplo: "Desfazer (Ctrl+Z) é pilha: a última ação feita é a primeira desfeita (LIFO). Já uma fila de atendimento é FIFO: quem chegou primeiro sai primeiro.",
    erroComum: "Usar lista para tudo e buscar varrendo item a item, quando um dicionário/hash resolveria a busca em O(1) médio.",
    comoPraticar: "Implemente pilha e fila do zero com push/pop e enqueue/dequeue, e teste com sequência vazia e com um elemento só.",
  },
  "POO (Orientação a Objetos)": {
    bloco: "base",
    oQueE: "Organizar o programa em classes (moldes) e objetos (instâncias), cada um com dados e comportamentos próprios, escondendo o que não precisa ser visto de fora.",
    passoAPasso: [
      "Separe molde (classe) de coisa concreta (objeto).",
      "Proteja o estado com encapsulamento e métodos que validam.",
      "Use herança só quando existe relação 'é-um' de verdade.",
      "Prefira composição ('tem-um') quando só quer reaproveitar comportamento.",
    ],
    exemplo: "Classe Conta com saldo privado: ninguém mexe no saldo direto; depositar() e sacar() são os métodos que mudam o saldo com regra (ex.: recusar saque maior que o saldo).",
    erroComum: "Criar herança só para reaproveitar código, gerando hierarquia confusa; e deixar todos os atributos públicos, sem nenhuma proteção.",
    comoPraticar: "Modele um cadastro pequeno (aluno, produto) com construtor, atributos privados e 2–3 métodos com regra, e tente quebrar as regras de fora da classe.",
  },
  "Python": {
    bloco: "base",
    oQueE: "Linguagem de sintaxe enxuta e indentação obrigatória, boa para aprender lógica, automatizar tarefas e prototipar rápido.",
    passoAPasso: [
      "Domine print/input, tipos, f-strings e indentação.",
      "Treine if/elif/else, for com range e while.",
      "Use listas, tuplas e dicionários com seus métodos e slicing.",
      "Organize em funções/módulos e trate arquivos e exceções com with e try/except.",
    ],
    exemplo: "nomes = ['Ana', 'Beto']; print(f'Total: {len(nomes)}') mostra 'Total: 2' — a f-string mistura texto e valor na mesma string.",
    erroComum: "Errar a indentação e o Python entender outro bloco; e confundir = (atribuição) com == (comparação).",
    comoPraticar: "Reescreva em Python um exercício de lógica que você já resolveu no papel, usando lista e dicionário em vez de variáveis soltas.",
  },
  "Java": {
    bloco: "base",
    oQueE: "Linguagem fortemente tipada que roda na JVM: o código é compilado e cada variável declara seu tipo, o que pega muitos erros antes de rodar.",
    passoAPasso: [
      "Entenda JDK/JRE/JVM e onde fica o método main.",
      "Treine tipos primitivos, controle de fluxo e vetores.",
      "Aplique POO: classe, construtor, this, static, herança e polimorfismo.",
      "Avance para Collections (List/Set/Map), generics e exceções.",
    ],
    exemplo: "String a = \"oi\"; String b = \"oi\"; comparar texto é a.equals(b), não a == b — o == compara referência, não conteúdo.",
    erroComum: "Comparar String com == e esquecer o ponto e vírgula/chaves, gerando erro de compilação que parece maior do que é.",
    comoPraticar: "Faça um cadastro com ArrayList e HashMap, buscando por chave, e force um erro de tipo para ler a mensagem do compilador com calma.",
  },
  "JavaScript": {
    bloco: "base",
    oQueE: "A linguagem do navegador (e também fora dele, com Node): dinâmica, com funções como valores e muito uso assíncrono (promises, async/await, fetch).",
    passoAPasso: [
      "Use let/const, === em vez de == e template strings.",
      "Domine funções, arrow functions, escopo e closures.",
      "Trabalhe arrays com map/filter/reduce e objetos com destructuring.",
      "Ligue com a página (DOM/eventos) e depois com async/fetch.",
    ],
    exemplo: "const dobro = [1, 2, 3].map(n => n * 2); resulta em [2, 4, 6] sem alterar o array original.",
    erroComum: "Usar == e ser surpreendido pela conversão de tipos; e esquecer que fetch é assíncrono, lendo o resultado antes de ele chegar.",
    comoPraticar: "Pegue uma lista de objetos, filtre e transforme com filter/map, mostre no DOM e adicione um botão com addEventListener.",
  },
  "TypeScript": {
    bloco: "base",
    oQueE: "JavaScript com tipos declarados: os erros de tipo aparecem na compilação, antes de rodar, e o código final continua sendo JavaScript.",
    passoAPasso: [
      "Anote tipos básicos: string, number, boolean e arrays tipados.",
      "Evite any; prefira unknown e union types quando o tipo varia.",
      "Descreva objetos com interface ou type, com opcionais e readonly.",
      "Tipifique parâmetros e retorno das funções (generics só como noção).",
    ],
    exemplo: "function somar(a: number, b: number): number { return a + b; } — chamar somar('2', 3) vira erro antes de executar.",
    erroComum: "Colocar any em tudo para 'parar de dar erro', perdendo justamente a proteção que o TypeScript oferece.",
    comoPraticar: "Pegue um arquivo JavaScript seu, adicione tipos aos poucos e corrija cada erro que o compilador apontar, sem usar any.",
  },
  "Git e Versionamento": {
    bloco: "base",
    oQueE: "Controle de versões: cada commit é uma foto do projeto, permitindo voltar no tempo, trabalhar em branches e colaborar sem sobrescrever o outro.",
    passoAPasso: [
      "Entenda working tree → staging → commit (HEAD).",
      "Treine o fluxo status, add, commit, log e diff.",
      "Conecte com o GitHub: push, pull, README e issues.",
      "Use branch/merge e aprenda a desfazer com restore/revert sem medo.",
    ],
    exemplo: "git status mostra o que mudou; git add arquivo prepara; git commit -m 'corrige soma' grava a foto com uma mensagem que explica o porquê.",
    erroComum: "Commitar tudo de uma vez com mensagem vaga ('ajustes') e usar reset --hard sem saber que ele descarta alterações.",
    comoPraticar: "Num repositório de treino, crie uma branch, faça um conflito de propósito em um arquivo pequeno e resolva o merge na mão.",
  },
  "Terminal e Linux": {
    bloco: "base",
    oQueE: "Controlar o computador por comandos de texto: navegar em pastas, manipular arquivos, ver processos e automatizar tarefas repetidas com shell script.",
    passoAPasso: [
      "Localize-se: pwd, ls, cd, caminhos absoluto/relativo, ~ e ..",
      "Crie, copie, mova e apague com mkdir/touch/cp/mv/rm (rm com cuidado).",
      "Combine comandos com pipe | e redirecionamento > e >>.",
      "Entenda permissões (chmod) e processos (ps/top/kill) antes de usar sudo.",
    ],
    exemplo: "ls -la mostra arquivos (inclusive ocultos) com permissões; cd .. sobe uma pasta; cat arquivo.txt | grep erro filtra só as linhas com 'erro'.",
    erroComum: "Rodar rm ou sudo sem conferir a pasta atual (pwd) e o caminho digitado — no terminal não tem lixeira nem 'desfazer'.",
    comoPraticar: "Faça uma pasta de treino e execute nela, um por um, os comandos de criar/listar/mover/apagar, conferindo com ls após cada passo.",
  },
  "SQL e Banco de Dados": {
    bloco: "base",
    oQueE: "Guardar dados em tabelas relacionadas e consultá-los com SQL: selecionar, filtrar, juntar tabelas e agregar, sem duplicar informação à toa.",
    passoAPasso: [
      "Modele tabelas com chave primária e estrangeira (1:N, N:N).",
      "Domine SELECT com WHERE, ORDER BY e LIMIT.",
      "Junte tabelas com JOIN usando a chave, com alias legível.",
      "Agregue com GROUP BY/HAVING e entenda normalização e índices.",
    ],
    exemplo: "SELECT nome FROM alunos WHERE nota >= 6 ORDER BY nome; lista só os aprovados, em ordem alfabética.",
    erroComum: "UPDATE ou DELETE sem WHERE, alterando/apagando a tabela inteira; e tratar NULL como se fosse zero ou texto vazio.",
    comoPraticar: "Monte duas tabelas pequenas relacionadas (ex.: alunos e turmas), insira poucos registros e escreva consultas com JOIN e GROUP BY conferindo o resultado na mão.",
  },
  "HTTP e APIs": {
    bloco: "base",
    oQueE: "Como cliente e servidor conversam na web: requisição e resposta HTTP, métodos, status, e APIs REST trocando JSON.",
    passoAPasso: [
      "Entenda cliente/servidor, DNS e as partes de uma URL.",
      "Diferencie GET/POST/PUT/DELETE e os status 200/201/400/404/500.",
      "Leia e monte JSON e consuma uma API com fetch tratando erro HTTP.",
      "Feche com a base de redes: IP, porta e TCP x UDP (ideia).",
    ],
    exemplo: "Um GET numa rota de alunos devolve status 200 e um JSON com a lista; se a rota não existe, o status é 404 — o corpo sozinho não diz se deu certo.",
    erroComum: "Achar que fetch só falha se der erro de rede: resposta 404/500 também chega como resposta e precisa ser tratada pelo status.",
    comoPraticar: "Faça requisições GET/POST de treino, anote método, status e corpo de cada uma, e repita forçando um 404 para ver a diferença.",
  },
  "Testes e Depuração": {
    bloco: "base",
    oQueE: "Encontrar e prevenir erros com método: ler o stack trace, isolar a causa e deixar testes automatizados guardando o comportamento certo.",
    passoAPasso: [
      "Leia a mensagem de erro e a linha indicada antes de mexer no código.",
      "Reproduza o erro com o menor caso possível.",
      "Use print/console.log estratégico ou breakpoint para ver os valores reais.",
      "Escreva teste do caso feliz e do caso de borda (arrange/act/assert).",
    ],
    exemplo: "Se somar(2, 3) devolve 6, o teste que espera 5 falha e aponta exatamente a função — sem precisar testar o programa inteiro na mão.",
    erroComum: "Mudar várias coisas de uma vez tentando 'consertar', sem saber qual mudança resolveu (ou quebrou outra coisa).",
    comoPraticar: "Pegue um bug seu recente, escreva primeiro o teste que reproduz o erro, corrija e confirme o teste passando.",
  },
  "Boas Práticas": {
    bloco: "base",
    oQueE: "Hábitos que deixam o código legível e seguro de mudar: nomes claros, funções pequenas, sem duplicação, e refatoração em passos pequenos.",
    passoAPasso: [
      "Nomeie variáveis e funções pelo que significam, não pela forma.",
      "Uma função, uma responsabilidade; se precisa de 'e' no nome, divida.",
      "Remova duplicação (DRY) só quando o padrão já se repetiu de verdade.",
      "Refatore com teste como rede, sem mudar o comportamento.",
    ],
    exemplo: "Trocar function calc(x) por function calcularMedia(notas) já explica entrada e saída sem precisar ler o corpo inteiro.",
    erroComum: "Querer 'deixar perfeito' reescrevendo tudo de uma vez, sem teste, e quebrar o que funcionava.",
    comoPraticar: "Escolha um arquivo seu, renomeie o que estiver confuso e extraia uma função pequena, rodando o programa/testes antes e depois.",
  },

  // ----------------------------------------------------- Faculdade 2027
  "3º · Teorias e Técnicas Discretas": {
    bloco: "faculdade",
    oQueE: "A matemática dos conjuntos, lógica, contagem e grafos que sustenta algoritmos: provar, contar e modelar sem depender de cálculo contínuo.",
    passoAPasso: [
      "Comece por conjuntos, relações e funções (injetora/sobrejetora/bijetora).",
      "Monte tabelas-verdade e negue proposições com quantificadores ∀/∃.",
      "Treine contagem: permutação, arranjo e combinação — quando a ordem importa?",
      "Feche com indução matemática e grafos teóricos (graus, caminhos, ciclos).",
    ],
    exemplo: "Escolher 2 representantes de 5 alunos é combinação (a ordem não importa); montar pódio com 1º e 2º é arranjo (a ordem importa).",
    erroComum: "Confundir arranjo com combinação e negar 'todo' como 'nenhum' — a negação de ∀ é ∃ com a propriedade negada.",
    comoPraticar: "Resolva exercícios curtos classificando primeiro o tipo (ordem importa? repete?) e só depois aplicando a fórmula; confira com um caso pequeno enumerado na mão.",
  },
  "3º · Estruturas de Dados I": {
    bloco: "faculdade",
    oQueE: "Listas encadeadas, pilha, fila, árvores/BST e hash introdutório: implementar e saber o custo de inserir, remover e buscar em cada uma.",
    passoAPasso: [
      "Desenhe nós e referências da lista simples e dupla.",
      "Implemente pilha (LIFO) e fila (FIFO) com suas operações.",
      "Insira/busque/remova numa BST e faça os percursos pré/em/pós-ordem.",
      "Entenda a função de espalhamento e a ideia de colisão no hash.",
    ],
    exemplo: "Numa BST, buscar 7: compara com a raiz, desce para o lado certo e repete — cada passo descarta uma subárvore inteira quando a árvore está equilibrada.",
    erroComum: "Perder a referência do próximo nó ao remover da lista ligada, 'desconectando' o resto da lista.",
    comoPraticar: "Implemente a lista ligada e a BST do zero, desenhando o estado após cada inserção/remoção e testando lista vazia e um elemento.",
  },
  "3º · POO I": {
    bloco: "faculdade",
    oQueE: "Fundamentos de orientação a objetos na disciplina: classe x objeto, encapsulamento, herança, polimorfismo, interfaces e composição.",
    passoAPasso: [
      "Modele classe, atributos, métodos e construtor com this.",
      "Encapsule com modificadores de acesso e getters/setters com regra.",
      "Aplique herança e sobrescrita gerando polimorfismo.",
      "Compare classe abstrata x interface e composição x herança.",
    ],
    exemplo: "Uma lista de formas (círculo, quadrado) tratadas pelo tipo pai: chamar area() em cada uma executa a versão de cada filha — isso é polimorfismo.",
    erroComum: "Getter/setter para tudo sem nenhuma regra, que é o mesmo que atributo público com passos extras.",
    comoPraticar: "Modele um domínio pequeno com uma classe abstrata, duas filhas e uma interface, e escreva um teste usando só o tipo pai.",
  },
  "3º · Engenharia de Software II": {
    bloco: "faculdade",
    oQueE: "Como o software é construído em equipe: ciclo de vida, métodos ágeis, engenharia de requisitos e UML essencial.",
    passoAPasso: [
      "Compare cascata, iterativo/incremental e ágil: quando cada um serve.",
      "Entenda Scrum (papéis, eventos, artefatos), Kanban e XP.",
      "Separe requisito funcional de não funcional e escreva histórias com critério de aceite.",
      "Desenhe diagrama de classes, casos de uso e sequência sem consultar.",
    ],
    exemplo: "'Como aluno, quero ver minhas notas para acompanhar meu desempenho' é história de usuário; 'a tela carrega rápido' é requisito não funcional e precisa de medida para ser testável.",
    erroComum: "Escrever requisito vago ('sistema fácil de usar') sem critério de aceite verificável.",
    comoPraticar: "Pegue um projeto seu, liste 5 histórias com critério de aceite e desenhe os três diagramas UML dele numa folha.",
  },
  "3º · Interface Homem-Máquina": {
    bloco: "faculdade",
    oQueE: "Projetar interfaces usáveis e acessíveis: heurísticas de Nielsen, prototipação, testes de usabilidade e acessibilidade (contraste, foco, leitor de tela, WCAG).",
    passoAPasso: [
      "Aprenda as 10 heurísticas e avalie uma tela real com elas.",
      "Prototipe em baixa fidelidade antes de caprichar no visual.",
      "Teste com uma tarefa concreta e observe onde a pessoa trava.",
      "Confira acessibilidade: contraste, foco visível e leitura por leitor de tela.",
    ],
    exemplo: "Botão de excluir sem confirmação e sem desfazer fere a heurística de prevenção de erros — um clique errado apaga sem volta.",
    erroComum: "Achar que interface bonita é interface usável, sem testar a tarefa com alguém de fora do projeto.",
    comoPraticar: "Faça avaliação heurística de uma tela sua anotando heurística ferida + correção, e navegue nela só pelo teclado.",
  },
  "4º · Estruturas de Dados II": {
    bloco: "faculdade",
    oQueE: "Aprofundamento: árvores balanceadas (AVL), heap, hashing com colisões, ordenação/busca e grafos com BFS, DFS e Dijkstra.",
    passoAPasso: [
      "Calcule fator de balanceamento e treine rotações simples/duplas na AVL.",
      "Use heap como fila de prioridade e entenda o heapsort.",
      "Compare encadeamento x endereçamento aberto e o fator de carga no hash.",
      "Percorra grafos com BFS/DFS e ache caminho mínimo com Dijkstra na mão.",
    ],
    exemplo: "Inserir 10, 20, 30 numa AVL desbalanceia para a direita; uma rotação simples coloca o 20 na raiz e a busca volta a ser O(log n).",
    erroComum: "Decorar a rotação sem conferir o fator de balanceamento de cada nó depois de inserir/remover.",
    comoPraticar: "Insira uma sequência curta desenhando a AVL a cada passo e rode BFS/DFS/Dijkstra num grafo de 6 vértices no papel.",
  },
  "4º · Banco de Dados I": {
    bloco: "faculdade",
    oQueE: "Modelagem de dados do conceitual ao físico: MER/DER, modelo relacional, álgebra relacional e normalização (1FN, 2FN, 3FN).",
    passoAPasso: [
      "Levante entidades, atributos, relacionamentos e cardinalidades.",
      "Transforme o DER em tabelas com chaves primárias e estrangeiras.",
      "Leia álgebra relacional: seleção, projeção e junção.",
      "Normalize até a 3FN removendo redundância e anomalias.",
    ],
    exemplo: "Guardar o nome da turma repetido em cada aluno gera anomalia: renomear a turma exige atualizar muitas linhas — separar em tabela Turmas resolve.",
    erroComum: "Pular a modelagem conceitual e criar tabelas direto, descobrindo relacionamento N:N só na hora de codar.",
    comoPraticar: "Modele um sistema pequeno (biblioteca, academia) em DER, converta para tabelas e verifique forma normal tabela a tabela.",
  },
  "4º · Sistemas Operacionais": {
    bloco: "faculdade",
    oQueE: "O que o SO faz por baixo dos programas: processos, threads, escalonamento, memória virtual/paginação, deadlock e sistemas de arquivos.",
    passoAPasso: [
      "Diferencie processo de thread e os estados de um processo.",
      "Simule escalonadores FCFS, SJF, round-robin e prioridade com tempos dados.",
      "Entenda páginas/frames, tabela de páginas, TLB e page fault.",
      "Liste as condições de deadlock e como prevenir/detectar.",
    ],
    exemplo: "No round-robin, cada processo roda um quantum de tempo e volta para a fila — ninguém monopoliza a CPU, mas há troca de contexto.",
    erroComum: "Confundir processo com thread e achar que page fault é 'erro do programa', quando é o SO trazendo a página do disco.",
    comoPraticar: "Monte uma tabela de processos com tempos de chegada/execução e calcule espera/retorno em dois escalonadores diferentes.",
  },
  "4º · POO II": {
    bloco: "faculdade",
    oQueE: "POO aplicada com coleções, generics, exceções, threads e acesso a banco com JDBC (conexão, PreparedStatement, ResultSet, CRUD).",
    passoAPasso: [
      "Use List/Set/Map com generics e Iterator/Comparable/Comparator.",
      "Trate exceções com try/catch/finally e crie exceção própria quando fizer sentido.",
      "Entenda Thread/Runnable e sincronização básica.",
      "Faça CRUD com JDBC usando PreparedStatement (nunca concatenar SQL).",
    ],
    exemplo: "PreparedStatement com '?' no lugar do valor separa comando de dado — o valor do usuário nunca vira parte do SQL.",
    erroComum: "Montar SQL concatenando texto do usuário e capturar exceção genérica escondendo o erro real.",
    comoPraticar: "Faça um CRUD pequeno completo (inserir, listar, atualizar, excluir) e force uma exceção para ver o tratamento funcionando.",
  },
  "4º · Redes de Computadores I": {
    bloco: "faculdade",
    oQueE: "Como os dados viajam: modelos OSI e TCP/IP, endereçamento IP/sub-redes e protocolos como TCP, UDP, DNS e DHCP.",
    passoAPasso: [
      "Mapeie as 7 camadas do OSI nas 4 do TCP/IP com um exemplo por camada.",
      "Calcule sub-rede na mão: endereço, máscara/CIDR, rede e broadcast.",
      "Compare TCP (confiável, com handshake) x UDP (simples, sem garantia).",
      "Siga o caminho de um acesso: DNS resolve o nome, DHCP entrega o IP, gateway roteia.",
    ],
    exemplo: "Um /24 tem 256 endereços no bloco (2^8), dos quais rede e broadcast não vão para máquinas — sobram 254 utilizáveis no uso clássico.",
    erroComum: "Confundir IP privado com público e errar a conta de sub-rede por não separar parte de rede e parte de host da máscara.",
    comoPraticar: "Dado um IP com CIDR, calcule rede, broadcast e faixa utilizável no papel e confira o raciocínio bit a bit.",
  },
  "5º · Programação Web I (adiantamento)": {
    bloco: "faculdade",
    oQueE: "A base da página web: HTML semântico e formulários, CSS com box model, flexbox/grid e design responsivo mobile-first.",
    passoAPasso: [
      "Estruture com tags semânticas, listas, tabelas e links.",
      "Monte formulário com validação nativa do navegador.",
      "Domine seletores, box model, flexbox e grid.",
      "Ajuste com media queries pensando primeiro na tela pequena.",
    ],
    exemplo: "Usar <header>, <main> e <footer> em vez de só <div> diz o papel de cada parte para navegador, leitor de tela e quem lê o código.",
    erroComum: "Montar layout só com margens/posições fixas que quebram no celular, em vez de flex/grid com responsivo.",
    comoPraticar: "Recrie uma tela simples sua só com HTML semântico + flex/grid e teste estreitando a janela até largura de celular.",
  },

  // -------------------------------------------------------- TCE-GO 2026
  "Gerais · Língua Portuguesa (10q · peso 1)": {
    bloco: "tce",
    oQueE: "Interpretação de texto, gramática aplicada e redação oficial: entender o que o texto diz (e o que ele não diz) e reescrever sem mudar o sentido.",
    passoAPasso: [
      "Leia o comando da questão antes do texto para saber o que procurar.",
      "Separe denotação de conotação e identifique figuras de linguagem.",
      "Revise crase, pontuação, concordância e regência pelos casos que mais caem em reescrita.",
      "Treine reescrever a frase trocando a estrutura e conferindo se o sentido ficou igual.",
    ],
    exemplo: "Em reescrita, trocar 'embora estivesse cansado, continuou' por 'apesar do cansaço, continuou' mantém a concessão; trocar por 'porque estava cansado' muda o sentido.",
    erroComum: "Responder pela opinião sobre o tema em vez do que está escrito no texto, e marcar alternativa 'verdadeira no mundo' mas não sustentada pelo trecho.",
    comoPraticar: "Faça questões comentando por que cada alternativa errada está errada (sentido, gramática ou extrapolação), não só marcando a certa.",
  },
  "Gerais · Matemática e Raciocínio Lógico (10q · peso 1)": {
    bloco: "tce",
    oQueE: "Contas rápidas e raciocínio: frações, MMC/MDC, razão/proporção, porcentagem, regra de três e lógica de hipóteses e conclusões.",
    passoAPasso: [
      "Automatize frações, múltiplos/divisores e MMC/MDC.",
      "Monte proporção antes de calcular: o que é diretamente/inversamente proporcional?",
      "Trate porcentagem como multiplicação por fator (aumento e desconto sucessivos).",
      "Em lógica, traduza as hipóteses e teste cada alternativa contra elas.",
    ],
    exemplo: "Aumentar 10% e depois descontar 10% não volta ao valor inicial: 100 → 110 → 99, porque o segundo percentual incide sobre 110.",
    erroComum: "Somar percentuais sucessivos como se incidissem sobre a mesma base e montar regra de três sem conferir se é direta ou inversa.",
    comoPraticar: "Treine em blocos cronometrados curtos, refazendo sem olhar as questões erradas no dia seguinte.",
  },
  "Gerais · Legislação Institucional (5q · peso 1)": {
    bloco: "tce",
    oQueE: "A base institucional do cargo nos tópicos do bloco: Constituição (federal e estadual), Lei Orgânica e Regimento Interno do TCE-GO, plano de cargos, regime jurídico e ética.",
    passoAPasso: [
      "Comece pelo papel do controle externo e interno e onde o TCE-GO se encaixa.",
      "Estude competência e jurisdição na Lei Orgânica antes dos detalhes processuais do Regimento.",
      "Monte quadro comparando órgãos/instâncias citados nos tópicos (quem julga o quê).",
      "Revise por questões, voltando ao texto indicado no tópico a cada erro.",
    ],
    exemplo: "Ao errar uma questão sobre julgamento de contas, anote qual órgão decide e em que situação — a comparação entre instâncias é o que a questão costuma cobrar.",
    erroComum: "Decorar número de lei/artigo sem saber a quem a regra se aplica e em que situação ela é cobrada.",
    comoPraticar: "Para cada tópico, faça um resumo de uma página com 'quem faz o quê' e resolva questões só daquele tópico em seguida.",
  },
  "Específicos · Engenharia de Software (4q · peso 2)": {
    bloco: "tce",
    oQueE: "Ciclo de vida, métodos ágeis, requisitos, arquitetura, UML/BPMN, padrões de projeto, princípios (SOLID/DRY/KISS/YAGNI) e testes.",
    passoAPasso: [
      "Compare preditivo/iterativo/incremental/ágil e Scrum/Kanban/Lean/XP pelo uso.",
      "Diferencie requisito, história de usuário, caso de uso e critério de aceite.",
      "Relacione arquitetura (camadas, SOA, microsserviços, eventos) com coesão e acoplamento.",
      "Classifique testes (unitário, integração, funcional, regressão, carga) pelo que cada um verifica.",
    ],
    exemplo: "Teste de regressão é rodar de novo o que já passava depois de uma mudança, para garantir que a correção não quebrou outra parte.",
    erroComum: "Confundir os tipos de teste e os papéis/eventos do Scrum, que são cobrados por troca de nomes nas alternativas.",
    comoPraticar: "Monte tabelas comparativas de uma linha por item (método, teste, diagrama) e revise só pelas diferenças.",
  },
  "Específicos · Desenvolvimento de Sistemas (5q · peso 2)": {
    bloco: "tce",
    oQueE: "O núcleo de programação do edital nos tópicos do bloco: algoritmos/ED/POO, linguagens, APIs/integração, front-end web e Git.",
    passoAPasso: [
      "Reforce algoritmos, estruturas de dados e POO x funcional.",
      "Compare Java, JavaScript/Node, React, Python e TypeScript pelo papel de cada um.",
      "Estude APIs RESTful, GraphQL, WebSockets, JSON/XML, OpenAPI e autenticação (OAuth 2.0/OIDC/JWT).",
      "Feche com HTML5/CSS3/TypeScript no navegador e fluxo de Git/dependências.",
    ],
    exemplo: "REST organiza a API por recursos e métodos HTTP; GraphQL deixa o cliente pedir os campos que quer — a questão costuma cobrar essa diferença de modelo.",
    erroComum: "Confundir autenticação (quem é) com autorização (o que pode) e tratar JWT como se fosse criptografia do conteúdo.",
    comoPraticar: "Para cada tecnologia dos tópicos, escreva uma frase 'serve para...' e um exemplo de uso; revise comparando pares parecidos.",
  },
  "Específicos · ES com IA e Sistemas Agentivos (4q · peso 2)": {
    bloco: "tce",
    oQueE: "Engenharia de software com IA: LLMs, engenharia de contexto/prompts, assistentes de código, ciclo agentivo, RAG, MCP/skills e cuidados de segurança/ética.",
    passoAPasso: [
      "Entenda o que um LLM gera e por que pode alucinar (inventar com confiança).",
      "Estude contexto/prompt como entrada que precisa ser validada, não como verdade.",
      "Diferencie RAG (buscar em base e fundamentar a resposta) de só perguntar ao modelo.",
      "Relacione MCP/tool use com dar ferramentas ao agente e os riscos disso (segurança, privacidade, propriedade intelectual).",
    ],
    exemplo: "Num fluxo com RAG, a resposta deve vir dos documentos recuperados; se o documento não traz a informação, a resposta certa é dizer que não consta — não completar de memória.",
    erroComum: "Tratar saída de IA como fato sem validação, justamente o que os tópicos pedem para revisar (geração, revisão, depuração e testes com IA).",
    comoPraticar: "Pegue uma resposta gerada por IA sobre um tópico que você conhece, marque o que está certo, o que está impreciso e o que foi inventado.",
  },
  "Específicos · DevOps e Engenharia de Entrega (4q · peso 2)": {
    bloco: "tce",
    oQueE: "Entregar software com segurança e repetição: CI/CD, pipelines, infraestrutura como código, ambientes, observabilidade, Docker/Kubernetes e Git avançado.",
    passoAPasso: [
      "Diferencie integração contínua de entrega/implantação contínua.",
      "Siga um pipeline: build, teste, empacotamento e promoção entre ambientes (dev/homologação/produção).",
      "Entenda IaC como descrever infraestrutura em arquivo versionado.",
      "Compare Git Flow x trunk-based e o papel de Docker/Compose e Kubernetes.",
    ],
    exemplo: "Se o pipeline roda os testes a cada push e bloqueia o merge quando falham, isso é integração contínua protegendo a branch principal.",
    erroComum: "Confundir container (Docker) com orquestração de containers (Kubernetes) e CI com CD.",
    comoPraticar: "Desenhe o caminho de um commit até produção no seu projeto e marque onde entram teste, build, ambiente e monitoramento (métricas, logs, traces).",
  },
  "Específicos · Banco de Dados (4q · peso 2)": {
    bloco: "tce",
    oQueE: "Modelagem, SQL, transações ACID, índices/otimização, NoSQL, bancos vetoriais, replicação/backup/alta disponibilidade e governança de dados.",
    passoAPasso: [
      "Revise MER, normalização/desnormalização e álgebra relacional.",
      "Treine SQL com joins, agregação, procedures/triggers/views (contexto PostgreSQL/Oracle dos tópicos).",
      "Fixe ACID: atomicidade, consistência, isolamento e durabilidade.",
      "Compare NoSQL (documento, chave-valor, wide-column, grafos) e quando cada modelo serve.",
    ],
    exemplo: "Numa transferência, debitar e creditar precisam acontecer juntos: se um lado falha, a transação inteira volta — isso é atomicidade.",
    erroComum: "Achar que índice é sempre bom: ele acelera leitura, mas custa escrita e espaço; e confundir backup com alta disponibilidade.",
    comoPraticar: "Escreva consultas SQL de treino e, para cada cenário (catálogo, cache, relações), justifique relacional x NoSQL em uma frase.",
  },
  "Específicos · IA, Ciência de Dados e Automação (5q · peso 2)": {
    bloco: "tce",
    oQueE: "Machine learning, redes neurais/deep learning, PLN, IA generativa, prompts/RAG, automação, estatística/Big Data e ética/governança de IA com LGPD.",
    passoAPasso: [
      "Classifique ML: supervisionado, não supervisionado e por reforço, com um exemplo de cada.",
      "Entenda rede neural/deep learning e PLN como aplicações, sem decorar arquitetura.",
      "Relacione prompts/contexto e RAG com qualidade e fundamentação da resposta.",
      "Feche com IA responsável: explicabilidade, governança e LGPD aplicada à IA.",
    ],
    exemplo: "Classificar e-mails em spam/não spam com exemplos rotulados é supervisionado; agrupar clientes sem rótulos prévios é não supervisionado.",
    erroComum: "Confundir os tipos de aprendizado e tratar 'IA generativa' como sinônimo de qualquer automação.",
    comoPraticar: "Diante de cenários curtos, classifique o tipo de ML e aponte o risco ético/LGPD envolvido antes de olhar as alternativas.",
  },
  "Específicos · Segurança da Informação (4q · peso 2)": {
    bloco: "tce",
    oQueE: "Proteger informação e sistemas: princípios (confidencialidade, integridade, disponibilidade, autenticidade, não repúdio), IAM, criptografia, OWASP, DevSecOps e defesa.",
    passoAPasso: [
      "Fixe os princípios com um exemplo de violação de cada um.",
      "Diferencie criptografia simétrica de assimétrica e o papel de certificados/assinatura (ICP).",
      "Estude OWASP Top 10:2025 e segurança em APIs/containers/nuvem pelos riscos.",
      "Relacione backup/continuidade/DR, malware/phishing, firewall/IDS/IPS, pentest e Zero Trust.",
    ],
    exemplo: "Assinatura digital busca autenticidade e não repúdio (quem assinou não nega depois); criptografia busca confidencialidade (só o destinatário lê).",
    erroComum: "Trocar os princípios entre si nas alternativas e achar que firewall sozinho resolve segurança de aplicação.",
    comoPraticar: "Para cada cenário (vazamento, alteração indevida, sistema fora do ar), nomeie o princípio ferido e a medida correspondente.",
  },
  "Específicos · SO, Redes e Nuvem (5q · peso 2)": {
    bloco: "tce",
    oQueE: "Sistemas operacionais e administração, redes TCP/IP e protocolos, e computação em nuvem (IaaS/PaaS/SaaS, serverless, escalabilidade e alta disponibilidade).",
    passoAPasso: [
      "Revise processos/memória/arquivos, shell/PowerShell, AD/LDAP, virtualização e containers.",
      "Mapeie protocolos pelo serviço: DNS, DHCP, HTTP/HTTPS, SMTP, FTP, SSH, VPN.",
      "Diferencie IPv4/IPv6, proxy, firewall, balanceamento e Wi-Fi (noções).",
      "Compare IaaS/PaaS/SaaS e serverless pelo que você gerencia em cada modelo.",
    ],
    exemplo: "Em SaaS você usa o sistema pronto; em IaaS você gerencia sistema operacional e aplicação sobre a infraestrutura alugada — a responsabilidade muda de camada.",
    erroComum: "Confundir os modelos de nuvem e a função de cada protocolo, que são cobrados por associação direta nas alternativas.",
    comoPraticar: "Monte uma tabela protocolo → serviço → exemplo e outra modelo de nuvem → o que você gerencia, e revise só pelas linhas que confundir.",
  },
  "Específicos · Governança de TI (4q · peso 2)": {
    bloco: "tce",
    oQueE: "Governança e gestão de TI nos referenciais dos tópicos: COBIT 2019, ITIL v4, ISO/IEC 38500, projetos (PMBOK e ágil) e contratações de TIC/governo digital.",
    passoAPasso: [
      "Separe governança (direcionar e monitorar) de gestão (executar).",
      "Associe cada referencial ao seu foco: COBIT, ITIL (serviços) e ISO 38500 (governança).",
      "Estude práticas de ITIL citadas: catálogo, incidentes, problemas, mudanças e configuração.",
      "Relacione projetos e contratações de TIC às leis e à estratégia citados nos tópicos, sem decorar artigo solto.",
    ],
    exemplo: "Incidente é restaurar o serviço que caiu; problema é investigar a causa raiz para não cair de novo — trocar os dois é erro clássico.",
    erroComum: "Confundir incidente com problema e governança com gestão operacional do dia a dia.",
    comoPraticar: "Faça cartões 'referencial → foco → palavra-chave' e resolva questões classificando o cenário antes de ler as alternativas.",
  },
  "Específicos · Legislação Aplicada à TI (4q · peso 2)": {
    bloco: "tce",
    oQueE: "LGPD e Marco Civil aplicados à TI, mais os normativos de TI do TCE-GO citados nos tópicos (segurança em contratações, certificação digital, governança e PDTI).",
    passoAPasso: [
      "Estude LGPD pelos princípios: finalidade, minimização, privacy by design/default.",
      "Diferencie anonimização de pseudonimização.",
      "No Marco Civil, fixe neutralidade, proteção de dados e guarda de registros.",
      "Nos normativos do TCE-GO, foque tema e finalidade de cada um, conforme listado no tópico.",
    ],
    exemplo: "Pedir só os dados necessários para o cadastro é minimização; coletar 'para talvez usar depois' vai contra esse princípio.",
    erroComum: "Achar que pseudonimizado é o mesmo que anonimizado: no pseudonimizado ainda é possível reidentificar com a chave/informação adicional.",
    comoPraticar: "Diante de cenários de coleta/uso de dados, aponte o princípio da LGPD envolvido e a conduta adequada em uma frase.",
  },
  "Específicos · Língua Inglesa — Leitura Técnica (2q · peso 2)": {
    bloco: "tce",
    oQueE: "Ler documentação técnica em inglês: ideia principal, vocabulário de TI e compreensão de manuais, docs e APIs — sem precisar traduzir palavra por palavra.",
    passoAPasso: [
      "Leia título, headings e exemplos de código antes do texto corrido.",
      "Monte glossário próprio dos termos que se repetem nos seus estudos.",
      "Procure a ideia principal de cada parágrafo, não cada palavra desconhecida.",
      "Use o contexto (código, parâmetros, retorno) para inferir o termo novo.",
    ],
    exemplo: "Numa doc de API, 'returns a list of users' se entende pelo retorno exemplificado logo abaixo, mesmo sem conhecer cada palavra da frase.",
    erroComum: "Parar em toda palavra desconhecida e perder o fio do parágrafo; em prova, o tempo gasto nisso custa outras questões.",
    comoPraticar: "Leia trechos curtos de documentação dos assuntos que você já estuda, resumindo cada trecho em uma frase em português.",
  },
  "Discursiva · Estudo de caso (1 questão)": {
    bloco: "tce",
    oQueE: "Responder por escrito a um caso de TI: identificar o problema, propor solução fundamentada (arquitetura, segurança, LGPD, governança) com redação oficial e organizada.",
    passoAPasso: [
      "Leia o caso marcando problema, contexto, restrições e o que é pedido.",
      "Monte esqueleto: diagnóstico → proposta → justificativa → riscos/cuidados.",
      "Fundamente cada proposta com o tema correspondente (segurança, LGPD, governança, arquitetura).",
      "Revise clareza, coesão e se todos os itens do comando foram respondidos.",
    ],
    exemplo: "Se o caso traz sistema com dados pessoais expostos, a resposta amarra diagnóstico (risco/LGPD), proposta (controle de acesso, minimização) e justificativa — não só lista tecnologias.",
    erroComum: "Despejar conteúdo decorado sem ligar ao caso, ou propor solução sem justificar por que ela resolve o problema descrito.",
    comoPraticar: "Escreva respostas curtas cronometradas a partir de casos inventados por você, sempre com esqueleto antes do texto final.",
  },
};

// Guias por bloco: como usar as áreas/tópicos de cada data/*.json.
// Mesmos campos para os três, para renderização simples.
export const GUIAS_DE_ESTUDO = {
  base: {
    bloco: "base",
    titulo: "Base 2026 — construir a base",
    objetivo: "Sair do zero para uma base sólida de lógica, linguagens e ferramentas, seguindo a coluna Ordem de cada área sem pular pré-requisito.",
    passoAPasso: [
      "Comece por Lógica e Algoritmos e Estruturas de Dados; são pré-requisito do resto.",
      "Estude um tópico por vez, na ordem da área, e pratique antes de avançar.",
      "Alterne linguagem (Python/Java/JavaScript/TypeScript) com ferramenta (Git, terminal, SQL, HTTP).",
      "Registre Status e Confiança (0 = nunca vi, 10 = ensino pra alguém) ao fechar cada tópico.",
      "Volte aos tópicos com confiança baixa antes de abrir área nova.",
    ],
    erroComum: "Pular de linguagem em linguagem sem fechar a lógica, e só assistir/ler sem codar o exercício do tópico.",
    comoPraticar: "Sessão curta e repetível: revisar o tópico anterior em voz alta, estudar um tópico novo, resolver o exercício dele e anotar o erro mais importante do dia.",
  },
  faculdade: {
    bloco: "faculdade",
    titulo: "Faculdade 2027 — acompanhar as disciplinas",
    objetivo: "Cobrir as disciplinas do 3º e 4º período (e o adiantamento de Programação Web I) ligando cada uma à base já estudada, onde os subtópicos indicam referência cruzada.",
    passoAPasso: [
      "Organize por período e disciplina, não misturando tudo numa fila só.",
      "Antes de cada disciplina, revise a área correspondente da Base indicada nos subtópicos.",
      "Transforme cada tópico em resumo próprio + exercícios resolvidos na mão.",
      "Desenhe o que for visual: árvores, grafos, DER, diagramas UML e camadas de rede.",
      "Registre Status e Confiança por tópico e priorize o que estiver mais fraco perto da prova.",
    ],
    erroComum: "Estudar só pela leitura do material sem resolver exercício, e deixar a parte de desenhar/calcular (sub-rede, escalonamento, rotações) para a véspera.",
    comoPraticar: "Para cada tópico, feche com três coisas: explicar em voz alta sem olhar, um exercício resolvido e um erro comum anotado com suas palavras.",
  },
  tce: {
    bloco: "tce",
    titulo: "TCE-GO 2026 — estudar pelo peso da prova",
    objetivo: "Priorizar pelo peso indicado nas áreas do bloco: específicos de TI (peso 2) e as gerais de mais questões primeiro, sem abandonar legislação e discursiva.",
    passoAPasso: [
      "Ordene as áreas pelo peso/quantidade de questões indicado no nome de cada área.",
      "Em cada área, estude o tópico e resolva questões dele logo em seguida.",
      "Anote o motivo de cada erro (conteúdo, leitura ou troca de conceito) e revise por esse motivo.",
      "Aproveite as referências cruzadas dos subtópicos para reaproveitar Base e Faculdade.",
      "Treine a discursiva com esqueleto e tempo, e registre Status e Confiança por tópico.",
    ],
    erroComum: "Estudar só o que já sabe/gosta e deixar áreas de peso 2 ou legislação para depois, além de fazer questão sem revisar o erro.",
    comoPraticar: "Ciclo por área: tópico curto, bloco de questões, revisão dos erros no material do tópico e um resumo de diferenças (o que as alternativas trocam).",
  },
};

/** Explicação de uma área pelo nome exato dos data/*.json, ou null. */
export function explicacaoDaArea(area) {
  return EXPLICACOES_POR_AREA[area] ?? null;
}

/** Guia de um bloco ("base" | "faculdade" | "tce"), ou null. */
export function guiaDeEstudo(bloco) {
  return GUIAS_DE_ESTUDO[bloco] ?? null;
}

/** Nomes de todas as áreas explicadas, na ordem Base → Faculdade → TCE. */
export const AREAS_EXPLICADAS = Object.keys(EXPLICACOES_POR_AREA);

export const TOTAL_AREAS_EXPLICADAS = AREAS_EXPLICADAS.length;

export default { EXPLICACOES_POR_AREA, GUIAS_DE_ESTUDO, explicacaoDaArea, guiaDeEstudo };
