// Prática: desafios para codar na mão.
// JavaScript executa de verdade no navegador com casos de teste (rodarTestes).
// Python executa via Pyodide, carregado sob demanda do CDN oficial
// (rodarTestesPython); sem internet, cai para gabarito + autocorreção honesta.
// Java não executa aqui: gabarito + autocorreção honesta.
export const DESAFIOS = [
  // ================= JavaScript (executável) =================
  { id:"soma-ate-n", titulo:"Soma de 1 até N", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Laços",
    enunciado:"Escreva a função somaAte(n) que retorna a soma de 1 até n, usando laço, sem fórmula pronta.",
    exigencias:["Use um laço (for ou while) com acumulador","Não use a fórmula n*(n+1)/2","somaAte(0) deve retornar 0"],
    exemplos:[{entrada:"somaAte(5)",saida:"15"},{entrada:"somaAte(1)",saida:"1"}],
    dicas:["Comece com um acumulador em 0.","Some cada i de 1 até n dentro do laço e retorne o acumulador no fim."],
    codigoInicial:"function somaAte(n) {\n  // seu código aqui\n}",
    testes:[{args:[5],esperado:15},{args:[1],esperado:1},{args:[0],esperado:0},{args:[100],esperado:5050}],
    gabarito:"function somaAte(n){let s=0;for(let i=1;i<=n;i++)s+=i;return s;}" },
  { id:"fizzbuzz", titulo:"FizzBuzz", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Condicionais",
    enunciado:"fizzBuzz(n) retorna 'Fizz' se n é múltiplo de 3, 'Buzz' se de 5, 'FizzBuzz' se dos dois, senão o próprio n como texto.",
    exigencias:["Teste o caso dos dois múltiplos antes dos casos individuais","O retorno é sempre texto (string)"],
    exemplos:[{entrada:"fizzBuzz(15)",saida:"\"FizzBuzz\""},{entrada:"fizzBuzz(7)",saida:"\"7\""}],
    dicas:["n % 3 === 0 diz se n é múltiplo de 3.","Se testar múltiplo de 3 primeiro, o 15 nunca chega no caso 'FizzBuzz'."],
    codigoInicial:"function fizzBuzz(n) {\n  // seu código aqui\n}",
    testes:[{args:[3],esperado:"Fizz"},{args:[5],esperado:"Buzz"},{args:[15],esperado:"FizzBuzz"},{args:[7],esperado:"7"}],
    gabarito:"function fizzBuzz(n){if(n%15===0)return'FizzBuzz';if(n%3===0)return'Fizz';if(n%5===0)return'Buzz';return String(n);}" },
  { id:"maior-de-tres", titulo:"Maior de três números", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Lógica",
    enunciado:"maiorDeTres(a, b, c) retorna o maior dos três números usando condicionais e operadores lógicos.",
    exigencias:["Não use Math.max","Funcione com negativos e com empates"],
    exemplos:[{entrada:"maiorDeTres(3, 9, 4)",saida:"9"},{entrada:"maiorDeTres(-1, -5, -2)",saida:"-1"}],
    dicas:["Compare a com b e c usando &&.","Se a não for o maior, o maior está entre b e c: um ternário resolve."],
    codigoInicial:"function maiorDeTres(a, b, c) {\n  // seu código aqui\n}",
    testes:[{args:[3,9,4],esperado:9},{args:[-1,-5,-2],esperado:-1},{args:[7,7,1],esperado:7},{args:[1,2,3],esperado:3}],
    gabarito:"function maiorDeTres(a,b,c){if(a>=b&&a>=c)return a;return b>=c?b:c;}" },
  { id:"inverter-string", titulo:"Inverter string na mão", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Strings",
    enunciado:"inverter(texto) retorna o texto invertido, sem usar reverse().",
    exigencias:["Não use reverse() nem split('').reverse()","Percorra a string com laço"],
    exemplos:[{entrada:"inverter(\"covil\")",saida:"\"livoc\""},{entrada:"inverter(\"\")",saida:"\"\""}],
    dicas:["Comece do último índice: texto.length - 1.","Vá concatenando cada caractere numa string nova, descendo até 0."],
    codigoInicial:"function inverter(texto) {\n  // seu código aqui\n}",
    testes:[{args:["covil"],esperado:"livoc"},{args:[""],esperado:""},{args:["a"],esperado:"a"},{args:["abc def"],esperado:"fed cba"}],
    gabarito:"function inverter(t){let r='';for(let i=t.length-1;i>=0;i--)r+=t[i];return r;}" },
  { id:"palindromo", titulo:"Palíndromo", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Strings",
    enunciado:"ehPalindromo(texto) ignora maiúsculas e espaços e diz se lê igual de trás pra frente.",
    exigencias:["Ignore maiúsculas/minúsculas","Ignore espaços","Retorne true ou false"],
    exemplos:[{entrada:"ehPalindromo(\"Arara\")",saida:"true"},{entrada:"ehPalindromo(\"covil\")",saida:"false"}],
    dicas:["Normalize primeiro: toLowerCase() e remova os espaços.","Depois compare a string normalizada com ela invertida (ou use dois ponteiros, um de cada ponta)."],
    codigoInicial:"function ehPalindromo(texto) {\n  // seu código aqui\n}",
    testes:[{args:["Arara"],esperado:true},{args:["covil"],esperado:false},{args:["a sacada da casa"],esperado:true},{args:[""],esperado:true}],
    gabarito:"function ehPalindromo(t){const s=t.toLowerCase().replace(/\\s/g,'');return s===[...s].reverse().join('');}" },
  { id:"contar-vogais", titulo:"Contar vogais", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Strings",
    enunciado:"contarVogais(texto) conta a, e, i, o, u, maiúsculas ou minúsculas.",
    exigencias:["Conte maiúsculas e minúsculas","Vogais acentuadas não precisam contar"],
    exemplos:[{entrada:"contarVogais(\"Covil Dev\")",saida:"3"},{entrada:"contarVogais(\"xyz\")",saida:"0"}],
    dicas:["Passe o texto para minúsculas e percorra caractere a caractere.","'aeiou'.includes(c) diz se o caractere é vogal."],
    codigoInicial:"function contarVogais(texto) {\n  // seu código aqui\n}",
    testes:[{args:["Covil Dev"],esperado:3},{args:["xyz"],esperado:0},{args:["AEIOU"],esperado:5},{args:[""],esperado:0}],
    gabarito:"function contarVogais(t){return (t.match(/[aeiou]/gi)||[]).length;}" },
  { id:"maior-menor", titulo:"Maior e menor da lista", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Listas",
    enunciado:"maiorMenor(lista) retorna [maior, menor] percorrendo a lista uma única vez.",
    exigencias:["Uma única passagem pela lista","Não use Math.max/Math.min com spread","Retorne um array [maior, menor]"],
    exemplos:[{entrada:"maiorMenor([3, 9, 4])",saida:"[9, 3]"},{entrada:"maiorMenor([-5, -1])",saida:"[-1, -5]"}],
    dicas:["Comece maior e menor valendo lista[0] (não comece em 0: quebra com negativos).","Para cada x: se x > maior atualiza maior; se x < menor atualiza menor."],
    codigoInicial:"function maiorMenor(lista) {\n  // seu código aqui\n}",
    testes:[{args:[[3,9,4]],esperado:[9,3]},{args:[[-5,-1]],esperado:[-1,-5]},{args:[[42]],esperado:[42,42]}],
    gabarito:"function maiorMenor(l){let maior=l[0],menor=l[0];for(const x of l){if(x>maior)maior=x;if(x<menor)menor=x;}return[maior,menor];}" },
  { id:"soma-lista", titulo:"Soma dos elementos da lista", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Listas",
    enunciado:"somaLista(lista) retorna a soma de todos os números da lista.",
    exigencias:["Lista vazia retorna 0","Use laço ou reduce — sem truques"],
    exemplos:[{entrada:"somaLista([1, 2, 3])",saida:"6"},{entrada:"somaLista([])",saida:"0"}],
    dicas:["Acumulador começando em 0 resolve até a lista vazia.","reduce((acc, x) => acc + x, 0) é a versão curta do mesmo laço."],
    codigoInicial:"function somaLista(lista) {\n  // seu código aqui\n}",
    testes:[{args:[[1,2,3]],esperado:6},{args:[[]],esperado:0},{args:[[-1,1,10]],esperado:10}],
    gabarito:"function somaLista(l){let s=0;for(const x of l)s+=x;return s;}" },
  { id:"media-lista", titulo:"Média da lista", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Listas",
    enunciado:"media(lista) retorna a média aritmética dos números da lista. Lista vazia retorna 0.",
    exigencias:["Lista vazia retorna 0 (nada de NaN)","Média = soma / quantidade"],
    exemplos:[{entrada:"media([10, 20, 30])",saida:"20"},{entrada:"media([])",saida:"0"}],
    dicas:["Some tudo primeiro, divida depois.","Confira o caso vazio antes de dividir para não gerar NaN."],
    codigoInicial:"function media(lista) {\n  // seu código aqui\n}",
    testes:[{args:[[10,20,30]],esperado:20},{args:[[]],esperado:0},{args:[[5,15]],esperado:10},{args:[[7]],esperado:7}],
    gabarito:"function media(l){if(l.length===0)return 0;let s=0;for(const x of l)s+=x;return s/l.length;}" },
  { id:"busca-linear", titulo:"Busca linear na mão", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Busca",
    enunciado:"buscaLinear(lista, alvo) retorna o índice da primeira ocorrência do alvo, ou -1 se não existir.",
    exigencias:["Proibido indexOf/includes","Retorne a primeira ocorrência em caso de repetidos","Complexidade O(n)"],
    exemplos:[{entrada:"buscaLinear([5, 3, 8], 3)",saida:"1"},{entrada:"buscaLinear([5, 3, 8], 9)",saida:"-1"}],
    dicas:["Percorra com índice: for (let i = 0; i < lista.length; i++).","Achou, retorna i na hora; terminou o laço sem achar, retorna -1."],
    codigoInicial:"function buscaLinear(lista, alvo) {\n  // seu código aqui\n}",
    testes:[{args:[[5,3,8],3],esperado:1},{args:[[5,3,8],9],esperado:-1},{args:[[2,2,2],2],esperado:0},{args:[[],1],esperado:-1}],
    gabarito:"function buscaLinear(l,a){for(let i=0;i<l.length;i++)if(l[i]===a)return i;return -1;}" },
  { id:"busca-binaria-iterativa", titulo:"Busca binária iterativa na mão", linguagem:"JavaScript", dificuldade:"Médio", tema:"Busca",
    enunciado:"buscaBinaria(lista, alvo) em lista ordenada retorna o índice do alvo ou -1, com laço (sem recursão). Proibido usar indexOf/includes. Complexidade O(log n).",
    exigencias:["Versão iterativa, com while","Proibido indexOf/includes","A lista de entrada já vem ordenada"],
    exemplos:[{entrada:"buscaBinaria([1, 3, 5, 7, 9], 7)",saida:"3"},{entrada:"buscaBinaria([1, 3, 5, 7, 9], 2)",saida:"-1"}],
    dicas:["Guarde inicio e fim; o meio é Math.floor((inicio + fim) / 2).","Se lista[meio] < alvo, descarte a metade esquerda (inicio = meio + 1); senão descarte a direita."],
    codigoInicial:"function buscaBinaria(lista, alvo) {\n  // seu código aqui\n}",
    testes:[{args:[[1,3,5,7,9],7],esperado:3},{args:[[1,3,5,7,9],2],esperado:-1},{args:[[42],42],esperado:0},{args:[[],1],esperado:-1}],
    gabarito:"function buscaBinaria(l,a){let i=0,f=l.length-1;while(i<=f){const m=(i+f)>>1;if(l[m]===a)return m;if(l[m]<a)i=m+1;else f=m-1;}return -1;}" },
  { id:"bubble-sort", titulo:"Bubble sort na mão", linguagem:"JavaScript", dificuldade:"Médio", tema:"Ordenação",
    enunciado:"bubbleSort(lista) retorna a lista ordenada crescente, sem usar sort(). Não altere a lista original.",
    exigencias:["Proibido sort()","Não altere a lista original (copie antes)","Ordenação crescente"],
    exemplos:[{entrada:"bubbleSort([5, 2, 9, 1])",saida:"[1, 2, 5, 9]"},{entrada:"bubbleSort([])",saida:"[]"}],
    dicas:["Compare vizinhos e troque se estiverem fora de ordem; repita passagens.","A cada passagem, o maior elemento 'borbulha' para o fim: o laço interno pode encurtar."],
    codigoInicial:"function bubbleSort(lista) {\n  // seu código aqui\n}",
    testes:[{args:[[5,2,9,1]],esperado:[1,2,5,9]},{args:[[]],esperado:[]},{args:[[3,3,1]],esperado:[1,3,3]},{args:[[1,2,3]],esperado:[1,2,3]}],
    gabarito:"function bubbleSort(l){const a=[...l];for(let i=0;i<a.length;i++)for(let j=0;j<a.length-1-i;j++)if(a[j]>a[j+1])[a[j],a[j+1]]=[a[j+1],a[j]];return a;}" },
  { id:"selection-sort", titulo:"Selection sort na mão", linguagem:"JavaScript", dificuldade:"Médio", tema:"Ordenação",
    enunciado:"selectionSort(lista) retorna a lista ordenada crescente escolhendo o menor elemento restante a cada rodada, sem usar sort(). Não altere a lista original.",
    exigencias:["Proibido sort()","Não altere a lista original (copie antes)","A cada rodada, ache o índice do menor e troque com a posição atual"],
    exemplos:[{entrada:"selectionSort([5, 2, 9, 1])",saida:"[1, 2, 5, 9]"},{entrada:"selectionSort([3, 3, 1])",saida:"[1, 3, 3]"}],
    dicas:["Para a posição i, procure o menor entre i e o fim da lista.","Troque esse menor com a[i]; a parte até i já está ordenada e não se mexe mais."],
    codigoInicial:"function selectionSort(lista) {\n  // seu código aqui\n}",
    testes:[{args:[[5,2,9,1]],esperado:[1,2,5,9]},{args:[[]],esperado:[]},{args:[[3,3,1]],esperado:[1,3,3]},{args:[[-1,-5,0]],esperado:[-5,-1,0]}],
    gabarito:"function selectionSort(l){const a=[...l];for(let i=0;i<a.length;i++){let m=i;for(let j=i+1;j<a.length;j++)if(a[j]<a[m])m=j;[a[i],a[m]]=[a[m],a[i]];}return a;}" },
  { id:"pilha-js", titulo:"Pilha com array em JavaScript", linguagem:"JavaScript", dificuldade:"Médio", tema:"Estruturas",
    enunciado:"Crie a função criarPilha() que retorna {empilhar(x), desempilhar(), topo(), tamanho()}. LIFO de verdade: o último que entra é o primeiro que sai.",
    exigencias:["LIFO: desempilhar retorna o último empilhado","topo() olha sem remover","tamanho() retorna quantos itens há"],
    exemplos:[{entrada:"p.empilhar(1); p.empilhar(2); p.desempilhar()",saida:"2"},{entrada:"p.empilhar(7); p.topo()",saida:"7"}],
    dicas:["Um array interno resolve: push empilha, pop desempilha.","topo é o último elemento: a[a.length - 1]."],
    codigoInicial:"function criarPilha() {\n  // seu código aqui\n}",
    testes:[{codigo:"const p=criarPilha();p.empilhar(1);p.empilhar(2);return p.desempilhar()",esperado:2},
            {codigo:"const p=criarPilha();p.empilhar(7);return p.topo()",esperado:7},
            {codigo:"const p=criarPilha();p.empilhar(1);p.empilhar(2);p.desempilhar();return p.tamanho()",esperado:1}],
    gabarito:"function criarPilha(){const a=[];return{empilhar:x=>a.push(x),desempilhar:()=>a.pop(),topo:()=>a[a.length-1],tamanho:()=>a.length};}" },
  { id:"fila-js", titulo:"Fila com array em JavaScript", linguagem:"JavaScript", dificuldade:"Médio", tema:"Estruturas",
    enunciado:"Crie a função criarFila() que retorna {enfileirar(x), desenfileirar(), frente(), tamanho()}. FIFO de verdade: o primeiro que entra é o primeiro que sai.",
    exigencias:["FIFO: desenfileirar retorna o primeiro enfileirado","frente() olha sem remover","tamanho() retorna quantos itens há"],
    exemplos:[{entrada:"f.enfileirar(1); f.enfileirar(2); f.desenfileirar()",saida:"1"},{entrada:"f.enfileirar(7); f.frente()",saida:"7"}],
    dicas:["push entra no fim; shift sai do começo (simples, embora O(n)).","frente é a[0]. Para fila eficiente de verdade, guarde um índice de início em vez de shift."],
    codigoInicial:"function criarFila() {\n  // seu código aqui\n}",
    testes:[{codigo:"const f=criarFila();f.enfileirar(1);f.enfileirar(2);return f.desenfileirar()",esperado:1},
            {codigo:"const f=criarFila();f.enfileirar(7);f.enfileirar(8);return f.frente()",esperado:7},
            {codigo:"const f=criarFila();f.enfileirar(1);f.enfileirar(2);f.desenfileirar();return f.tamanho()",esperado:1}],
    gabarito:"function criarFila(){const a=[];return{enfileirar:x=>a.push(x),desenfileirar:()=>a.shift(),frente:()=>a[0],tamanho:()=>a.length};}" },
  { id:"classe-conta-js", titulo:"Classe Conta em JavaScript", linguagem:"JavaScript", dificuldade:"Médio", tema:"POO",
    enunciado:"Crie a classe Conta com saldo inicial no construtor, depositar(v), sacar(v) sem deixar negativo e extrato() retornando o saldo.",
    exigencias:["Construtor recebe o saldo inicial","sacar acima do saldo não altera o saldo","extrato() retorna o saldo atual"],
    exemplos:[{entrada:"new Conta(100); depositar(50); sacar(30); extrato()",saida:"120"},{entrada:"new Conta(10); sacar(999); extrato()",saida:"10"}],
    dicas:["Guarde o saldo em this.saldo no construtor.","Em sacar, só subtraia se v <= this.saldo."],
    codigoInicial:"class Conta {\n  // seu código aqui\n}",
    testes:[{codigo:"const c=new Conta(100);c.depositar(50);c.sacar(30);return c.extrato()",esperado:120},
            {codigo:"const c=new Conta(10);c.sacar(999);return c.extrato()",esperado:10}],
    gabarito:"class Conta{constructor(s){this.saldo=s;}depositar(v){this.saldo+=v;}sacar(v){if(v<=this.saldo)this.saldo-=v;}extrato(){return this.saldo;}}" },
  { id:"dois-soma", titulo:"Dois números que somam o alvo (hash)", linguagem:"JavaScript", dificuldade:"Difícil", tema:"Hash",
    enunciado:"doisSoma(lista, alvo) retorna os índices [i, j] de dois números que somam o alvo, em O(n) com mapa.",
    exigencias:["O(n): uma passagem só, com Map ou objeto","Retorne índices, não valores","Sem laço duplo"],
    exemplos:[{entrada:"doisSoma([2, 7, 11, 15], 9)",saida:"[0, 1]"},{entrada:"doisSoma([3, 2, 4], 6)",saida:"[1, 2]"}],
    dicas:["Para cada número x, o par que falta é alvo - x.","Guarde no mapa valor -> índice dos já vistos; se o complemento já está lá, achou."],
    codigoInicial:"function doisSoma(lista, alvo) {\n  // seu código aqui\n}",
    testes:[{args:[[2,7,11,15],9],esperado:[0,1]},{args:[[3,2,4],6],esperado:[1,2]},{args:[[3,3],6],esperado:[0,1]}],
    gabarito:"function doisSoma(l,a){const m=new Map();for(let i=0;i<l.length;i++){if(m.has(a-l[i]))return[m.get(a-l[i]),i];m.set(l[i],i);}return[];}" },
  { id:"frequencia-palavras", titulo:"Frequência de palavras", linguagem:"JavaScript", dificuldade:"Médio", tema:"Hash",
    enunciado:"frequencia(texto) retorna um objeto com a contagem de cada palavra em minúsculas.",
    exigencias:["Palavras em minúsculas no objeto","Texto vazio retorna objeto vazio","Separe por espaços (um ou mais)"],
    exemplos:[{entrada:"frequencia(\"a b a\")",saida:"{ a: 2, b: 1 }"},{entrada:"frequencia(\"\")",saida:"{}"}],
    dicas:["split(/\\s+/) separa as palavras; filtre strings vazias.","o[p] = (o[p] || 0) + 1 conta sem precisar de if."],
    codigoInicial:"function frequencia(texto) {\n  // seu código aqui\n}",
    testes:[{args:["a b a"],esperado:{a:2,b:1}},{args:[""],esperado:{}},{args:["Covil covil DEV"],esperado:{covil:2,dev:1}}],
    gabarito:"function frequencia(t){const o={};for(const p of t.toLowerCase().split(/\\s+/).filter(Boolean))o[p]=(o[p]||0)+1;return o;}" },
  { id:"parenteses-balanceados", titulo:"Parênteses balanceados", linguagem:"JavaScript", dificuldade:"Difícil", tema:"Estruturas",
    enunciado:"balanceado(texto) diz se os pares (), [] e {} estão balanceados e na ordem certa. Outros caracteres são ignorados.",
    exigencias:["Trate (), [] e {}","Ordem importa: '([)]' é inválido","Texto sem símbolos retorna true"],
    exemplos:[{entrada:"balanceado(\"({[]})\")",saida:"true"},{entrada:"balanceado(\"([)]\")",saida:"false"}],
    dicas:["Use uma pilha: abertura empilha, fechamento confere com o topo.","Se fechar sem topo correspondente, ou sobrar algo na pilha no fim, é false."],
    codigoInicial:"function balanceado(texto) {\n  // seu código aqui\n}",
    testes:[{args:["({[]})"],esperado:true},{args:["([)]"],esperado:false},{args:["(a+b)*[c]"],esperado:true},{args:["((("],esperado:false},{args:[""],esperado:true}],
    gabarito:"function balanceado(t){const pares={')':'(',']':'[','}':'{'};const p=[];for(const c of t){if('([{'.includes(c))p.push(c);else if(pares[c]){if(p.pop()!==pares[c])return false;}}return p.length===0;}" },
  { id:"anagramas", titulo:"Anagramas", linguagem:"JavaScript", dificuldade:"Médio", tema:"Strings",
    enunciado:"saoAnagramas(a, b) diz se as duas palavras têm exatamente as mesmas letras, ignorando maiúsculas e espaços.",
    exigencias:["Ignore maiúsculas/minúsculas e espaços","Mesmas letras, mesmas quantidades"],
    exemplos:[{entrada:"saoAnagramas(\"amor\", \"roma\")",saida:"true"},{entrada:"saoAnagramas(\"bola\", \"lobo\")",saida:"false"}],
    dicas:["Normalize as duas (minúsculas, sem espaços) e compare os tamanhos primeiro.","Ordenar as letras das duas e comparar as strings resolve; contar frequência também."],
    codigoInicial:"function saoAnagramas(a, b) {\n  // seu código aqui\n}",
    testes:[{args:["amor","roma"],esperado:true},{args:["bola","lobo"],esperado:false},{args:["Alegria","galeria"],esperado:true},{args:["a b","ba"],esperado:true}],
    gabarito:"function saoAnagramas(a,b){const norm=s=>s.toLowerCase().replace(/\\s/g,'').split('').sort().join('');return norm(a)===norm(b);}" },
  { id:"busca-binaria-recursiva", titulo:"Busca binária recursiva", linguagem:"JavaScript", dificuldade:"Médio", tema:"Busca", funcao:"buscaBinariaRecursiva",
    enunciado:"buscaBinariaRecursiva(lista, alvo) em lista ordenada retorna o índice do alvo ou -1, usando recursão (sem laço). Proibido indexOf/includes. Complexidade O(log n).",
    exigencias:["Versão recursiva: a função chama a si mesma numa metade menor","Proibido indexOf/includes","Caso base: intervalo vazio retorna -1","A lista de entrada já vem ordenada"],
    exemplos:[{entrada:"buscaBinariaRecursiva([1, 3, 5, 7, 9], 5)",saida:"2"},{entrada:"buscaBinariaRecursiva([1, 3, 5, 7, 9], 4)",saida:"-1"}],
    dicas:["Use uma função interna auxiliar com inicio e fim, ou parâmetros extras com valores padrão.","Se lista[meio] < alvo, recurra na metade direita; se maior, na esquerda; igual, retorne meio."],
    codigoInicial:"function buscaBinariaRecursiva(lista, alvo) {\n  // seu código aqui\n}",
    testes:[{args:[[1,3,5,7,9],5],esperado:2},{args:[[1,3,5,7,9],4],esperado:-1},{args:[[42],42],esperado:0},{args:[[],1],esperado:-1},{args:[[2,4,6,8],8],esperado:3}],
    gabarito:"function buscaBinariaRecursiva(l,a){const busca=(i,f)=>{if(i>f)return -1;const m=(i+f)>>1;if(l[m]===a)return m;return l[m]<a?busca(m+1,f):busca(i,m-1);};return busca(0,l.length-1);}" },
  { id:"insertion-sort", titulo:"Insertion sort na mão", linguagem:"JavaScript", dificuldade:"Médio", tema:"Ordenação", funcao:"insertionSort",
    enunciado:"insertionSort(lista) retorna a lista ordenada crescente inserindo cada elemento no lugar certo da parte já ordenada, sem usar sort(). Não altere a lista original.",
    exigencias:["Proibido sort()","Não altere a lista original (copie antes)","Desloque os maiores uma casa para a direita ao inserir"],
    exemplos:[{entrada:"insertionSort([5, 2, 9, 1])",saida:"[1, 2, 5, 9]"},{entrada:"insertionSort([])",saida:"[]"}],
    dicas:["Pense numa mão de cartas: pegue a carta da vez (chave) e empurre para a direita as maiores que ela.","O laço interno anda para trás enquanto a[j] > chave; no fim, encaixe a chave em a[j + 1]."],
    codigoInicial:"function insertionSort(lista) {\n  // seu código aqui\n}",
    testes:[{args:[[5,2,9,1]],esperado:[1,2,5,9]},{args:[[]],esperado:[]},{args:[[3,3,1]],esperado:[1,3,3]},{args:[[9,7,5,3,1]],esperado:[1,3,5,7,9]}],
    gabarito:"function insertionSort(l){const a=[...l];for(let i=1;i<a.length;i++){const chave=a[i];let j=i-1;while(j>=0&&a[j]>chave){a[j+1]=a[j];j--;}a[j+1]=chave;}return a;}" },
  { id:"merge-sort", titulo:"Merge sort na mão", linguagem:"JavaScript", dificuldade:"Difícil", tema:"Ordenação", funcao:"mergeSort",
    enunciado:"mergeSort(lista) retorna a lista ordenada crescente dividindo ao meio, ordenando cada metade recursivamente e intercalando (merge), sem usar sort(). Não altere a lista original.",
    exigencias:["Proibido sort()","Não altere a lista original","Divida ao meio, ordene recursivamente e intercale as duas metades ordenadas","Complexidade O(n log n)"],
    exemplos:[{entrada:"mergeSort([5, 2, 9, 1])",saida:"[1, 2, 5, 9]"},{entrada:"mergeSort([42])",saida:"[42]"}],
    dicas:["Caso base: lista com 0 ou 1 elemento já está ordenada.","No merge, dois ponteiros (um em cada metade) escolhem sempre o menor da frente."],
    codigoInicial:"function mergeSort(lista) {\n  // seu código aqui\n}",
    testes:[{args:[[5,2,9,1]],esperado:[1,2,5,9]},{args:[[]],esperado:[]},{args:[[42]],esperado:[42]},{args:[[8,3,8,1,5]],esperado:[1,3,5,8,8]}],
    gabarito:"function mergeSort(l){if(l.length<=1)return [...l];const m=l.length>>1;const e=mergeSort(l.slice(0,m)),d=mergeSort(l.slice(m));const r=[];let i=0,j=0;while(i<e.length&&j<d.length)r.push(e[i]<=d[j]?e[i++]:d[j++]);return r.concat(e.slice(i),d.slice(j));}" },
  { id:"quick-sort", titulo:"Quick sort na mão", linguagem:"JavaScript", dificuldade:"Difícil", tema:"Ordenação", funcao:"quickSort",
    enunciado:"quickSort(lista) retorna a lista ordenada crescente escolhendo um pivô, separando menores e maiores e ordenando cada parte recursivamente, sem usar sort(). Não altere a lista original.",
    exigencias:["Proibido sort()","Não altere a lista original","Particione em torno de um pivô e recurra nos dois lados","Caso base: lista com 0 ou 1 elemento"],
    exemplos:[{entrada:"quickSort([5, 2, 9, 1])",saida:"[1, 2, 5, 9]"},{entrada:"quickSort([3, 3, 1])",saida:"[1, 3, 3]"}],
    dicas:["Use o primeiro elemento como pivô e separe o resto em menores e maiores (cuidado com iguais ao pivô).","O resultado é quickSort(menores) + [pivô] + quickSort(maiores)."],
    codigoInicial:"function quickSort(lista) {\n  // seu código aqui\n}",
    testes:[{args:[[5,2,9,1]],esperado:[1,2,5,9]},{args:[[]],esperado:[]},{args:[[3,3,1]],esperado:[1,3,3]},{args:[[9,7,5,3,1]],esperado:[1,3,5,7,9]}],
    gabarito:"function quickSort(l){if(l.length<=1)return [...l];const [pivo,...resto]=l;const menores=resto.filter(x=>x<pivo),maiores=resto.filter(x=>x>=pivo);return [...quickSort(menores),pivo,...quickSort(maiores)];}" },
  { id:"fibonacci-memo", titulo:"Fibonacci com memoização", linguagem:"JavaScript", dificuldade:"Médio", tema:"Recursão", funcao:"fibonacci",
    enunciado:"fibonacci(n) retorna o n-ésimo número de Fibonacci (fibonacci(0) = 0, fibonacci(1) = 1) com recursão + memoização, para aguentar n = 50 sem travar.",
    exigencias:["Recursão com memoização (cache de resultados já calculados)","fibonacci(0) = 0 e fibonacci(1) = 1","Tem que responder fibonacci(50) na hora: recursão ingênua não passa"],
    exemplos:[{entrada:"fibonacci(10)",saida:"55"},{entrada:"fibonacci(0)",saida:"0"}],
    dicas:["Guarde os resultados num objeto/array: se já calculou fibonacci(n), retorne do cache.","Sem cache, fibonacci(50) faz trilhões de chamadas repetidas; com cache, só 51."],
    codigoInicial:"function fibonacci(n) {\n  // seu código aqui\n}",
    testes:[{args:[0],esperado:0},{args:[1],esperado:1},{args:[10],esperado:55},{args:[30],esperado:832040},{args:[50],esperado:12586269025}],
    gabarito:"function fibonacci(n,memo={}){if(n<2)return n;if(memo[n]!==undefined)return memo[n];memo[n]=fibonacci(n-1,memo)+fibonacci(n-2,memo);return memo[n];}" },
  { id:"remover-duplicados", titulo:"Remover duplicados preservando a ordem", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Listas", funcao:"removerDuplicados",
    enunciado:"removerDuplicados(lista) retorna uma nova lista sem elementos repetidos, mantendo a ordem da primeira ocorrência de cada um.",
    exigencias:["Preserve a ordem da primeira ocorrência","Não altere a lista original","Sem Set: resolva na mão (includes/indexOf ou objeto de vistos)"],
    exemplos:[{entrada:"removerDuplicados([1, 2, 2, 3, 1])",saida:"[1, 2, 3]"},{entrada:"removerDuplicados([])",saida:"[]"}],
    dicas:["Percorra a lista e só empurre para o resultado quem ainda não apareceu.","resultado.includes(x) resolve; para lista grande, um objeto de vistos é O(1) por consulta."],
    codigoInicial:"function removerDuplicados(lista) {\n  // seu código aqui\n}",
    testes:[{args:[[1,2,2,3,1]],esperado:[1,2,3]},{args:[[]],esperado:[]},{args:[["a","b","a"]],esperado:["a","b"]},{args:[[7,7,7]],esperado:[7]}],
    gabarito:"function removerDuplicados(l){const r=[];for(const x of l)if(!r.includes(x))r.push(x);return r;}" },
  { id:"fatorial-recursivo", titulo:"Fatorial recursivo", linguagem:"JavaScript", dificuldade:"Fácil", tema:"Recursão", funcao:"fatorial",
    enunciado:"fatorial(n) retorna n! usando recursão. Lembre: fatorial(0) = 1.",
    exigencias:["Use recursão, sem laço","Caso base: fatorial(0) = 1"],
    exemplos:[{entrada:"fatorial(5)",saida:"120"},{entrada:"fatorial(0)",saida:"1"}],
    dicas:["n! = n * (n - 1)! — a função chama a si mesma com n - 1.","Sem caso base a recursão nunca para: confira o 0 primeiro."],
    codigoInicial:"function fatorial(n) {\n  // seu código aqui\n}",
    testes:[{args:[0],esperado:1},{args:[1],esperado:1},{args:[5],esperado:120},{args:[10],esperado:3628800}],
    gabarito:"function fatorial(n){return n<=1?1:n*fatorial(n-1);}" },

  // ================= Python (executável via Pyodide) =================
  { id:"soma-ate-n-py", titulo:"Soma de 1 até N em Python", linguagem:"Python", dificuldade:"Fácil", tema:"Laços", funcao:"soma_ate",
    enunciado:"Escreva a função soma_ate(n) que retorna a soma de 1 até n, usando laço, sem fórmula pronta.",
    exigencias:["Use um laço (for ou while) com acumulador","Não use a fórmula n*(n+1)//2","soma_ate(0) deve retornar 0"],
    exemplos:[{entrada:"soma_ate(5)",saida:"15"},{entrada:"soma_ate(1)",saida:"1"}],
    dicas:["range(1, n + 1) gera de 1 até n inclusive.","Comece com um acumulador em 0 e some cada i do laço."],
    codigoInicial:"def soma_ate(n):\n    # seu código aqui\n    pass",
    testes:[{args:[5],esperado:15},{args:[1],esperado:1},{args:[0],esperado:0},{args:[100],esperado:5050}],
    gabarito:"def soma_ate(n):\n    s = 0\n    for i in range(1, n + 1):\n        s += i\n    return s" },
  { id:"eh-primo-py", titulo:"Número primo em Python", linguagem:"Python", dificuldade:"Fácil", tema:"Lógica", funcao:"eh_primo",
    enunciado:"eh_primo(n) retorna True se n é primo e False caso contrário.",
    exigencias:["0, 1 e negativos não são primos","2 é primo","Retorne True ou False (bool do Python)"],
    exemplos:[{entrada:"eh_primo(7)",saida:"True"},{entrada:"eh_primo(9)",saida:"False"}],
    dicas:["Se algum número de 2 até n - 1 divide n (n % i == 0), não é primo.","Otimização: basta testar divisores até a raiz quadrada de n."],
    codigoInicial:"def eh_primo(n):\n    # seu código aqui\n    pass",
    testes:[{args:[7],esperado:true},{args:[9],esperado:false},{args:[2],esperado:true},{args:[1],esperado:false},{args:[97],esperado:true}],
    gabarito:"def eh_primo(n):\n    if n < 2:\n        return False\n    i = 2\n    while i * i <= n:\n        if n % i == 0:\n            return False\n        i += 1\n    return True" },
  { id:"fibonacci-py", titulo:"Fibonacci em Python", linguagem:"Python", dificuldade:"Médio", tema:"Recursão", funcao:"fibonacci",
    enunciado:"fibonacci(n) retorna o n-ésimo número de Fibonacci (fibonacci(0) = 0, fibonacci(1) = 1), sem recursão ingênua: tem que aguentar n = 50 na hora.",
    exigencias:["fibonacci(0) = 0 e fibonacci(1) = 1","Iterativo ou recursão com memoização — recursão ingênua trava em n = 50"],
    exemplos:[{entrada:"fibonacci(10)",saida:"55"},{entrada:"fibonacci(0)",saida:"0"}],
    dicas:["Guarde os dois últimos valores (a, b) e avance: a, b = b, a + b.","Repita isso n vezes e retorne a."],
    codigoInicial:"def fibonacci(n):\n    # seu código aqui\n    pass",
    testes:[{args:[0],esperado:0},{args:[1],esperado:1},{args:[10],esperado:55},{args:[50],esperado:12586269025}],
    gabarito:"def fibonacci(n):\n    a, b = 0, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a" },
  { id:"inverter-texto-py", titulo:"Inverter texto na mão em Python", linguagem:"Python", dificuldade:"Fácil", tema:"Strings", funcao:"inverter",
    enunciado:"inverter(texto) retorna o texto invertido, sem usar o fatiamento texto[::-1].",
    exigencias:["Proibido texto[::-1] e reversed()","Percorra o texto com laço"],
    exemplos:[{entrada:"inverter(\"covil\")",saida:"\"livoc\""},{entrada:"inverter(\"\")",saida:"\"\""}],
    dicas:["Comece do último índice: len(texto) - 1, descendo até 0.","range(len(texto) - 1, -1, -1) faz essa descida; vá concatenando cada caractere."],
    codigoInicial:"def inverter(texto):\n    # seu código aqui\n    pass",
    testes:[{args:["covil"],esperado:"livoc"},{args:[""],esperado:""},{args:["a"],esperado:"a"},{args:["abc def"],esperado:"fed cba"}],
    gabarito:"def inverter(texto):\n    r = \"\"\n    for i in range(len(texto) - 1, -1, -1):\n        r += texto[i]\n    return r" },
  { id:"maior-menor-py", titulo:"Maior e menor da lista em Python", linguagem:"Python", dificuldade:"Fácil", tema:"Listas", funcao:"maior_menor",
    enunciado:"maior_menor(lista) retorna a lista [maior, menor] percorrendo a lista uma única vez, sem usar max() nem min().",
    exigencias:["Proibido max() e min()","Uma única passagem pela lista","Retorne uma lista [maior, menor]"],
    exemplos:[{entrada:"maior_menor([3, 9, 4])",saida:"[9, 3]"},{entrada:"maior_menor([-5, -1])",saida:"[-1, -5]"}],
    dicas:["Comece maior e menor valendo lista[0] (não comece em 0: quebra com negativos).","Para cada x: se x > maior atualiza maior; se x < menor atualiza menor."],
    codigoInicial:"def maior_menor(lista):\n    # seu código aqui\n    pass",
    testes:[{args:[[3,9,4]],esperado:[9,3]},{args:[[-5,-1]],esperado:[-1,-5]},{args:[[42]],esperado:[42,42]}],
    gabarito:"def maior_menor(lista):\n    maior = menor = lista[0]\n    for x in lista:\n        if x > maior:\n            maior = x\n        if x < menor:\n            menor = x\n    return [maior, menor]" },
  { id:"busca-binaria-py", titulo:"Busca binária em Python", linguagem:"Python", dificuldade:"Médio", tema:"Busca", funcao:"busca_binaria",
    enunciado:"busca_binaria(lista, alvo) em lista ordenada retorna o índice do alvo ou -1, sem usar in nem index(). Complexidade O(log n).",
    exigencias:["Proibido usar in e lista.index()","A lista de entrada já vem ordenada","Complexidade O(log n)"],
    exemplos:[{entrada:"busca_binaria([1, 3, 5, 7, 9], 7)",saida:"3"},{entrada:"busca_binaria([1, 3, 5, 7, 9], 2)",saida:"-1"}],
    dicas:["Guarde inicio e fim; o meio é (inicio + fim) // 2.","Se lista[meio] < alvo, descarte a metade esquerda; senão descarte a direita."],
    codigoInicial:"def busca_binaria(lista, alvo):\n    # seu código aqui\n    pass",
    testes:[{args:[[1,3,5,7,9],7],esperado:3},{args:[[1,3,5,7,9],2],esperado:-1},{args:[[42],42],esperado:0},{args:[[],1],esperado:-1}],
    gabarito:"def busca_binaria(lista, alvo):\n    inicio, fim = 0, len(lista) - 1\n    while inicio <= fim:\n        meio = (inicio + fim) // 2\n        if lista[meio] == alvo:\n            return meio\n        if lista[meio] < alvo:\n            inicio = meio + 1\n        else:\n            fim = meio - 1\n    return -1" },
  { id:"bubble-sort-py", titulo:"Bubble sort em Python", linguagem:"Python", dificuldade:"Médio", tema:"Ordenação", funcao:"bubble_sort",
    enunciado:"bubble_sort(lista) retorna a lista ordenada crescente, sem usar sorted() nem lista.sort(). Não altere a lista original.",
    exigencias:["Proibido sorted() e lista.sort()","Não altere a lista original (copie com lista[:] ou list(lista))","Ordenação crescente"],
    exemplos:[{entrada:"bubble_sort([5, 2, 9, 1])",saida:"[1, 2, 5, 9]"},{entrada:"bubble_sort([])",saida:"[]"}],
    dicas:["Compare vizinhos e troque se estiverem fora de ordem: a[j], a[j + 1] = a[j + 1], a[j].","A cada passagem, o maior elemento 'borbulha' para o fim."],
    codigoInicial:"def bubble_sort(lista):\n    # seu código aqui\n    pass",
    testes:[{args:[[5,2,9,1]],esperado:[1,2,5,9]},{args:[[]],esperado:[]},{args:[[3,3,1]],esperado:[1,3,3]},{args:[[1,2,3]],esperado:[1,2,3]}],
    gabarito:"def bubble_sort(lista):\n    a = list(lista)\n    for i in range(len(a)):\n        for j in range(len(a) - 1 - i):\n            if a[j] > a[j + 1]:\n                a[j], a[j + 1] = a[j + 1], a[j]\n    return a" },
  { id:"classe-conta-py", titulo:"Classe Conta em Python", linguagem:"Python", dificuldade:"Médio", tema:"POO", funcao:"Conta",
    enunciado:"Crie a classe Conta com saldo inicial no __init__, depositar(v), sacar(v) sem deixar o saldo negativo e extrato() retornando o saldo.",
    exigencias:["__init__ recebe o saldo inicial e guarda em self.saldo","sacar acima do saldo não altera o saldo","extrato() retorna o saldo atual"],
    exemplos:[{entrada:"c = Conta(100); c.depositar(50); c.sacar(30); c.extrato()",saida:"120"},{entrada:"c = Conta(10); c.sacar(999); c.extrato()",saida:"10"}],
    dicas:["Métodos recebem self como primeiro parâmetro.","Em sacar, só subtraia se v <= self.saldo."],
    codigoInicial:"class Conta:\n    # seu código aqui\n    pass",
    testes:[{codigo:"c = Conta(100)\nc.depositar(50)\nc.sacar(30)\nresultado = c.extrato()",esperado:120},
            {codigo:"c = Conta(10)\nc.sacar(999)\nresultado = c.extrato()",esperado:10}],
    gabarito:"class Conta:\n    def __init__(self, saldo):\n        self.saldo = saldo\n\n    def depositar(self, v):\n        self.saldo += v\n\n    def sacar(self, v):\n        if v <= self.saldo:\n            self.saldo -= v\n\n    def extrato(self):\n        return self.saldo" },

  // ================= Java (gabarito + autocorreção honesta) =================
  { id:"soma-ate-n-java", titulo:"Soma de 1 até N em Java", linguagem:"Java", dificuldade:"Fácil", tema:"Laços", funcao:"somaAte",
    enunciado:"Escreva o método static int somaAte(int n) que retorna a soma de 1 até n, usando laço, sem fórmula pronta. Java não executa aqui: code na mão, revele o gabarito e faça autocorreção honesta.",
    exigencias:["Use um laço (for ou while) com acumulador","Não use a fórmula n * (n + 1) / 2","somaAte(0) deve retornar 0","Autocorreção honesta: compare com o gabarito linha a linha antes de marcar Acertei"],
    exemplos:[{entrada:"somaAte(5)",saida:"15"},{entrada:"somaAte(0)",saida:"0"}],
    dicas:["Declare int soma = 0; e some cada i de 1 até n.","Em Java o método mora dentro de uma classe: class Desafio { static int somaAte(int n) { ... } }"],
    codigoInicial:"class Desafio {\n    static int somaAte(int n) {\n        // seu código aqui\n        return 0;\n    }\n}",
    testes:[],
    gabarito:"class Desafio {\n    static int somaAte(int n) {\n        int soma = 0;\n        for (int i = 1; i <= n; i++) {\n            soma += i;\n        }\n        return soma;\n    }\n}" },
  { id:"fizzbuzz-java", titulo:"FizzBuzz em Java", linguagem:"Java", dificuldade:"Fácil", tema:"Condicionais", funcao:"fizzBuzz",
    enunciado:"static String fizzBuzz(int n) retorna \"Fizz\" se n é múltiplo de 3, \"Buzz\" se de 5, \"FizzBuzz\" se dos dois, senão o próprio n como texto. Java não executa aqui: gabarito + autocorreção honesta.",
    exigencias:["Teste o caso dos dois múltiplos antes dos casos individuais","O retorno é sempre String","Autocorreção honesta: confira os casos 3, 5, 15 e 7 na mão"],
    exemplos:[{entrada:"fizzBuzz(15)",saida:"\"FizzBuzz\""},{entrada:"fizzBuzz(7)",saida:"\"7\""}],
    dicas:["n % 3 == 0 diz se n é múltiplo de 3.","String.valueOf(n) converte o número para texto."],
    codigoInicial:"class Desafio {\n    static String fizzBuzz(int n) {\n        // seu código aqui\n        return \"\";\n    }\n}",
    testes:[],
    gabarito:"class Desafio {\n    static String fizzBuzz(int n) {\n        if (n % 15 == 0) return \"FizzBuzz\";\n        if (n % 3 == 0) return \"Fizz\";\n        if (n % 5 == 0) return \"Buzz\";\n        return String.valueOf(n);\n    }\n}" },
  { id:"maior-da-lista-java", titulo:"Maior elemento do array em Java", linguagem:"Java", dificuldade:"Fácil", tema:"Listas", funcao:"maior",
    enunciado:"static int maior(int[] lista) retorna o maior elemento do array percorrendo-o uma única vez, sem Arrays.sort. Java não executa aqui: gabarito + autocorreção honesta.",
    exigencias:["Uma única passagem pelo array","Proibido Arrays.sort","Funcione com negativos: não comece o maior em 0","Autocorreção honesta: teste na mão com {-5, -1, -9}"],
    exemplos:[{entrada:"maior(new int[]{3, 9, 4})",saida:"9"},{entrada:"maior(new int[]{-5, -1})",saida:"-1"}],
    dicas:["Comece int maior = lista[0]; (começar em 0 quebra com array só de negativos).","for (int x : lista) percorre os elementos sem índice."],
    codigoInicial:"class Desafio {\n    static int maior(int[] lista) {\n        // seu código aqui\n        return 0;\n    }\n}",
    testes:[],
    gabarito:"class Desafio {\n    static int maior(int[] lista) {\n        int maior = lista[0];\n        for (int x : lista) {\n            if (x > maior) maior = x;\n        }\n        return maior;\n    }\n}" },
  { id:"bubble-sort-java", titulo:"Bubble sort em Java", linguagem:"Java", dificuldade:"Médio", tema:"Ordenação", funcao:"bubbleSort",
    enunciado:"static int[] bubbleSort(int[] lista) retorna um novo array ordenado crescente, sem Arrays.sort e sem alterar o array original. Java não executa aqui: gabarito + autocorreção honesta.",
    exigencias:["Proibido Arrays.sort","Não altere o array original (copie com lista.clone())","Ordenação crescente","Autocorreção honesta: simule as trocas com {5, 2, 9, 1} no papel"],
    exemplos:[{entrada:"bubbleSort(new int[]{5, 2, 9, 1})",saida:"{1, 2, 5, 9}"},{entrada:"bubbleSort(new int[]{})",saida:"{}"}],
    dicas:["Trocar vizinhos em Java pede variável temporária: int tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;","A cada passagem, o maior elemento 'borbulha' para o fim: o laço interno pode encurtar."],
    codigoInicial:"class Desafio {\n    static int[] bubbleSort(int[] lista) {\n        // seu código aqui\n        return lista;\n    }\n}",
    testes:[],
    gabarito:"class Desafio {\n    static int[] bubbleSort(int[] lista) {\n        int[] a = lista.clone();\n        for (int i = 0; i < a.length; i++) {\n            for (int j = 0; j < a.length - 1 - i; j++) {\n                if (a[j] > a[j + 1]) {\n                    int tmp = a[j];\n                    a[j] = a[j + 1];\n                    a[j + 1] = tmp;\n                }\n            }\n        }\n        return a;\n    }\n}" },
  { id:"busca-binaria-java", titulo:"Busca binária em Java", linguagem:"Java", dificuldade:"Médio", tema:"Busca", funcao:"buscaBinaria",
    enunciado:"static int buscaBinaria(int[] lista, int alvo) em array ordenado retorna o índice do alvo ou -1, sem Arrays.binarySearch. Complexidade O(log n). Java não executa aqui: gabarito + autocorreção honesta.",
    exigencias:["Proibido Arrays.binarySearch","O array de entrada já vem ordenado","Complexidade O(log n)","Autocorreção honesta: simule inicio/meio/fim com {1, 3, 5, 7, 9} procurando 7 e 2"],
    exemplos:[{entrada:"buscaBinaria(new int[]{1, 3, 5, 7, 9}, 7)",saida:"3"},{entrada:"buscaBinaria(new int[]{1, 3, 5, 7, 9}, 2)",saida:"-1"}],
    dicas:["Guarde inicio e fim; o meio é (inicio + fim) / 2 (divisão inteira).","Se lista[meio] < alvo, descarte a metade esquerda; senão descarte a direita."],
    codigoInicial:"class Desafio {\n    static int buscaBinaria(int[] lista, int alvo) {\n        // seu código aqui\n        return -1;\n    }\n}",
    testes:[],
    gabarito:"class Desafio {\n    static int buscaBinaria(int[] lista, int alvo) {\n        int inicio = 0;\n        int fim = lista.length - 1;\n        while (inicio <= fim) {\n            int meio = (inicio + fim) / 2;\n            if (lista[meio] == alvo) return meio;\n            if (lista[meio] < alvo) inicio = meio + 1;\n            else fim = meio - 1;\n        }\n        return -1;\n    }\n}" },
  { id:"classe-conta-java", titulo:"Classe Conta em Java", linguagem:"Java", dificuldade:"Médio", tema:"POO", funcao:"Conta",
    enunciado:"Crie a classe Conta com saldo inicial no construtor, depositar(double v), sacar(double v) sem deixar o saldo negativo e extrato() retornando o saldo. Java não executa aqui: gabarito + autocorreção honesta.",
    exigencias:["Construtor Conta(double saldo) guarda o saldo num atributo private","sacar acima do saldo não altera o saldo","extrato() retorna o saldo atual","Autocorreção honesta: confira tipos, this.saldo e o if do saque"],
    exemplos:[{entrada:"Conta c = new Conta(100); c.depositar(50); c.sacar(30); c.extrato()",saida:"120.0"},{entrada:"Conta c = new Conta(10); c.sacar(999); c.extrato()",saida:"10.0"}],
    dicas:["Atributo: private double saldo; o construtor faz this.saldo = saldo;","Em sacar, só subtraia se v <= saldo."],
    codigoInicial:"class Conta {\n    // seu código aqui\n}",
    testes:[],
    gabarito:"class Conta {\n    private double saldo;\n\n    Conta(double saldo) {\n        this.saldo = saldo;\n    }\n\n    void depositar(double v) {\n        saldo += v;\n    }\n\n    void sacar(double v) {\n        if (v <= saldo) saldo -= v;\n    }\n\n    double extrato() {\n        return saldo;\n    }\n}" },
];

