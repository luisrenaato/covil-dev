#!/usr/bin/env python3
"""
Gera data/exercicios.json: 3-4 exercícios específicos por tópico (151 tópicos).

Fonte: data/base-2026.json (89), data/faculdade-2027.json (28) e
data/tce-go-2026.json (34) — cada um com 3 linhas de cabeçalho e depois
linhas [área, ordem, tópico, o que estudar, vídeo, material, doc, nível,
prioridade, status, confiança, porquê]. Os IDs seguem js/dados.js:
`${bloco}-${i+1}`, com i = índice após slice(3), pulando linhas de resumo
(sem ordem numérica).

Como a especificidade é obtida (sem texto genérico só trocando o título):
1. Os subtópicos reais de "o que estudar" são extraídos e nomeados em cada
   exercício (sempre combinando 2-3 subtópicos distintos do próprio tópico).
2. Um banco de exemplos concretos por palavra-chave (EXEMPLOS) injeta valores,
   trechos de código, comandos, consultas e situações reais do assunto —
   ex.: busca binária usa a lista [3, 7, 11, 18, 24, 31, 42] procurando 24;
   sub-redes usa 192.168.10.0/26; JOIN usa tabelas pedido/cliente.
3. Os templates variam por bloco e por categoria de área: Base pede codar /
   executar comando / escrever query / montar requisição conforme a área;
   Faculdade pede problema teórico, cálculo, traço (trace) e desenho;
   TCE-GO pede questão estilo FCC (I/II/III + alternativas), caso prático de
   órgão público, pegadinha de troca de termos e mini-discursiva.
4. Dentro de cada tipo há variantes de redação alternadas pelo índice do
   tópico, e os valores de teste giram por listas fixas — regenerar é
   determinístico (mesma entrada, mesma saída).

Uso:  python3 scripts/gerar-exercicios.py   (a partir da raiz do repo)
"""
import json
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
BLOCOS = [
    ("base", "data/base-2026.json"),
    ("faculdade", "data/faculdade-2027.json"),
    ("tce", "data/tce-go-2026.json"),
]

