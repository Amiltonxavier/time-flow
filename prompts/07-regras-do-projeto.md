# Prompt 7 — Regras do projeto

> Regras obrigatórias de arquitetura, organização e qualidade para **toda** implementação (front-end e qualquer código novo). Nenhum código é considerado concluído sem respeitar estas regras. Leia também: [06 — Arquitetura do front-end](06-arquitetura.md), [04 — Ferramentas e stack](04-ferramentas-stack.md).

---

## 1. Regra Geral de Arquitetura

1. A arquitetura do projeto deve seguir obrigatoriamente o padrão Feature-Driven Architecture.
2. O código deve ser organizado por domínio/feature, e não por tipo técnico global.
3. Cada feature deve concentrar os seus componentes, hooks, serviços, tipos, schemas, páginas e regras de negócio.
4. Não criar estruturas globais para funcionalidades que pertencem claramente a uma feature.
5. Código compartilhado entre múltiplas features deve permanecer em áreas compartilhadas (shared, components, lib, utils, etc.), conforme a responsabilidade.
6. Uma feature não deve depender diretamente dos detalhes internos de outra feature.
7. Dependências entre features devem ocorrer através de interfaces, serviços ou componentes públicos bem definidos.
8. Evitar acoplamento entre módulos.
9. Não duplicar lógica de negócio.
10. Antes de criar uma nova função, componente, hook ou utilitário, verificar se já existe uma implementação reutilizável.

## 2. Regra de Organização de Features

1. Cada feature deve possuir uma pasta própria.
2. A estrutura interna deve refletir as responsabilidades da feature.
3. A feature deve conter apenas arquivos relacionados ao seu domínio.
4. Arquivos específicos de uma feature não devem ser colocados em pastas globais.
5. Componentes específicos devem permanecer dentro da própria feature.
6. Hooks específicos devem permanecer dentro da própria feature.
7. Schemas específicos devem permanecer dentro da própria feature.
8. Serviços específicos devem permanecer dentro da própria feature.
9. Tipos específicos devem permanecer dentro da própria feature.
10. Helpers específicos devem permanecer dentro da própria feature.
11. Utilitários genéricos devem ser promovidos para área compartilhada somente quando houver reutilização real.

## 3. Regra de Nomenclatura de Arquivos

1. Todos os nomes de arquivos devem utilizar kebab-case.
2. O formato obrigatório é: `palavra-palavra.ts`.
3. Não utilizar camelCase em nomes de arquivos.
4. Não utilizar PascalCase em nomes de arquivos.
5. Não utilizar espaços.
6. Não utilizar acentos.
7. Não utilizar nomes genéricos quando um nome específico for possível.
8. O nome do arquivo deve representar claramente sua responsabilidade.
9. Arquivos devem possuir uma única responsabilidade principal.

## 4. Regra de Nomenclatura de Pastas

1. Todas as pastas devem utilizar kebab-case.
2. A estrutura das pastas deve representar o domínio e a responsabilidade.
3. Não criar pastas genéricas sem necessidade.
4. Não criar níveis de diretórios apenas para aumentar a organização visual.
5. A profundidade da estrutura deve ser mantida controlada e coerente.

## 5. Regra de Componentes

1. Componentes devem possuir responsabilidade única.
2. Componentes específicos de uma feature devem permanecer dentro da feature.
3. Componentes reutilizados por várias features devem permanecer na camada compartilhada.
4. Não colocar regras de negócio complexas diretamente em componentes de apresentação.
5. Componentes devem priorizar composição em vez de duplicação.
6. Não criar componentes excessivamente grandes.
7. Componentes devem receber dados e comportamentos por propriedades quando isso favorecer reutilização e testabilidade.
8. Componentes compartilhados não devem conhecer regras específicas de uma feature.

## 6. Regra de Hooks

1. Hooks devem possuir uma responsabilidade clara.
2. Hooks específicos de uma feature devem permanecer dentro da feature.
3. Hooks compartilhados devem conter apenas lógica realmente reutilizável.
4. Não utilizar hooks como depósitos de lógica sem organização.
5. Hooks de consulta devem permanecer separados de hooks responsáveis por mutações quando isso melhorar a clareza.
6. Não duplicar chamadas à API em múltiplos hooks.
7. Toda lógica reutilizável deve possuir uma única fonte de verdade.

## 7. Regra de Serviços

1. Serviços devem encapsular comunicação com APIs e integrações externas.
2. Componentes não devem realizar chamadas HTTP diretamente quando existir uma camada de serviço.
3. Serviços devem possuir responsabilidades bem definidas.
4. Não misturar regras de apresentação com comunicação de API.
5. Serviços específicos devem permanecer dentro da respectiva feature.
6. Serviços compartilhados devem ser utilizados somente quando a responsabilidade for realmente transversal.

