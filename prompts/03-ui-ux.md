# Prompt 3 - UI/UX, DESIGN SYSTEM E REGRAS VISUAIS DA TIMEFLOW

Este documento define as regras obrigatórias de UI/UX, Design System, responsividade, navegação, componentes e comportamento visual da TimeFlow.

Leia também:

01-funcionamento-regras-negocio.md
02-integracao-api.md
04-ferramentas-stack.md
05-plano-implementacao.md
06-arquitetura.md
07-regras-do-projeto.md
1. PRINCÍPIOS FUNDAMENTAIS

A interface da TimeFlow deve seguir obrigatoriamente estes princípios:

KISS — Keep It Simple
Manter a interface simples.
Não adicionar elementos que não tenham uma função clara.
Não criar interações complexas quando uma interação simples resolver o problema.
Não criar abstrações visuais desnecessárias.
Não sobrecarregar o utilizador com opções.
Priorizar clareza sobre decoração.
Cada tela deve responder claramente:
Onde estou?
O que posso fazer?
O que aconteceu?
Qual é o próximo passo?
Don't Make Me Think

A interface deve ser autoexplicativa.

O utilizador não deve precisar descobrir como utilizar uma funcionalidade.
A ação principal de cada tela deve ser evidente.
Os nomes dos botões devem descrever exatamente a ação.
Não utilizar ícones ambíguos sem contexto.
Não esconder funcionalidades importantes em menus desnecessários.
Não obrigar o utilizador a memorizar regras da aplicação.
Não utilizar padrões visuais diferentes para ações iguais.
Informações relacionadas devem permanecer agrupadas.
Estados, erros e consequências das ações devem ser claramente comunicados.
Consistência
O mesmo componente deve comportar-se da mesma forma em toda a aplicação.
A mesma ação deve possuir o mesmo nome.
O mesmo estado deve possuir o mesmo tratamento visual.
O mesmo espaçamento deve utilizar os mesmos tokens.
Não criar componentes visualmente semelhantes com implementações diferentes sem necessidade.
2. OBJETIVO DA INTERFACE

A TimeFlow é uma plataforma profissional de gestão de agendas.

A interface deve transmitir:

profissionalismo;
organização;
confiança;
simplicidade;
eficiência;
previsibilidade;
alta densidade de informação sem poluição visual.

A aplicação deve ser otimizada para utilização contínua durante várias horas.

A interface não deve parecer uma landing page, dashboard de marketing ou aplicação excessivamente decorativa.

3. RESPONSIVIDADE OBRIGATÓRIA

A aplicação deve ser verdadeiramente responsiva.

Não desenvolver apenas para desktop e adicionar pequenos ajustes para mobile.

A interface deve responder corretamente a:

monitores grandes;
notebooks;
tablets;
tablets em orientação vertical;
tablets em orientação horizontal;
smartphones pequenos;
smartphones grandes;
diferentes densidades de ecrã.

Não assumir uma largura fixa.

Não utilizar layouts que dependam de uma resolução específica.

Não permitir:

overflow horizontal acidental;
elementos cortados;
textos sobrepostos;
botões inacessíveis;
tabelas quebradas;
modais maiores que o viewport;
drawers impossíveis de fechar;
conteúdo escondido atrás do header ou sidebar.

Os componentes devem adaptar:

largura;
espaçamento;
tamanho;
quantidade de informação visível;
navegação;
tabelas;
formulários;
drawers;
modais;
menus.
4. LAYOUT PRINCIPAL

A aplicação deve possuir uma estrutura de layout consistente:

┌──────────────────────────────────────────────────────────┐
│                      HEADER                              │
├───────────────┬──────────────────────────────────────────┤
│               │                                          │
│   SIDEBAR     │                 MAIN                     │
│               │                                          │
│   Navegação   │              Conteúdo                   │
│               │                                          │
│               │                                          │
│               │                                          │
└───────────────┴──────────────────────────────────────────┘