# ---------------------------------------------------------------------------
# Exemplos concretos por palavra-chave: (gatilho no título/subtópicos, exemplo)
# O exemplo é uma situação/valores reais daquele assunto, citado no exercício.
# ---------------------------------------------------------------------------
EXEMPLOS = [
    ("pensamento computacional", "organizar a fila de atendimento de uma recepção: separar quem só entrega documento de quem precisa de análise, e escrever o passo a passo que qualquer atendente seguiria"),
    ("variáveis e tipos", "guardar idade=19 (inteiro), altura=1.72 (decimal), nome='Ana' (texto) e matriculado=True (booleano) e tentar somar idade + nome"),
    ("operadores", "avaliar na mão 2 + 3 * 4, 17 % 5, (idade >= 18) E (matriculado) e NÃO (nota < 6), dizendo a ordem em que cada parte é resolvida"),
    ("condicionais", "classificar uma nota: >= 7 aprovado, >= 5 recuperação, senão reprovado — testando justamente 7, 5 e 4.9"),
    ("laços de repetição", "somar os números de 1 a 100 com contador e acumulador, e depois parar no primeiro múltiplo de 17 usando break"),
    ("funções", "uma função media(a, b, c) que devolve a média, chamada com (7, 8, 9) e também sem um dos argumentos"),
    ("strings", "a palavra 'programação': pegar a primeira e a última letra, fatiar 'programa', e separar 'ana;bia;caio' pelo ';'"),
    ("vetores e matrizes", "as notas [7.5, 4.0, 9.0, 6.5] e uma matriz 3x3 de lugares de cinema (0 = livre, 1 = ocupado)"),
    ("recursividade", "fatorial(5) e Fibonacci(6), desenhando quem chama quem até o caso base"),
    ("complexidade", "procurar um nome numa lista de 1.000.000 de itens: varredura um a um (até 1.000.000 de passos) contra cortar a lista ao meio (cerca de 20 passos)"),
    ("busca binária", "a lista ordenada [3, 7, 11, 18, 24, 31, 42] procurando o 24, e depois procurando o 20 (que não existe)"),
    ("ordenação básica", "a lista [5, 2, 4, 1, 3] ordenada passo a passo, anotando cada troca/comparação"),
    ("ordenação eficiente", "a lista [8, 3, 7, 1, 9, 2] dividida ao meio (merge) e particionada em torno do pivô 7 (quick)"),
    ("resolução de problemas", "o enunciado 'dada uma lista, ache os dois números que somam 10' com a lista [2, 7, 11, 15] e o caso de borda lista vazia"),
    ("array / lista dinâmica", "uma lista de tarefas onde você insere no fim, insere na posição 0 e acessa o item de índice 500"),
    ("lista ligada", "vagões de trem ligados um ao outro: inserir um vagão entre o 2º e o 3º sem mover os demais"),
    ("pilha", "a sequência push(10), push(20), pop(), push(30), peek() e a checagem de '(()())' contra '(()'"),
    ("fila (queue)", "senhas de atendimento chegando 1, 2, 3 e sendo chamadas na ordem, mais um deque inserindo/removendo nas duas pontas"),
    ("hash / dicionário", "um cadastro nome -> telefone com as chaves 'ana', 'bia' e 'caio', incluindo duas chaves que caem no mesmo balde (colisão)"),
    ("conjunto (set)", "os inscritos de dois cursos, A={ana,bia,caio} e B={bia,duda}, e quem está nos dois / em pelo menos um"),
    ("árvore e bst", "inserir 50, 30, 70, 20, 40, 60, 80 numa BST e percorrer em pré, em e pós-ordem"),
    ("grafo", "cidades A-B-C-D com estradas A-B, A-C, B-D, C-D: sair de A e visitar tudo em largura (BFS) e em profundidade (DFS)"),
    ("heap", "uma fila de chamados com prioridades 5, 1, 8, 3 onde o menor número é atendido primeiro"),
    ("classe e objeto", "a classe Conta com saldo e os métodos depositar/sacar, instanciando conta1 e conta2 com saldos diferentes"),
    ("encapsulamento", "uma Conta cujo saldo só muda via depositar(valor) recusando valor negativo, em vez de saldo público alterável de fora"),
    ("herança", "Funcionario como classe-mãe e Gerente herdando dela, reaproveitando nome/salário e acrescentando bonus"),
    ("polimorfismo", "uma lista de Formas (Circulo, Quadrado, Triangulo) onde cada uma responde area() do seu jeito no mesmo laço"),
    ("abstração", "modelar Pagamento sem dizer como cada meio (pix, cartão, boleto) confirma, escondendo esse detalhe de quem chama pagar()"),
    ("interface x classe abstrata", "um Pato que precisa ser Voador e Nadador ao mesmo tempo, contra uma base Animal com comportamento comum já pronto"),
    ("composição x herança", "um Carro que TEM um Motor (composição) contra um CarroEletrico que É um Carro (herança)"),
    ("solid", "uma classe Relatorio que busca dados no banco, calcula totais, formata HTML e envia e-mail — quatro motivos para mudar"),
    ("fundamentos", "ler nome e nota com input, mostrar 'Ana tirou 8.5' com f-string e perceber o que quebra se a indentação sair do lugar"),
    ("condicionais e laços", "imprimir os pares de 0 a 20 com for/range e parar no 14 com break; reescrever o mesmo com while"),
    ("listas, tuplas, dicionários", "preços = {'arroz': 25, 'feijão': 8} e notas = [7, 8, 9]: fatiar notas[1:], somar os preços e gerar os quadrados com comprehension"),
    ("funções e módulos", "def soma(*nums) aceitando 2 ou 5 números, importando math para raiz quadrada e isolando tudo num venv"),
    ("arquivos e exceções", "ler um CSV de alunos linha a linha com open/with e tratar o arquivo que não existe sem o programa morrer"),
    ("poo em python", "class Aluno com __init__(nome, nota), __str__ legível e uma subclasse Bolsista que herda e ajusta a mensalidade"),
    ("além do básico", "um gerador que produz os quadrados um a um sem montar a lista inteira, e um decorador que mede o tempo da função"),
    ("fundamentos e jvm", "escrever Ola.java com main, compilar para .class e rodar na JVM, lendo um inteiro com Scanner"),
    ("controle e vetores", "um array int[] notas = {7, 4, 9, 6} percorrido com for clássico e for-each, e um switch de dia da semana"),
    ("poo em java", "class Conta com construtor, this.saldo, um campo static de total de contas e Gerente extends Funcionario sobrescrevendo bonus()"),
    ("strings e wrappers", "String a = new String('oi'), b = 'oi': comparar a == b contra a.equals(b), e Integer x = 10 com autoboxing"),
    ("collections", "List<String> nomes, Set<Integer> sem repetidos e Map<String,Integer> de contagem, iterando com Iterator e generics <T>"),
    ("exceções", "dividir por zero dentro de try/catch/finally e lançar uma exceção própria SaldoInsuficiente com throw"),
    ("java moderno", "filtrar uma lista de preços com Stream (filter/map), tratar um Optional vazio e declarar record Ponto(int x, int y)"),
    ("fundamentos", "comparar 0 == '' , 0 === '', '' e '0' em contexto booleano (truthy/falsy) e montar `Olá, ${nome}` com template string"),
    ("condicionais e laços", "percorrer ['a','b','c'] com for...of (valores) e um objeto {x:1,y:2} com for...in (chaves), notando a diferença"),
    ("funções", "reescrever function dobro(n){return n*2} como arrow, com parâmetro padrão e uma soma(...nums) usando rest"),
    ("escopo e closures", "um contador criarContador() que devolve uma função lembrando do valor entre chamadas: 1, 2, 3..."),
    ("arrays e métodos", "preços [10, 25, 40, 5]: map para dobrar, filter acima de 20, reduce para somar e find do primeiro acima de 30"),
    ("objetos", "const aluno = {nome:'Ana', nota:8, aprovar(){...}} com destructuring const {nome, nota} = aluno e JSON.stringify(aluno)"),
    ("classes e protótipos", "class Animal { falar(){} } e class Cachorro extends Animal, comparando com o extends de Java"),
    ("dom e eventos", "um botão #salvar que, no clique, lê um input, muda o textContent de um <p> e alterna uma classe com classList"),
    ("módulos", "separar util.js exportando soma() e main.js importando com type=module, sem variável global vazando"),
    ("callbacks e promises", "uma Promise que resolve após 1s com 'pronto', encadeando dois then e caindo no catch quando rejeita"),
    ("async/await e fetch", "buscar https://api.exemplo.com/alunos/1 com await fetch, checar response.ok e tratar um 404 no catch"),
    ("node.js", "rodar node soma.js no terminal lendo process.argv e declarar a dependência no package.json via npm"),
    ("por que typescript", "somar preco + '10' em JS (vira texto) contra o mesmo código em TS, onde o editor acusa antes de rodar"),
    ("tipos básicos", "let id: string | number, uma lista number[] e a diferença entre any (desliga a checagem) e unknown (obriga a checar)"),
    ("interfaces e type", "interface Aluno { nome: string; nota?: number; readonly matricula: string } e o mesmo como type alias"),
    ("funções e classes tipadas", "function media(notas: number[]): number e class Conta { private saldo: number }, com um generics <T> simples"),
    ("conceitos", "alterar um arquivo e acompanhar onde ele está: working tree -> staging (add) -> commit (foto) -> HEAD apontando para ele"),
    ("fluxo básico", "git init, criar README.md e .gitignore com node_modules/, git status/add/commit e ler o git log/diff"),
    ("github", "conectar o remote, git push/pull, abrir uma issue descrevendo um bug e deixar o README apresentando o projeto"),
    ("branches e merge", "criar branch feature-login, alterar a mesma linha que a main alterou e resolver o conflito de merge na mão"),
    ("colaboração", "fazer fork, branch, commit com mensagem clara e abrir um pull request pedindo code review"),
    ("desfazer sem medo", "descartar alteração não commitada (restore), desfazer o último commit mantendo o código (reset --soft) e reverter um commit já publicado (revert)"),
    ("primeiros passos", "descobrir onde você está (pwd), listar (ls), entrar em ~/projetos/app com caminho relativo e voltar com cd .."),
    ("arquivos e pastas", "mkdir backup, cp *.txt backup/, cat log.txt | grep erro > erros.txt e acrescentar com >> sem apagar o anterior"),
    ("permissões e processos", "chmod +x script.sh, ler -rwxr-xr-- (dono/grupo/outros), achar um processo com ps e encerrá-lo com kill"),
    ("shell script", "um script backup.sh com variável PASTA, um for sobre *.txt e if para só copiar o que mudou, tornado executável"),
    ("modelo relacional", "tabelas cliente(id, nome) e pedido(id, cliente_id, valor): um cliente com vários pedidos (1:N) e aluno/disciplina exigindo tabela de junção (N:N)"),
    ("select essencial", "SELECT nome, nota FROM aluno WHERE nota >= 7 AND nome LIKE 'A%' ORDER BY nota DESC LIMIT 5, e o que NULL faz numa comparação"),
    ("criar e alterar dados", "CREATE TABLE aluno(id, nome, nota) com chave primária, INSERT de 3 linhas, UPDATE de uma nota e DELETE com WHERE (e o perigo sem WHERE)"),
    ("joins", "pedido JOIN cliente ON pedido.cliente_id = cliente.id para listar nome + valor, e o LEFT JOIN mostrando cliente sem nenhum pedido"),
    ("agregação", "SELECT turma, COUNT(*), AVG(nota) FROM aluno GROUP BY turma HAVING AVG(nota) >= 7"),
    ("normalização e índices", "uma tabela pedido com nome/telefone do cliente repetidos em toda linha (redundância) contra separar cliente e pedido e indexar cliente_id"),
    ("como a web funciona", "digitar um endereço no navegador: DNS traduz o nome, o navegador pede a página e monta HTML/CSS/JS da resposta"),
    ("http na prática", "GET /alunos/1 -> 200, POST /alunos -> 201, GET /alunos/999 -> 404 e um POST inválido -> 400, olhando headers e body"),
    ("rest e json", "rotas GET/POST /produtos e GET/PUT/DELETE /produtos/7 devolvendo JSON, testadas no Postman/Insomnia antes de codar o front"),
    ("redes (base)", "um servidor ouvindo na porta 3000 do IP 192.168.0.10: quem chega pelo IP, quem separa os serviços é a porta; vídeo ao vivo tolera perda (UDP), arquivo não (TCP)"),
    ("depurar de verdade", "um TypeError: cannot read properties of undefined com stack trace apontando a linha — reproduzir, isolar e pôr breakpoint no VS Code"),
    ("erros e exceções", "validar a entrada e falhar cedo com mensagem clara ('nota deve estar entre 0 e 10') em vez de deixar quebrar três funções depois"),
    ("testes automatizados", "testar media([7,8,9]) === 8 (caso feliz) e media([]) (caso de borda) no formato arrange/act/assert com Jest"),
    ("tdd", "escrever primeiro o teste falhando de desconto(100, 10) === 90 (vermelho), implementar o mínimo (verde) e refatorar"),
    ("código limpo", "renomear x, tmp e proc() para precoTotal, alunosAprovados e calcularMedia(), quebrando uma função de 80 linhas em três"),
    ("refatoração", "extrair o cálculo repetido de desconto em dois lugares para uma função só, com os testes rodando antes e depois"),
    ("java x javascript x python", "o mesmo 'somar dois números e imprimir' nas três linguagens, comparando tipagem, compilação e sintaxe em 30 segundos"),
    ("entrevista técnica", "resolver 'ache o par que soma 10' falando o raciocínio em voz alta, da força bruta O(n²) até a versão com hash O(n)"),
    ("conjuntos, relações e funções", "A={1,2,3,4}, B={3,4,5}: A∪B, A∩B, A×B; a relação 'x divide y' em {1,2,4} e f(x)=2x de ℤ em ℤ (injetora? sobrejetora?)"),
    ("lógica proposicional", "a tabela-verdade de (p → q) ∧ p e a negação de '∀x, P(x)' virando '∃x, ¬P(x)'"),
    ("combinatória", "senhas de 4 dígitos distintos, escolher 3 alunos de 10 para uma comissão (combinação) contra pódio de 3 entre 10 (arranjo), e provar por indução que 1+2+...+n = n(n+1)/2"),
    ("grafos teóricos", "um grafo com vértices A,B,C,D,E e arestas AB, BC, CD, DA, AC: graus, um ciclo, se é conexo e se é bipartido"),
    ("listas, pilha e fila", "inserir/remover no início, meio e fim de lista encadeada, pilha e fila, anotando o custo de cada operação"),
    ("árvores, bst e hash", "inserir 50,30,70,20,40 numa BST, remover o 30 e espalhar as chaves 10, 21, 32 numa tabela hash de tamanho 11"),
    ("classes, objetos e encapsulamento", "class Conta com saldo privado, depositar() validando valor e getSaldo() — sem setter livre que fure a regra"),
    ("herança, polimorfismo e interfaces", "Forma abstrata com area(), Circulo/Quadrado sobrescrevendo, e um contrato Desenhavel implementado à parte"),
    ("ciclo de vida e métodos ágeis", "um sistema de matrícula com prazo fixo e escopo fechado (cascata?) contra um app cujo requisito muda toda semana (Scrum/Kanban?)"),
    ("engenharia de requisitos", "'o sistema deve ser rápido' reescrito como requisito não funcional mensurável e a história 'como aluno, quero ver minha nota para...' com critério de aceite"),
    ("uml essencial", "desenhar classes Aluno/Turma/Disciplina com multiplicidades, um caso de uso 'lançar nota' e a sequência dessa operação"),
    ("usabilidade e heurísticas", "uma tela que apaga o formulário sem confirmar nem permitir desfazer, avaliada heurística por heurística (Nielsen)"),
    ("prototipação e acessibilidade", "um protótipo de papel do fluxo de login contra o de alta fidelidade, checando contraste, foco visível e leitor de tela (WCAG)"),
    ("árvores balanceadas", "inserir 10, 20, 30 numa AVL (rotação simples), 30, 10, 20 (rotação dupla) e montar um heap máximo de [4, 9, 2, 7]"),
    ("hashing, colisões", "inserir chaves que colidem com encadeamento contra endereçamento aberto, fator de carga 0,7, e quicksort no pior caso (lista já ordenada)"),
    ("grafos: bfs, dfs e dijkstra", "o grafo A-B(2), A-C(5), B-C(1), B-D(4), C-D(1): BFS, DFS e o caminho mínimo de A até D por Dijkstra"),
    ("mer/der", "modelar biblioteca: Livro, Exemplar, Leitor e Empréstimo, com cardinalidades e do conceitual ao físico"),
    ("modelo relacional e normalização", "a relação Pedido(id, cliente, telefone, produto1, produto2) quebrando 1FN/2FN/3FN até normalizar, e σ/π/⋈ em álgebra relacional"),
    ("processos, threads e escalonamento", "processos P1(burst 8), P2(4), P3(2) chegando juntos: tempo de espera médio em FCFS, SJF e round-robin com quantum 2"),
    ("memória virtual", "um acesso a página fora da RAM gerando page fault, TLB acertando/erando e substituição FIFO contra LRU na sequência 1,2,3,1,4,2"),
    ("deadlock", "dois processos segurando um recurso e esperando o do outro (espera circular) e as quatro condições para isso acontecer"),
    ("coleções, generics e exceções", "ordenar alunos por nota com Comparator, iterar removendo com Iterator sem ConcurrentModificationException e lançar exceção própria"),
    ("threads e jdbc", "duas threads incrementando o mesmo contador (condição de corrida) e um CRUD com PreparedStatement evitando SQL injection"),
    ("modelos osi e tcp/ip", "seguir um clique no navegador camada a camada: aplicação (HTTP), transporte (TCP), rede (IP), enlace e física, com o encapsulamento"),
    ("endereçamento ip", "a rede 192.168.10.0/26: quantos hosts cabem, qual é o broadcast e em que sub-rede cai o IP 192.168.10.70"),
    ("tcp x udp, dns", "o handshake SYN/SYN-ACK/ACK antes dos dados, a consulta DNS que traduz o nome e o DHCP entregando IP/máscara/gateway"),
    ("html semântico", "trocar <div class='topo'> por <header>/<nav>/<main>/<footer> e um formulário com label, required e type=email validando no navegador"),
    ("css: layout", "um layout com header, menu lateral e conteúdo em grid, cards em flexbox e media query empilhando tudo no celular (mobile-first)"),
    ("interpretação e redação oficial", "um trecho em que 'banco' muda de sentido pelo contexto (denotação x conotação) e reescrever um recado informal como ofício impessoal"),
    ("ortografia, crase", "'Vou a escola' contra 'Vou à escola', 'a partir de' sem crase e a vírgula mudando o sentido de 'não espere, execute'"),
    ("morfossintaxe", "reescrever 'O relatório foi entregue pelo servidor ao gestor' na voz ativa mantendo o sentido e corrigir 'fazem dois anos' / 'haviam muitos processos'"),
    ("números, frações", "MMC e MDC de 24 e 36, simplificar 18/24 e decidir rápido qual é maior: 5/6 ou 7/8"),
    ("razões, proporções", "um desconto de 20% seguido de acréscimo de 20% sobre R$ 100 (não volta a 100) e regra de três composta: 3 servidores analisam 60 processos em 5 dias"),
    ("raciocínio lógico", "a sequência 2, 6, 12, 20, 30,... (diferenças crescentes) e 'se todo A é B e nenhum B é C, o que dizer de A e C?'"),
    ("cf/88", "quem fiscaliza as contas de um município: controle externo do Tribunal de Contas contra o controle interno do próprio órgão (arts. 70-75 da CF/88)"),
    ("lei orgânica e regimento", "um processo de julgamento de contas tramitando: competência/jurisdição na Lei Est. 16.168/2007 e Plenário x Câmaras no Regimento Interno (Res. 22/2008)"),
    ("plano de cargos", "a diferença entre o cargo (Plano de Cargos, Lei Est. 15.122/2005), o regime do servidor (Lei Est. 20.756/2020) e a conduta esperada (Código de Ética)"),
    ("ciclo de vida, ágil e requisitos", "Scrum (papéis/eventos/artefatos) contra Kanban (fluxo/WIP) num órgão que recebe demandas imprevisíveis, e critério de aceite de uma história"),
    ("arquitetura, uml, padrões", "monólito em camadas contra microsserviços para um sistema de protocolo, SOLID/DRY/KISS e teste unitário x integração x carga"),
    ("algoritmos, ed, poo e linguagens", "escolher estrutura (lista/hash/árvore) para buscar por matrícula, POO x funcional e onde Java, JS/Node, React, Python e TS entram"),
    ("apis e integração", "REST com JSON e OpenAPI/Swagger contra GraphQL pedindo só os campos necessários, WebSocket para tempo real e OAuth 2.0/OIDC/JWT na autenticação"),
    ("web front-end e git", "HTML5 semântico + CSS3 responsivo + TypeScript no navegador, com Git e empacotamento das dependências"),
    ("llms, contexto", "pedir a um assistente de IA uma função com contexto (arquivos, testes, restrições), revisar o código gerado e caçar uma alucinação (API que não existe)"),
    ("rag, mcp, skills", "responder sobre documentos internos com RAG (embeddings + busca vetorial) contra deixar o modelo responder de memória, e MCP/tool use chamando ferramentas"),
    ("ci/cd, pipelines", "um pipeline commit -> build -> testes -> homologação -> produção, IaC versionada e observabilidade com métricas, logs e traces"),
    ("git avançado, docker", "Git Flow contra trunk-based, imagem Docker/Compose subindo app+banco e Kubernetes escalando réplicas, com CI no Actions/GitLab CI/Jenkins"),
    ("modelagem, sql e transações", "MER normalizado, SQL com JOIN/GROUP BY, transação ACID de transferência entre contas e índice acelerando a consulta (PostgreSQL/Oracle)"),
    ("nosql, vetores", "documento (MongoDB) para catálogo flexível, chave-valor (Redis) para cache, grafo para relacionamentos, vetorial para busca semântica, com replicação/backup/HA"),
    ("machine learning", "classificar e-mails como spam (supervisionado), agrupar perfis sem rótulo (não supervisionado) e um agente aprendendo por recompensa (reforço)"),
    ("prompts, rag, automação", "engenharia de prompt/contexto com exemplos, RAG sobre base própria, estatística descritiva e Big Data nos 3Vs (volume, velocidade, variedade)"),
    ("ética, governança de ia", "um modelo que nega benefício sem explicar: explicabilidade, IA responsável, LGPD aplicada e a Estratégia Brasileira de IA"),
    ("fundamentos, iam e criptografia", "confidencialidade/integridade/disponibilidade/autenticidade/não repúdio num login com certificado ICP e assinatura digital; simétrica (mesma chave) x assimétrica (par de chaves)"),
    ("owasp, devsecops", "OWASP Top 10:2025 (injeção, quebra de acesso), DevSecOps no pipeline, backup/DR contra ransomware e Zero Trust ('nunca confie, sempre verifique')"),
    ("sistemas operacionais e administração", "administrar Windows/Linux: processos, memória, arquivos, shell/PowerShell, AD/LDAP, virtualização contra containers"),
    ("redes: tcp/ip e protocolos", "para que servem DNS, DHCP, HTTP/2, HTTP/3, HTTPS, SMTP, FTP, SSH e VPN, e onde entram proxy, balanceamento e firewall"),
    ("computação em nuvem", "IaaS x PaaS x SaaS para hospedar um sistema, serverless por evento, escalabilidade/HA e nuvem híbrida com monitoramento"),
    ("cobit 2019, itil v4", "incidente x problema x mudança no ITIL v4, governança no COBIT 2019 e a direção de TI na ISO/IEC 38500:2024"),
    ("projetos e contratações", "PMBOK 8ª edição e ágil em projetos públicos, contratação de TIC pela Lei 14.133/2021, Governo Digital (Lei 14.129/2021) e ENGD 2024-2027"),
    ("lgpd e marco civil", "coletar só o necessário (minimização), privacy by design/default, anonimização x pseudonimização e neutralidade/guarda de registros no Marco Civil"),
    ("normativos de ti do tce-go", "segurança em contratações de TIC, certificação digital, Lei Complementar estadual 205/2025 e os normativos do TCE-GO (CETI, governança, segurança, PDTI) do edital"),
    ("leitura técnica em inglês", "ler a documentação de uma API em inglês pegando ideia principal, parâmetros obrigatórios e o significado de deprecated/rate limit"),
    ("estudo de caso", "um órgão com sistema lento, dados pessoais expostos e sem governança: identificar o problema e propor solução com arquitetura, segurança, LGPD e governança em redação oficial"),
]