// ================= Execução dos testes =================
//
// O código do usuário roda num Worker (Blob) com watchdog: um laço
// infinito (while(true){}) não congela mais a aba — passado o limite
// por teste, o Worker é encerrado e os testes restantes falham com
// aviso de tempo esgotado. No Worker também não há DOM nem
// localStorage ao alcance do código da prática. Sem suporte a Worker,
// cai para a execução antiga na própria página (sem watchdog).

const LIMITE_TESTE_JS_MS = 2000;
const LIMITE_TESTE_PYTHON_MS = 5000;
const LIMITE_CARGA_PYTHON_MS = 30000;

// Comparação profunda simples (primitivos, arrays e objetos planos).
function iguais(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (typeof a !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const chavesA = Object.keys(a);
  const chavesB = Object.keys(b);
  if (chavesA.length !== chavesB.length) return false;
  return chavesA.every((k) =>
    Object.prototype.hasOwnProperty.call(b, k) && iguais(a[k], b[k]));
}

function formatar(valor) {
  try {
    const texto = JSON.stringify(valor);
    return texto === undefined ? String(valor) : texto;
  } catch {
    return String(valor);
  }
}

// Nome da função/classe que o usuário deve escrever: campo funcao do desafio
// ou, nos desafios antigos, extraído do codigoInicial/gabarito.
function nomeFuncao(desafio) {
  if (desafio.funcao) return desafio.funcao;
  const fonte = desafio.codigoInicial || desafio.gabarito || "";
  const achado = fonte.match(/(?:function|class|def)\s+([A-Za-z_$][\w$]*)/);
  return achado ? achado[1] : null;
}

function prepararTestes(desafio) {
  const nome = nomeFuncao(desafio);
  const testes = (desafio.testes ?? []).map((teste) => {
    const args = teste.args ? JSON.parse(JSON.stringify(teste.args)) : [];
    return {
      args,
      codigo: teste.codigo ?? null,
      esperado: teste.esperado,
      chamada: teste.codigo
        ? "cenário do teste"
        : `${nome}(${args.map(formatar).join(", ")})`,
    };
  });
  return { nome, testes };
}

const SEM_TESTES = [{
  ok: false,
  detalhe: "Este desafio não tem testes executáveis. Use o gabarito e a autocorreção honesta.",
}];

// Corpo do Worker: função autossuficiente (sem referências ao escopo
// da página), serializada com toString() para um Blob. iguais/formatar
// são duplicados aqui de propósito — o Worker não importa este módulo.
// Protocolo: recebe {linguagem, codigo, nome, testes, pyodideScript,
// pyodideIndex}; posta {tipo:"pronto"} (Python carregado),
// {tipo:"resultado", indice, ok, detalhe} por teste, {tipo:"fim"} ou
// {tipo:"erro-carga"} se o Pyodide não baixar.
function trabalhadorPratica() {
  function iguais(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== typeof b || a === null || b === null) return false;
    if (typeof a !== "object") return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const chavesA = Object.keys(a);
    const chavesB = Object.keys(b);
    if (chavesA.length !== chavesB.length) return false;
    return chavesA.every((k) =>
      Object.prototype.hasOwnProperty.call(b, k) && iguais(a[k], b[k]));
  }
  function formatar(valor) {
    try {
      const texto = JSON.stringify(valor);
      return texto === undefined ? String(valor) : texto;
    } catch {
      return String(valor);
    }
  }
  function registrar(indice, teste, obtido) {
    const ok = iguais(obtido, teste.esperado);
    self.postMessage({
      tipo: "resultado",
      indice,
      ok,
      detalhe: ok
        ? teste.chamada + " = " + formatar(obtido)
        : teste.chamada + ": esperado " + formatar(teste.esperado) +
          ", obtido " + formatar(obtido),
    });
  }
  function registrarErro(indice, erro) {
    self.postMessage({
      tipo: "resultado",
      indice,
      ok: false,
      detalhe: "Erro: " + (erro && erro.message ? erro.message : String(erro)),
    });
  }

  function rodarJs(dados) {
    dados.testes.forEach((teste, indice) => {
      try {
        let corpo;
        if (teste.codigo) {
          corpo = dados.codigo + "\n;return (() => {\n" + teste.codigo + "\n})();";
        } else {
          if (!dados.nome) throw new Error("Não achei o nome da função deste desafio.");
          corpo = dados.codigo + "\n;return " + dados.nome + "(...__args);";
        }
        const executar = new Function(
          "__args", "window", "document", "fetch", "globalThis", "self",
          "localStorage", "importScripts", "postMessage", "close",
          '"use strict";\n' + corpo);
        const obtido = executar(teste.args);
        registrar(indice, teste, obtido);
      } catch (erro) {
        registrarErro(indice, erro);
      }
    });
  }

  async function rodarPython(dados) {
    let pyodide;
    try {
      importScripts(dados.pyodideScript);
      pyodide = await loadPyodide({ indexURL: dados.pyodideIndex });
    } catch {
      self.postMessage({ tipo: "erro-carga" });
      return;
    }
    self.postMessage({ tipo: "pronto" });
    dados.testes.forEach((teste, indice) => {
      const namespace = pyodide.toPy({});
      try {
        pyodide.runPython(dados.codigo, { globals: namespace });
        let obtido;
        if (teste.codigo) {
          pyodide.runPython(teste.codigo, { globals: namespace });
          obtido = namespace.get("resultado");
          if (obtido === undefined) {
            throw new Error("o cenário do teste não definiu a variável resultado");
          }
        } else {
          if (!dados.nome) throw new Error("não achei o nome da função deste desafio");
          namespace.set("__args_json", JSON.stringify(teste.args));
          pyodide.runPython(
            "import json as __json\nresultado = " + dados.nome +
              "(*__json.loads(__args_json))",
            { globals: namespace });
          obtido = namespace.get("resultado");
        }
        if (obtido && typeof obtido.toJs === "function") {
          const js = obtido.toJs({ dict_converter: Object.fromEntries });
          if (obtido.destroy) obtido.destroy();
          obtido = js;
        }
        registrar(indice, teste, obtido);
      } catch (erro) {
        const linhas = String(erro && erro.message ? erro.message : erro)
          .trim().split("\n").filter(Boolean);
        self.postMessage({
          tipo: "resultado",
          indice,
          ok: false,
          detalhe: "Erro: " + (linhas[linhas.length - 1] || "erro desconhecido"),
        });
      } finally {
        if (namespace.destroy) namespace.destroy();
      }
    });
  }

  self.onmessage = (evento) => {
    const dados = evento.data;
    const terminar = () => self.postMessage({ tipo: "fim" });
    if (dados.linguagem === "Python") {
      rodarPython(dados).then(terminar, terminar);
    } else {
      rodarJs(dados);
      terminar();
    }
  };
}