## 8. Regra de Tipos

1. Tipos devem ser definidos próximos ao domínio que representam.
2. Tipos específicos de uma feature devem permanecer dentro da feature.
3. Tipos compartilhados devem permanecer em uma camada comum.
4. Evitar duplicação de interfaces e tipos.
5. Não utilizar `any` quando existir uma alternativa tipada.
6. Tipos devem representar corretamente o contrato dos dados.
7. Tipos de API não devem ser confundidos automaticamente com tipos de UI ou domínio quando suas responsabilidades forem diferentes.

## 9. Regra de Schemas e Validação

1. Toda entrada externa deve ser validada quando necessário.
2. Schemas devem permanecer próximos ao domínio que validam.
3. Validações não devem ser duplicadas em múltiplos pontos.
4. Regras de validação compartilhadas devem possuir uma única implementação.
5. A validação de dados não deve depender exclusivamente da interface.
6. Dados provenientes de API, formulários ou integrações externas devem ser tratados como não confiáveis até serem validados.

## 10. Regra de Helpers e Utils

1. `utils` deve conter somente funções realmente genéricas.
2. `helpers` devem permanecer associados ao domínio quando forem específicos.
3. Não utilizar `utils` como pasta para código sem classificação.
4. Não mover uma função para `utils` apenas para facilitar um import.
5. Funções devem possuir responsabilidade única.
6. Funções puras devem ser preferidas quando possível.
7. Não duplicar funções com comportamentos equivalentes.

## 11. Regra de Páginas e Rotas

1. Páginas devem pertencer à feature correspondente.
2. Rotas devem apontar para a feature responsável pelo domínio.
3. A página não deve concentrar regras de negócio complexas.
4. A página deve funcionar como composição da interface e integração dos elementos necessários.
5. Componentes específicos devem permanecer na feature.
6. A definição da rota não deve conter lógica que deveria pertencer ao domínio.

## 12. Regra de Imports

1. Imports devem utilizar os aliases oficiais configurados no projeto quando disponíveis.
2. Evitar caminhos relativos excessivamente longos.
3. Não criar dependências circulares.
4. Imports devem respeitar a hierarquia arquitetural.
5. Uma camada inferior não deve depender de uma camada superior de forma indevida.
6. Imports internos de uma feature devem permanecer preferencialmente dentro do próprio domínio.
7. Não importar diretamente arquivos internos de outra feature quando existir uma API pública do módulo.

## 13. Regra de Exports

1. Cada feature deve controlar o que expõe externamente.
2. Implementações internas não devem ser exportadas sem necessidade.
3. Utilizar arquivos de entrada públicos (`index.ts`) quando isso melhorar o encapsulamento.
4. Não exportar componentes, funções ou tipos apenas por conveniência.
5. O que não faz parte da API pública da feature deve permanecer privado.

## 14. Regra de Estado

1. O estado deve permanecer o mais próximo possível de onde é utilizado.
2. Estado local deve ser utilizado quando não houver necessidade de compartilhamento.
3. Estado global deve ser utilizado somente quando existir necessidade real de compartilhamento.
4. Estado derivado não deve ser armazenado quando puder ser calculado.
5. Não duplicar a mesma informação em múltiplos stores.
6. Cada domínio deve possuir uma fonte de verdade para seus dados.

## 15. Regra de API e Dados

1. A API deve ser acessada através da camada apropriada.
2. Não espalhar lógica de transformação de resposta da API pela interface.
3. Transformações necessárias devem possuir uma única implementação.
4. Estados de carregamento, erro e sucesso devem ser tratados explicitamente.
5. Não assumir que respostas da API sempre estarão completas ou corretas.
6. Contratos da API devem ser refletidos corretamente nos tipos e schemas.

## 16. Regra de Reutilização

1. Antes de criar código novo, procurar código existente com a mesma responsabilidade.
2. Reutilizar componentes, hooks, serviços e utilitários existentes quando forem adequados.
3. Não duplicar código para resolver pequenas variações.
4. Não criar abstrações prematuras.
5. A abstração deve surgir de uma necessidade real de reutilização ou manutenção.
6. Código duplicado deve ser avaliado antes da implementação de novas funcionalidades.

## 17. Regra de Responsabilidade