# Cenários de aplicação por categoria (projeto/prova/órgão fictícios, sem dados pessoais)
CENARIOS = {
    "codigo": [
        "um programa de treino que cadastra alunos e notas",
        "um controle simples de estoque de uma papelaria fictícia",
        "um placar de jogo que guarda nomes e pontos",
        "uma lista de tarefas com prioridade e prazo",
    ],
    "dados": [
        "o banco fictício de uma biblioteca com leitores, livros e empréstimos",
        "o banco fictício de uma loja com clientes, produtos e pedidos",
        "o banco fictício de uma escola com alunos, turmas e notas",
    ],
    "ferramentas": [
        "um repositório de treino com README e dois arquivos de código",
        "uma pasta de projeto bagunçada que você precisa organizar e versionar",
        "o computador de estudos, com scripts e backups para automatizar",
    ],
    "web": [
        "uma página fictícia de cadastro que consome uma API de alunos",
        "um catálogo fictício de produtos carregado via requisições HTTP",
        "uma tela fictícia de login que valida e mostra erro sem recarregar",
    ],
    "qualidade": [
        "uma função de cálculo de desconto que vive dando resultado errado",
        "um módulo de médias usado por três telas diferentes",
        "uma entrevista técnica simulada, explicando em voz alta",
    ],
    "faculdade": [
        "a prova da disciplina, sem consulta, com o tempo contado",
        "uma lista de exercícios valendo ponto, resolvida à mão",
        "um trabalho em grupo em que você explica a sua parte para a turma",
    ],
    "tce": [
        "um órgão público fictício que precisa modernizar um sistema interno",
        "uma auditoria fictícia de TI avaliando um sistema de protocolo",
        "um setor fictício de TI com fila de demandas e prazo de entrega",
    ],
    "gerais": [
        "a prova objetiva, com o relógio correndo e 5 alternativas por questão",
        "um texto oficial fictício que precisa ser interpretado sem achismo",
        "uma questão de prova anterior no mesmo estilo, refeita cronometrada",
    ],
}