// Roda os testes no Worker com watchdog por teste (o relógio reinicia
// a cada resultado; a carga do Pyodide tem limite próprio, maior).
// Retorna a lista de resultados, "erro-carga" (Pyodide não baixou) ou
// null quando o navegador não tem Worker (quem chama decide o fallback).
function executarEmWorker(dados, limiteCargaMs, limiteTesteMs) {
  let worker;
  let url;
  try {
    if (typeof Worker === "undefined" || typeof Blob === "undefined") return null;
    url = URL.createObjectURL(new Blob(
      [`(${trabalhadorPratica.toString()})()`],
      { type: "text/javascript" }));
    worker = new Worker(url);
  } catch {
    if (url) URL.revokeObjectURL(url);
    return null;
  }
  return new Promise((resolve) => {
    const resultados = new Array(dados.testes.length);
    let relogio = null;
    let encerrado = false;
    const encerrar = (valor) => {
      if (encerrado) return;
      encerrado = true;
      clearTimeout(relogio);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(valor);
    };
    const preencherRestantes = (detalhe) => {
      for (let i = 0; i < resultados.length; i++) {
        resultados[i] ??= { ok: false, detalhe };
      }
      encerrar(resultados);
    };
    const armarRelogio = (limiteMs, detalhe) => {
      clearTimeout(relogio);
      relogio = setTimeout(() => preencherRestantes(detalhe), limiteMs);
    };
    worker.onmessage = (evento) => {
      const msg = evento.data ?? {};
      if (msg.tipo === "pronto") {
        armarRelogio(limiteTesteMs,
          "Tempo esgotado: o código demorou demais (laço infinito?). Execução interrompida.");
      } else if (msg.tipo === "resultado") {
        resultados[msg.indice] = { ok: msg.ok, detalhe: msg.detalhe };
        armarRelogio(limiteTesteMs,
          "Tempo esgotado: o código demorou demais (laço infinito?). Execução interrompida.");
      } else if (msg.tipo === "erro-carga") {
        encerrar("erro-carga");
      } else if (msg.tipo === "fim") {
        preencherRestantes("Erro: a execução terminou sem resultado neste teste.");
      }
    };
    worker.onerror = () =>
      preencherRestantes("Erro: a execução dos testes falhou neste navegador.");
    armarRelogio(limiteCargaMs,
      "Tempo esgotado: o código demorou demais (laço infinito?). Execução interrompida.");
    worker.postMessage(dados);
  });
}