O layout deve ocupar corretamente o viewport.

O conteúdo não deve provocar scroll global desnecessário.

5. SCROLL INDEPENDENTE

Esta é uma regra obrigatória.

Sidebar

O sidebar deve possuir scroll vertical independente.

O scroll do sidebar não deve mover o conteúdo principal.
O conteúdo principal não deve mover o sidebar.
O sidebar deve permanecer estruturalmente fixo durante a navegação.
Se os itens de navegação ultrapassarem a altura disponível, apenas o sidebar deve fazer scroll.
O scroll deve ser suave e previsível.
O footer/área inferior do sidebar deve permanecer acessível.
Main

O main também deve possuir scroll independente.

O conteúdo principal deve fazer scroll dentro da sua própria área.
O scroll do main não deve mover o sidebar.
O header deve permanecer estável quando essa for a intenção do layout.
Não utilizar scroll global do body para substituir o scroll interno da aplicação.
Regra estrutural

A estrutura deve considerar corretamente:

height: 100dvh;
overflow: hidden;


com áreas internas responsáveis pelo scroll.

Não utilizar 100vh de forma que provoque problemas em dispositivos móveis quando 100dvh for mais apropriado.

6. SIDEBAR

O sidebar deve ser:

simples;
previsível;
compacto;
organizado;
facilmente escaneável.

Itens:

Dashboard;
Agenda;
Pedidos de reunião;
Pessoas;
Locais;
Auditoria;
Utilizadores;
Papéis e permissões.

Os itens devem ser filtrados por permissão.

Exemplos:

audit:read → Auditoria;
user:read → Utilizadores.
Sidebar responsivo

Em telas menores:

o sidebar deve transformar-se em navegação móvel adequada;
não deve ocupar permanentemente grande parte da tela;
deve poder ser aberto e fechado;
deve manter a mesma hierarquia de navegação;
não deve duplicar funcionalidades desnecessariamente.
7. HEADER

O header deve conter:

título da página;
ações principais;
navegação contextual quando necessária;
avatar;
menu do utilizador.

O header não deve ficar visualmente carregado.

A ação principal deve possuir maior destaque que ações secundárias.

8. DESIGN SYSTEM

A TimeFlow deve possuir um Design System centralizado e reutilizável.

Não criar componentes visuais isoladamente em cada tela.

Antes de criar um novo componente visual, verificar se já existe um componente equivalente no Design System.

Princípios
uma fonte de verdade visual;
componentes reutilizáveis;
tokens centralizados;
comportamento consistente;
acessibilidade incorporada;
responsividade incorporada.
9. TOKENS

O Design System deve possuir tokens para:

cores;
tipografia;
espaçamento;
bordas;
raios;
tamanhos;
alturas;
largura;
estados;
breakpoints;
transições.

Exemplos:

background
foreground
primary
primary-foreground
secondary
muted
muted-foreground
border
input
ring
destructive
success
warning


Não espalhar valores visuais arbitrários pelo código.

Não criar dezenas de valores diferentes para o mesmo propósito.

10. PROIBIÇÃO ABSOLUTA DE SHADOW

É proibido utilizar box-shadow, drop-shadow ou qualquer efeito equivalente de sombra em qualquer componente ou tela.

Isso inclui:

cards;
botões;
modais;
drawers;
dropdowns;
popovers;
inputs;
tabelas;
sidebar;
header;
tooltips;
menus;
componentes de calendário;
elementos de destaque.

A hierarquia visual deve ser construída através de:

contraste;
bordas;
fundos;
espaçamento;
tipografia;
tamanho;
posição;
estados.

Não substituir shadow por outra técnica visual que tenha o mesmo objetivo de criar sombra.

11. BORDAS E SUPERFÍCIES

Utilizar superfícies de forma simples.

Priorizar:

fundo;
border;
contraste;
separadores;
espaçamento.