VALORES_TESTE = [
    "[4, -1, 0, 7, 7]", "[10, 20, 30]", "[] (vazio)", "[5]",
    "[3, 3, 3, 9, 1]", "['ana', 'bia', 'ana']",
]

# ---------------------------------------------------------------------------
# Leitura dos tópicos (mesma lógica de js/dados.js)
# ---------------------------------------------------------------------------
def carregar_topicos():
    topicos = []
    for bloco, arquivo in BLOCOS:
        dados = json.loads((RAIZ / arquivo).read_text(encoding="utf-8"))
        for i, linha in enumerate(dados["linhas"][3:]):
            area, ordem, titulo, estudar = (list(linha) + [None] * 4)[:4]
            # Ignora linhas de resumo (sem ordem numérica), como em dados.js:
            # Number(ordem) é NaN para texto/None. Atenção: em JS Number(None)
            # não existe — célula vazia vira null e Number(null) === 0, mas as
            # linhas de resumo têm título numérico (0), então o corte prático
            # é ordem não numérica OU título não textual.
            try:
                float(ordem)
            except (TypeError, ValueError):
                continue
            if not isinstance(titulo, str) or not titulo.strip():
                continue
            topicos.append({
                "id": f"{bloco}-{i + 1}",
                "bloco": bloco,
                "area": str(area or ""),
                "titulo": titulo.strip(),
                "estudar": str(estudar or ""),
            })
    return topicos