// JavaScript: Worker com watchdog; sem Worker, execução antiga na
// página (Function com sombras em window/document/fetch/globalThis/
// self — é o navegador do próprio usuário, não um sandbox de verdade).
// Nunca lança: erro de sintaxe/execução vira teste falho com detalhe.
export async function rodarTestes(desafio, codigo) {
  const { nome, testes } = prepararTestes(desafio);
  if (!testes.length) return SEM_TESTES;
  const viaWorker = await executarEmWorker(
    { linguagem: "JavaScript", codigo, nome, testes },
    LIMITE_TESTE_JS_MS, LIMITE_TESTE_JS_MS);
  if (viaWorker) return viaWorker;
  return testes.map((teste) => {
    try {
      let corpo;
      if (teste.codigo) {
        corpo = `${codigo}\n;return (() => {\n${teste.codigo}\n})();`;
      } else {
        if (!nome) throw new Error("Não achei o nome da função deste desafio.");
        corpo = `${codigo}\n;return ${nome}(...__args);`;
      }
      const executar = new Function(
        "__args", "window", "document", "fetch", "globalThis", "self",
        `"use strict";\n${corpo}`);
      const obtido = executar(teste.args);
      const ok = iguais(obtido, teste.esperado);
      return {
        ok,
        detalhe: ok
          ? `${teste.chamada} = ${formatar(obtido)}`
          : `${teste.chamada}: esperado ${formatar(teste.esperado)}, obtido ${formatar(obtido)}`,
      };
    } catch (erro) {
      return { ok: false, detalhe: `Erro: ${erro?.message ?? String(erro)}` };
    }
  });
}