Evitar excesso de cards.

Não colocar cada informação dentro de um card.

Um card deve existir somente quando houver necessidade real de agrupar conteúdo.

12. TIPOGRAFIA

Utilizar uma fonte de sistema consistente, preferencialmente:

Inter;
ou equivalente adequada à aplicação.

Criar hierarquia clara para:

título;
subtítulo;
seção;
corpo;
label;
caption;
informação secundária.

Não utilizar muitos tamanhos diferentes.

Não utilizar tipografia decorativa.

13. CORES

Utilizar uma paleta neutra como base.

Utilizar uma única cor principal de marca.

Cores semânticas:

sucesso;
aviso;
perigo;
informação.

As cores devem comunicar estados.

Não utilizar cores apenas para decoração.

Eventos devem possuir cores por tipo, mas mantendo contraste e acessibilidade.

14. COMPONENTES BASE DO DESIGN SYSTEM

O Design System deve possuir componentes reutilizáveis para:

Button;
Input;
Textarea;
Select;
Combobox;
Checkbox;
Switch;
Radio;
Label;
Dialog;
Drawer;
Sheet;
Popover;
Dropdown;
Tooltip;
Table;
Badge;
Card;
Tabs;
Toast;
Alert;
Skeleton;
Spinner;
Calendar;
Date Picker;
Pagination;
Breadcrumb;
Empty State;
Error State;
Loading State;
Form;
Form Field;
Avatar;
Separator.

Os componentes devem ser acessíveis e responsivos por padrão.

15. BOTÕES

Os botões devem possuir hierarquia clara:

primário;
secundário;
outline;
ghost;
destructive.

Não utilizar dezenas de variantes sem necessidade.

A ação principal deve ser visualmente identificável.

Botões de ações destrutivas devem ser claramente identificados.

Durante uma operação:

desabilitar o botão quando necessário;
mostrar loading;
evitar múltiplos submits;
preservar feedback visual.
16. ÍCONES

Ícones devem complementar o texto.

Não utilizar ícones como substituto de texto quando a ação não for óbvia.

Ícones utilizados isoladamente devem possuir:

tooltip;
aria-label;
foco acessível.

Utilizar uma biblioteca de ícones consistente.

Não misturar estilos visuais de diferentes bibliotecas sem necessidade.

17. FORMULÁRIOS

Formulários devem ser simples e previsíveis.

Labels sempre visíveis quando necessário.
Campos relacionados devem permanecer agrupados.
Erros devem aparecer próximos ao campo.
Campos obrigatórios devem ser identificáveis.
Não esconder validações importantes.
Não limpar dados preenchidos sem confirmação.
Estados de loading devem ser claros.
O formulário deve preservar o conteúdo quando ocorrer erro.

Utilizar:

React Hook Form;
Zod;
schemas centralizados.
18. LOADING

Nunca apresentar tela branca durante carregamentos.

Utilizar:

skeleton;
loading contextual;
spinner pequeno em ações.

Evitar loading full-screen para chamadas de fundo.

A interface existente deve permanecer utilizável sempre que possível.

19. EMPTY STATES

Estados vazios devem explicar:

o que está vazio;
por que pode estar vazio;
qual ação o utilizador pode realizar.

Exemplo conceitual:

Sem eventos neste dia

Não existem eventos agendados para esta data.

[ Criar evento ]


Não utilizar apenas:

Nenhum resultado.

20. ERROS

Erros devem ser:

claros;
humanos;
acionáveis.

Não mostrar erros técnicos crus.

Não mostrar:

stack traces;
SQL;
request IDs;
mensagens internas;
exceções técnicas.

Quando apropriado:

Não foi possível carregar os eventos.

[Tentar novamente]


Erros de rede devem ser distinguíveis de erros de validação.

21. TOASTS E FEEDBACK

Utilizar toast para operações rápidas:

Evento criado;
Evento atualizado;
Pedido aprovado;
Alteração guardada.

Não utilizar toast para informações que precisam permanecer visíveis.

Mensagens importantes devem utilizar:

alert;
banner;
diálogo;
estado persistente.
22. MODAIS E DRAWERS

Utilizar modal somente quando for necessário interromper o fluxo.

Utilizar drawer quando o utilizador precisa consultar ou editar informação mantendo o contexto da página.

Não criar múltiplos níveis de modais.

Não abrir modal sobre modal sem necessidade real.

Todos os modais e drawers devem:

possuir fechamento claro;
suportar Esc;
possuir foco adequado;
funcionar em telas pequenas;
respeitar o viewport;
possuir scroll interno quando necessário.
23. ACESSIBILIDADE

A aplicação deve cumprir boas práticas de acessibilidade.

Obrigatório:

contraste adequado;
foco visível;
navegação por teclado;
labels;
aria-label quando necessário;
aria-describedby para mensagens de ajuda/erro;
role="alert" para erros relevantes;
estados de foco;
estados disabled;
estados loading acessíveis.

Não depender exclusivamente de cor para comunicar estados.

24. AGENDA

A Agenda é o núcleo da TimeFlow.

Deve possuir:

Dia;
Semana;
Mês;
Lista.

Deve permitir:

navegar entre datas;
voltar para Hoje;
alterar vista;
filtrar agendas;
filtrar tipos;
filtrar estados;
filtrar locais;
criar eventos.

A interface deve priorizar leitura rápida.

25. INTERAÇÃO DA AGENDA

Clique em evento:

→ abrir drawer de detalhes.

Clique em espaço vazio:

→ abrir criação de evento com horário preenchido.

Não implementar arrastar para alterar horários nesta fase.

Alterações de horário devem passar pelo fluxo apropriado e exigir motivo quando definido pelas regras de negócio.

26. EVENTOS

Cada evento deve apresentar claramente:

hora;
título;
tipo;
local;
estado;
prioridade quando relevante.

Margens de preparação e encerramento devem ser visualmente distinguíveis do período principal.

BLOCK e RESERVED_TIME devem possuir aparência própria de bloqueio.

27. ECRÃS

Devem ser implementados:

Login;
Dashboard;
Agenda;
Formulário de evento;
Drawer de evento;
Pedidos de reunião;
Pessoas;
Locais;
Auditoria;
Utilizadores;
Papéis e permissões;
Disponibilidade.

Cada tela deve utilizar o Design System.

Não criar estilos específicos quando um componente existente resolver o problema.

28. DASHBOARD

O Dashboard deve apresentar apenas informação útil.

Deve conter:

saudação;
data;
próximos eventos;
pedidos pendentes quando permitido;
atalhos principais.

Não transformar o Dashboard em uma coleção de gráficos apenas para preencher espaço.

29. RESPONSIVIDADE DE TABELAS

Tabelas devem possuir comportamento definido para telas pequenas.

Não permitir que uma tabela quebre o layout inteiro.

Quando necessário:

scroll horizontal apenas na área da tabela;
colunas prioritárias;
versão compacta;
transformação para lista/card em telas muito pequenas.

O restante da aplicação não deve sofrer overflow por causa de uma tabela.

30. RESPONSIVIDADE DE FORMULÁRIOS

Desktop:

utilizar duas ou mais colunas quando fizer sentido.

Mobile:

campos devem ocupar a largura disponível;
colunas devem transformar-se em uma única coluna;
ações devem permanecer acessíveis;
botões importantes devem possuir tamanho adequado para toque.

Não utilizar formulários com largura fixa.

31. RESPONSIVIDADE DE MODAIS E DRAWERS

No desktop:

modal/drawer deve utilizar largura adequada ao conteúdo.

No mobile:

deve adaptar-se ao viewport;
não ultrapassar a tela;
possuir scroll interno;
manter ações acessíveis;
não criar overflow horizontal.
32. NAVEGAÇÃO POR TECLADO

Atalhos:

N → novo evento;
T → Hoje;
Esc → fechar modal/drawer;
← → período anterior;
→ → próximo período.

Os atalhos não devem interferir quando o utilizador estiver digitando em:

input;
textarea;
select;
editor.
33. DATAS E IDIOMA

Toda a interface deve estar em português de Portugal (PT-PT).

Utilizar:

Intl.DateTimeFormat('pt-PT')


Formato esperado:

20/08/2026
14:30
quinta-feira, 20 de agosto


Enums da API permanecem em inglês.

Exemplo:

MEETING → Reunião
CONFIRMED → Confirmado
CANCELLED → Cancelado

34. ESTADOS DE EVENTOS

Utilizar labels PT-PT:

Rascunho;
Solicitado;
Confirmado;
Em curso;
Concluído;
Cancelado;
Não compareceu.

Pedidos:

Pendente;
Aprovado;
Recusado;
Cancelado;
Expirado.
35. FILTROS

Filtros devem ser:

fáceis de localizar;
fáceis de remover;
consistentes;
responsivos.

O utilizador deve conseguir perceber quais filtros estão ativos.

Deve existir forma clara de limpar filtros.

36. PERFORMANCE VISUAL

A interface deve permanecer rápida.

Evitar:

renders desnecessários;
componentes gigantes;
listas sem paginação quando o volume for grande;
animações excessivas;
efeitos visuais pesados;
carregamentos bloqueantes.

Animações devem ser discretas e funcionais.

Não utilizar animação apenas para decoração.

37. NÃO FAZER

É proibido:

utilizar box-shadow;
utilizar drop-shadow;
criar sombras artificiais;
criar UI excessivamente decorativa;
criar gradientes sem necessidade;
utilizar excesso de cards;
criar componentes duplicados;
criar estilos diferentes para a mesma ação;
criar layouts dependentes de resolução;
permitir overflow horizontal global;
utilizar loading full-screen sem necessidade;
mostrar erros técnicos;
esconder ações importantes;
criar navegação confusa;
utilizar ícones ambíguos sem label/tooltip;
criar componentes específicos de uma feature fora da feature sem justificativa;
criar estilos visuais fora do Design System sem necessidade;
adicionar bibliotecas apenas para resolver problemas simples;
sacrificar usabilidade para obter aparência visual.
38. REGRA DE IMPLEMENTAÇÃO

Antes de criar qualquer componente ou tela:

Verificar se existe componente equivalente no Design System.
Verificar se existe token adequado.
Verificar se existe padrão visual já utilizado.
Verificar se a funcionalidade pertence a uma feature existente.
Reutilizar antes de criar.
Compor antes de duplicar.
Simplificar antes de abstrair.
39. REGRA DE QUALIDADE

Uma tela só está concluída quando:

funciona em desktop;
funciona em tablet;
funciona em mobile;
não possui overflow indevido;
sidebar possui scroll independente;
main possui scroll independente;
não utiliza shadow;
utiliza o Design System;
possui estados de loading;
possui estado vazio;
possui tratamento de erro;
possui feedback das ações;
possui navegação por teclado quando aplicável;
possui contraste adequado;
mantém consistência visual;
não possui elementos desnecessários.
40. REGRA FINAL

A TimeFlow deve seguir permanentemente:

KISS.

Don't Make Me Think.

Feature-driven.

Design System first.

Mobile responsive by default.

Sidebar com scroll independente.

Main com scroll independente.

Sem shadow em nenhum lugar.

Uma linguagem visual única.

Uma interação previsível.

Uma fonte de verdade para componentes e tokens.

Reutilizar antes de criar.

Simplificar antes de complicar.

A interface deve servir ao utilizador, e não obrigar o utilizador a adaptar-se à interface.