def subtópicos(estudar):
    """Extrai os subtópicos reais de 'o que estudar', sem a referência cruzada."""
    texto = re.split(r"\.\s*Ver também\b.*$", estudar.strip())[0]
    partes = []
    for parte in _dividir_fora_de_parenteses(texto):
        parte = parte.strip().strip(".")
        if len(parte) >= 3 and parte.lower() not in [p.lower() for p in partes]:
            partes.append(parte)
    # Tópicos com poucos subtópicos: quebra a parte mais longa em " e "
    # para os exercícios não citarem o mesmo subtópico duas vezes.
    while 1 < len(partes) < 4:
        maior = max(range(len(partes)), key=lambda i: len(partes[i]))
        if " e " not in partes[maior]:
            break
        esquerda, direita = partes[maior].split(" e ", 1)
        partes[maior:maior + 1] = [esquerda.strip(), direita.strip()]
    return partes or [estudar.strip()]


def _dividir_fora_de_parenteses(texto):
    """Divide em ';' e ',' sem quebrar listas dentro de parênteses."""
    partes, atual, profundidade = [], "", 0
    for ch in texto:
        if ch == "(":
            profundidade += 1
        elif ch == ")":
            profundidade = max(0, profundidade - 1)
        if ch in ";," and profundidade == 0:
            partes.append(atual)
            atual = ""
        else:
            atual += ch
    partes.append(atual)
    return partes