// Python: Pyodide dentro do Worker (watchdog vale também pra ele),
// carregado sob demanda do CDN oficial. Sem Worker, cai para o
// Pyodide na própria página, como antes (sem watchdog).
const PYODIDE_SCRIPT = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
const PYODIDE_INDEX = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
let pyodidePromise = null;

function carregarPyodide() {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async () => {
    if (typeof document === "undefined") throw new Error("sem DOM para carregar o Pyodide");
    if (typeof globalThis.loadPyodide !== "function") {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = PYODIDE_SCRIPT;
        script.onload = resolve;
        script.onerror = () => reject(new Error("falha ao baixar o Pyodide"));
        document.head.appendChild(script);
      });
    }
    return globalThis.loadPyodide({ indexURL: PYODIDE_INDEX });
  })();
  pyodidePromise.catch(() => { pyodidePromise = null; });
  return pyodidePromise;
}

function converterPython(valor) {
  if (valor && typeof valor.toJs === "function") {
    const js = valor.toJs({ dict_converter: Object.fromEntries });
    valor.destroy?.();
    return js;
  }
  return valor;
}

const PYODIDE_NAO_CARREGOU = [{
  ok: false,
  detalhe: "Pyodide não carregou (sem internet?). Use o gabarito e a autocorreção honesta.",
}];