1. Cada arquivo deve possuir uma responsabilidade clara.
2. Cada função deve possuir uma responsabilidade clara.
3. Cada componente deve possuir uma responsabilidade clara.
4. Cada módulo deve possuir uma responsabilidade clara.
5. Evitar arquivos que concentrem múltiplos domínios.
6. Evitar funções gigantes.
7. Evitar componentes gigantes.
8. Evitar arquivos que se tornem pontos centrais de lógica não relacionada.

## 18. Regra de Dependências

1. Utilizar somente dependências necessárias.
2. Não adicionar bibliotecas para resolver problemas simples que podem ser resolvidos pelo próprio projeto.
3. Dependências devem possuir justificativa técnica.
4. Não duplicar bibliotecas com responsabilidades semelhantes.
5. Novas dependências devem respeitar a arquitetura existente.
6. Não permitir que uma biblioteca determine indevidamente a arquitetura do projeto.

## 19. Regra de Código

1. O código deve priorizar legibilidade, previsibilidade e manutenção.
2. Preferir soluções simples.
3. Evitar abstrações desnecessárias.
4. Evitar código duplicado.
5. Evitar efeitos colaterais desnecessários.
6. Evitar valores mágicos.
7. Evitar condicionais excessivamente complexas.
8. Evitar funções com múltiplas responsabilidades.
9. Não utilizar comentários para justificar código mal estruturado; primeiro melhorar a estrutura.
10. Comentários devem explicar decisões ou regras que não sejam evidentes pelo código.

## 20. Regra de Testes

1. Toda regra de negócio relevante deve possuir testes.
2. Toda funcionalidade crítica deve possuir testes.
3. Toda geração de arquivos deve possuir testes de validação da saída.
4. Testes devem validar comportamento, não implementação interna.
5. Testes devem permanecer próximos ao domínio correspondente quando a estrutura do projeto permitir.
6. Não considerar uma funcionalidade concluída sem os testes necessários.
7. A cobertura mínima exigida pelo projeto deve ser mantida acima de 80%.
8. Novas funcionalidades não devem reduzir a cobertura abaixo do limite definido.

## 21. Regra de Documentação

1. Documentação técnica deve permanecer dentro da pasta `docs`.
2. Documentação deve refletir o comportamento real do sistema.
3. Não documentar arquitetura que não existe no código.
4. Alterações arquiteturais relevantes devem atualizar a documentação correspondente.
5. Documentação duplicada deve ser evitada.
6. Nomes de documentos devem utilizar kebab-case.
7. Documentos devem possuir nomes claros e específicos.

## 22. Regra de Arquivos Gerados

1. Toda funcionalidade que gerar PDF, Excel, CSV, DOCX ou outro documento deve possuir testes específicos.
2. Os testes devem validar a existência do arquivo.
3. Os testes devem validar o formato esperado.
4. Os testes devem validar o conteúdo essencial.
5. Os testes devem validar os dados gerados.
6. Alterações no formato de saída devem atualizar os testes correspondentes.

## 23. Regra de Feature-Driven

1. O domínio é o principal critério de organização.
2. A feature deve ser capaz de concentrar sua lógica sem espalhá-la desnecessariamente pelo projeto.
3. A organização técnica (components, hooks, services, schemas, types) deve existir dentro do contexto do domínio quando o código for específico da feature.
4. Estruturas compartilhadas devem ser reservadas para responsabilidades verdadeiramente compartilhadas.
5. Não organizar o projeto exclusivamente por tecnologia.
6. Não criar uma pasta global contendo todos os componentes específicos de todas as features.
7. Não criar uma pasta global contendo todos os hooks específicos de todas as features.
8. Não criar uma pasta global contendo todos os serviços específicos de todas as features.

## 24. Regra de Evolução da Arquitetura

1. Toda nova funcionalidade deve respeitar a arquitetura existente.
2. Mudanças estruturais devem ser avaliadas antes da implementação.
3. Não criar exceções arquiteturais sem justificativa.
4. Exceções devem ser documentadas quando forem necessárias.
5. Refatorações devem reduzir complexidade, duplicação ou acoplamento.
6. A arquitetura deve evoluir com o domínio, sem criar complexidade antecipada.

## 25. Regra Final

1. Feature primeiro, tecnologia depois.
2. Domínio primeiro, organização técnica depois.
3. Uma responsabilidade por arquivo.
4. Uma fonte de verdade por regra.
5. Código específico permanece na feature.
6. Código realmente compartilhado permanece compartilhado.
7. Não duplicar.
8. Não abstrair sem necessidade.
9. Não criar dependências desnecessárias.
10. Não quebrar a arquitetura para resolver problemas locais.
11. Toda nova implementação deve respeitar estas regras antes de ser considerada concluída.