def encaixar(texto):
    """Minúscula inicial para embutir no meio da frase (preserva siglas)."""
    if len(texto) > 1 and texto[0].isupper() and texto[1].islower():
        return texto[0].lower() + texto[1:]
    return texto


def frase(texto):
    texto = texto.strip()
    return texto[0].upper() + texto[1:] + ("" if texto.endswith((".", "?", "!")) else ".")


def em(cenario):
    for art, contr in (("o ", "no "), ("a ", "na "), ("um ", "num "), ("uma ", "numa ")):
        if cenario.startswith(art):
            return contr + cenario[len(art):]
    return "em " + cenario


def de(cenario):
    for art, contr in (("o ", "do "), ("a ", "da ")):
        if cenario.startswith(art):
            return contr + cenario[len(art):]
    return "de " + cenario


def categoria(topico):
    area = topico["area"].lower()
    if topico["bloco"] == "faculdade":
        return "faculdade"
    if topico["bloco"] == "tce":
        return "gerais" if area.startswith("gerais") else "tce"
    if "sql" in area or "banco" in area:
        return "dados"
    if "git" in area or "terminal" in area or "linux" in area:
        return "ferramentas"
    if "http" in area or "api" in area:
        return "web"
    if "teste" in area or "depura" in area or "boas práticas" in area:
        return "qualidade"
    return "codigo"


# Verbo de ação do 1º exercício, conforme a categoria da área.
ACAO = {
    "codigo": ("Codar e testar", "Implemente do zero, sem copiar de tutorial"),
    "dados": ("Escrever e executar", "Escreva e execute de verdade num banco de treino"),
    "ferramentas": ("Executar de verdade", "Execute de verdade, num repositório/pasta de treino"),
    "web": ("Montar e testar", "Monte e teste de verdade (navegador, Postman/Insomnia ou fetch)"),
    "qualidade": ("Aplicar e medir", "Aplique num código seu de treino e meça o antes/depois"),
}


def par(subs, a, b):
    """Dois subtópicos distintos (índices circulares), já encaixados na frase."""
    s1 = subs[a % len(subs)]
    s2 = subs[b % len(subs)]
    if s2 == s1 and len(subs) > 1:
        s2 = subs[(b + 1) % len(subs)]
    return f"\u201c{s1}\u201d", f"\u201c{s2}\u201d"