// Executa o código do usuário num namespace novo por teste e chama a
// função pelo nome (campo funcao): {args, esperado} vira
// funcao(*args) com args/esperado em JSON compatível;
// {codigo, esperado} executa o cenário e lê a variável `resultado`.
// Nunca lança: sem internet/Pyodide, retorna o aviso de autocorreção.
export async function rodarTestesPython(desafio, codigo) {
  const { nome, testes } = prepararTestes(desafio);
  if (!testes.length) return SEM_TESTES;
  const viaWorker = await executarEmWorker(
    {
      linguagem: "Python", codigo, nome, testes,
      pyodideScript: PYODIDE_SCRIPT, pyodideIndex: PYODIDE_INDEX,
    },
    LIMITE_CARGA_PYTHON_MS, LIMITE_TESTE_PYTHON_MS);
  if (viaWorker === "erro-carga") return PYODIDE_NAO_CARREGOU;
  if (viaWorker) return viaWorker;
  let pyodide;
  try {
    pyodide = await carregarPyodide();
  } catch {
    return PYODIDE_NAO_CARREGOU;
  }
  const resultados = [];
  for (const teste of testes) {
    const namespace = pyodide.toPy({});
    try {
      pyodide.runPython(codigo, { globals: namespace });
      let obtido;
      if (teste.codigo) {
        pyodide.runPython(teste.codigo, { globals: namespace });
        obtido = converterPython(namespace.get("resultado"));
        if (obtido === undefined) {
          throw new Error("o cenário do teste não definiu a variável resultado");
        }
      } else {
        if (!nome) throw new Error("não achei o nome da função deste desafio");
        namespace.set("__args_json", JSON.stringify(teste.args));
        pyodide.runPython(
          `import json as __json\nresultado = ${nome}(*__json.loads(__args_json))`,
          { globals: namespace });
        obtido = converterPython(namespace.get("resultado"));
      }
      const ok = iguais(obtido, teste.esperado);
      resultados.push({
        ok,
        detalhe: ok
          ? `${teste.chamada} = ${formatar(obtido)}`
          : `${teste.chamada}: esperado ${formatar(teste.esperado)}, obtido ${formatar(obtido)}`,
      });
    } catch (erro) {
      const linhas = String(erro?.message ?? erro).trim().split("\n").filter(Boolean);
      resultados.push({ ok: false, detalhe: `Erro: ${linhas[linhas.length - 1] ?? "erro desconhecido"}` });
    } finally {
      namespace.destroy?.();
    }
  }
  return resultados;
}