def exercicios_base(t, subs, exemplo, idx):
    cat = categoria(t)
    tipo_acao, verbo = ACAO[cat]
    cenario = CENARIOS[cat][idx % len(CENARIOS[cat])]
    valor = VALORES_TESTE[idx % len(VALORES_TESTE)]
    s1, s2 = par(subs, 0, 1)
    s3, s4 = par(subs, 1, 2)
    s5, s6 = par(subs, 2, -1)
    variantes = idx % 3
    if variantes == 0:
        texto1 = (f"{verbo}: {exemplo}. No caminho, use de propósito {s1} e {s2} "
                  f"— e teste também com {valor} ou o equivalente disso no seu caso.")
    elif variantes == 1:
        texto1 = (f"Partindo {de(cenario)}, resolva isto: {exemplo}. "
                  f"A solução tem que passar por {s1} e por {s2}, sem pular nenhum dos dois.")
    else:
        texto1 = (f"Sem olhar material: {exemplo}. "
                  f"Se travar, o mapa é {s1} primeiro, {s2} depois — nessa ordem.")
    return [
        {
            "tipo": tipo_acao,
            "texto": texto1,
            "dica": f"Comece pelo caso concreto e só depois generalize; {s1} é a peça que destrava o resto.",
            "gabarito": (f"Está certo se o caso concreto sai como esperado, o caso de borda não quebra "
                         f"e você aponta onde {s1} e {s2} entraram. Se só funciona no exemplo feliz, ainda não fechou."),
        },
        {
            "tipo": "Quebrar de propósito",
            "texto": (f"Pegue a solução anterior ({exemplo}) e quebre de propósito: remova ou inverta "
                      f"a parte de {s3}. Antes de rodar, escreva o que você prevê que acontece; "
                      f"rode, compare com a previsão e conserte explicando o papel de {s4}."),
            "dica": "Prever antes de rodar é o exercício; se rodar primeiro, você só está lendo a resposta.",
            "gabarito": (f"A quebra tem que produzir um erro ou resultado errado ligado a {s3} — "
                         f"se nada muda, você quebrou a peça errada. O conserto certo restaura {s4} sem gambiarra."),
        },
        {
            "tipo": "Teach-back",
            "texto": (f"Explique {encaixar(t['titulo'])} em voz alta, em até 2 minutos, como se fosse para "
                      f"um colega que nunca viu: use o caso \"{exemplo}\" e contraste {s5} com {s6}. "
                      f"Sem consultar nada durante a explicação."),
            "dica": f"Se a explicação não couber num exemplo concreto, volte ao caso e troque a definição por ele.",
            "gabarito": (f"Passou se o colega imaginário conseguiria repetir o caso sozinho e dizer a "
                         f"diferença entre {s5} e {s6}. Travar num dos dois = é esse o subtópico para revisar."),
        },
        {
            "tipo": "Aplicar em cenário",
            "texto": (f"Aplique {encaixar(t['titulo'])} {em(cenario)}: adapte o caso \"{exemplo}\" para esse "
                      f"contexto usando {s1} e {s3}, e anote uma decisão que você tomou e por quê."),
            "dica": "Mude os nomes e os dados, não a estrutura: o que se transfere é o raciocínio, não o exemplo.",
            "gabarito": (f"Vale se a adaptação usa {s1} e {s3} de verdade (não só cita) e a decisão anotada "
                         f"tem um porquê ligado ao cenário, não um 'porque sim'."),
        },
    ]


def exercicios_faculdade(t, subs, exemplo, idx):
    cenario = CENARIOS["faculdade"][idx % len(CENARIOS["faculdade"])]
    s1, s2 = par(subs, 0, 1)
    s3, s4 = par(subs, 1, 2)
    s5, s6 = par(subs, 2, -1)
    return [
        {
            "tipo": "Problema teórico",
            "texto": (f"Resolva à mão ({cenario}): {exemplo}. "
                      f"Justifique cada passo nomeando onde entram {s1} e {s2} — resposta sem justificativa não conta."),
            "dica": f"Escreva primeiro o que {s1} garante; o resto da resolução pendura nisso.",
            "gabarito": (f"Correto se o resultado do caso concreto confere e a justificativa usa {s1} e {s2} "
                         f"pelo nome. Resultado certo com justificativa vaga = meia questão na prova."),
        },
        {
            "tipo": "Traço passo a passo",
            "texto": (f"Faça o traço completo, em tabela, de: {exemplo}. "
                      f"Uma linha por passo, mostrando o estado depois de aplicar {s3}; "
                      f"circule o passo em que {s4} decide o resultado."),
            "dica": "Não pule passo 'óbvio': é justamente nele que a prova esconde a pegadinha.",
            "gabarito": (f"O traço fecha se cada linha segue da anterior por uma regra de {s3} e o passo "
                         f"circulado é mesmo onde {s4} muda o rumo. Se você não sabe qual é, refaça devagar."),
        },
        {
            "tipo": "Contraexemplo",
            "texto": (f"Ache um contraexemplo: um caso em que aplicar {s5} do jeito ingênuo falha, "
                      f"partindo de \"{exemplo}\" e mudando o mínimo possível. "
                      f"Explique qual condição de {s6} foi violada."),
            "dica": "Contraexemplo bom é pequeno: mude um valor, um sinal ou uma ordem — não o problema inteiro.",
            "gabarito": (f"Vale se o caso modificado realmente quebra e a explicação aponta a condição de "
                         f"{s6} violada. Se 'quebra' só porque você mudou a regra do jogo, não é contraexemplo."),
        },
        {
            "tipo": "Teach-back de prova",
            "texto": (f"Responda como questão discursiva curta (5-8 linhas), sem consulta: "
                      f"o que é {encaixar(t['titulo'])}, usando \"{exemplo}\" como ilustração e "
                      f"contrastando {s1} com {s3}."),
            "dica": "Estrutura que pontua: definição em 1 linha, exemplo concreto, contraste, conclusão.",
            "gabarito": (f"Nota cheia se as 5-8 linhas têm definição, o exemplo resolvido e o contraste "
                         f"{s1} x {s3} explícito. Só definição decorada, sem exemplo, é resposta de recuperação."),
        },
    ]


def exercicios_tce(t, subs, exemplo, idx):
    cat = categoria(t)
    cenario = CENARIOS[cat][idx % len(CENARIOS[cat])]
    s1, s2 = par(subs, 0, 1)
    s3, s4 = par(subs, 1, 2)
    s5, s6 = par(subs, 2, -1)
    if t["id"] == "tce-34":
        return [
            {
                "tipo": "Estudo de caso completo",
                "texto": (f"Cronometrado, como na prova: {exemplo}. Escreva a resposta completa com "
                          f"{s1} e {s2} tratados pelo nome, em redação oficial e impessoal."),
                "dica": "Antes de escrever, liste problema → causas → solução → fundamento; a redação só veste esse esqueleto.",
                "gabarito": ("Fecha se cada problema do caso tem solução correspondente e fundamentada "
                             "(arquitetura, segurança, LGPD, governança) — solução genérica sem amarrar no caso não pontua."),
            },
            {
                "tipo": "Esqueleto de resposta",
                "texto": (f"Só o esqueleto, em tópicos, de uma resposta para: {exemplo}. "
                          f"Marque onde entram {s3} e {s4} e quanto tempo cada parte leva no relógio da prova."),
                "dica": "Quem monta o esqueleto primeiro não fica sem conclusão por falta de tempo.",
                "gabarito": f"Vale se o esqueleto cobre {s3} e {s4} e reserva tempo para a conclusão; tópico sem tempo é tópico que some na prova.",
            },
            {
                "tipo": "Pegadinha de termos",
                "texto": (f"Liste 3 trocas de termos que a banca poderia fazer neste tema para derrubar você "
                          f"(ex.: confundir {s5} com {s6}) e escreva, em 1 linha cada, como distinguir."),
                "dica": "A FCC troca o termo e mantém a frase bonita; quem só reconhece o 'jeitão' da frase cai.",
                "gabarito": f"Cada distinção tem que funcionar sozinha, sem o resto da frase: se {s5} e {s6} continuam parecendo a mesma coisa, a linha não serve.",
            },
            {
                "tipo": "Teach-back",
                "texto": (f"Explique em voz alta, em até 2 minutos e sem consultar, como você atacaria "
                          f"\"{exemplo}\" — da leitura do caso até a conclusão, citando {s1} e {s3}."),
                "dica": "Se a explicação oral não tem ordem (problema → solução → fundamento), a escrita também não vai ter.",
                "gabarito": f"Passou se a fala segue a ordem do esqueleto e {s1} e {s3} aparecem como solução de um problema nomeado, não como enfeite.",
            },
        ]
    return [
        {
            "tipo": "Questão estilo FCC",
            "texto": (f"Monte e responda uma questão estilo FCC sobre {encaixar(t['titulo'])}: três afirmações "
                      f"(I, II e III) a partir de \"{exemplo}\" — duas verdadeiras e uma falsa, "
                      f"falsa só por trocar um termo de {s1} — com alternativas A-E combinando I/II/III. "
                      f"Responda antes de conferir o gabarito que você mesmo montou."),
            "dica": f"A afirmação falsa boa é a que quase passa: troque o termo-chave de {s1}, não a frase inteira.",
            "gabarito": (f"Você acertou se marcou a alternativa sem a afirmação adulterada e sabe dizer qual "
                         f"termo foi trocado e qual seria o certo em {s1}. Montar a questão já é metade do treino."),
        },
        {
            "tipo": "Caso prático",
            "texto": (f"{em(cenario).capitalize()}, aplique {encaixar(t['titulo'])}: {exemplo}. "
                      f"Decida o que fazer usando {s3} e {s4}, e anote o que mudaria se {s4} fosse ignorado."),
            "dica": "Caso prático de concurso sempre tem um detalhe que muda a resposta; ache o detalhe antes de responder.",
            "gabarito": (f"Vale se a decisão usa {s3} e {s4} pelo nome e o 'se ignorasse' mostra uma consequência "
                         f"concreta no caso, não um prejuízo genérico."),
        },
        {
            "tipo": "Pegadinha de termos",
            "texto": (f"Escreva duas frases quase iguais sobre {encaixar(t['titulo'])}: uma certa e uma errada "
                      f"só pela troca entre {s5} e {s6}, no espírito de \"{exemplo}\". "
                      f"Depois explique, em 1 linha, o que denuncia a errada."),
            "dica": "Se as duas frases forem obviamente diferentes, a pegadinha está fraca demais para treinar.",
            "gabarito": f"A explicação tem que apontar a diferença entre {s5} e {s6} sem apelar para 'soa estranho'; é esse critério que salva na prova.",
        },
        {
            "tipo": "Mini-discursiva",
            "texto": (f"Escreva 5-8 linhas, em linguagem impessoal, respondendo: como {s1} e {s4} se aplicam "
                      f"a \"{exemplo}\"? Feche com uma conclusão prática para {cenario}."),
            "dica": "Estrutura: conceito em 1 linha, aplicação ao caso, conclusão. Sem 'eu acho' — banca não paga opinião.",
            "gabarito": (f"Nota cheia se {s1} e {s4} aparecem aplicados ao caso (não só definidos) e a conclusão "
                         f"diz o que fazer, não só o que pensar."),
        },
    ]


def gerar():
    topicos = carregar_topicos()
    if len(topicos) != len(EXEMPLOS):
        raise SystemExit(f"Esperava {len(EXEMPLOS)} tópicos (um exemplo por tópico), achei {len(topicos)}.")
    exercicios = {}
    for idx, (topico, (gatilho, exemplo)) in enumerate(zip(topicos, EXEMPLOS)):
        # O banco EXEMPLOS está na ordem dos tópicos; o gatilho tem que casar
        # com o título, senão a ordem quebrou e o exemplo é de outro assunto.
        if gatilho not in topico["titulo"].lower():
            raise SystemExit(
                f"Exemplo fora de ordem em {topico['id']} ({topico['titulo']}): gatilho '{gatilho}' não casa.")
        subs = subtópicos(topico["estudar"])
        if topico["bloco"] == "base":
            lista = exercicios_base(topico, subs, exemplo, idx)
        elif topico["bloco"] == "faculdade":
            lista = exercicios_faculdade(topico, subs, exemplo, idx)
        else:
            lista = exercicios_tce(topico, subs, exemplo, idx)
        exercicios[topico["id"]] = lista
    destino = RAIZ / "data" / "exercicios.json"
    destino.write_text(
        json.dumps({"exercicios": exercicios}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    total = sum(len(v) for v in exercicios.values())
    print(f"{destino}: {len(exercicios)} tópicos, {total} exercícios.")


if __name__ == "__main__":
    gerar()
