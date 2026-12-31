# Radar da Dengue

Protótipo de web app para denunciar focos do *Aedes aegypti* em Piripiri-PI e ajudar o agente de saúde a decidir qual visitar primeiro. Projeto individual do Hackathon Cidades Inteligentes (IFPI).

**Diferencial:** cada denúncia abre uma contagem regressiva até o possível nascimento de mosquitos. A fila põe na frente os focos que ainda dá tempo de eliminar.

> As denúncias de exemplo são fictícias. Nesta versão, os dados ficam no navegador (`localStorage`): cada pessoa vê apenas o que registrou no próprio aparelho. Abas do mesmo navegador compartilham os dados e se atualizam sozinhas.

## Triagem: resolver ou pedir visita

Muitos focos são simples, e esperar um agente seria pior do que resolver na hora. Por isso, o app pergunta primeiro: **é fácil para você resolver?**

- **Eu consigo resolver:** mostra o passo a passo para aquele tipo de foco. O morador confirma, e o foco nem entra na fila.
- **Preciso de ajuda:** vira denúncia com protocolo e entra na fila priorizada do agente.

Quem escolhe **Outro** pode escrever o que encontrou e vai direto para o pedido de ajuda. Só o agente vê esse texto.

As orientações se baseiam na [cartilha do Ministério da Saúde](https://www.gov.br/saude/pt-br/campanhas-da-saude/2022/combate-ao-mosquito-aedes-aegypti/acesse-as-pecas/cartilha-combate-ao-mosquito.pdf), nas [8 dicas](https://agenciagov.ebc.com.br/noticias/202412/confira-8-dicas-para-prevenir-os-focos-do-mosquito-com-apenas-10-minutos-por-semana) e nos [10 passos](https://agenciagov.ebc.com.br/noticias/202402/confira-10-passos-para-eliminar-focos-do-mosquito-da-dengue) do Ministério e no [material da Fiocruz](https://www.ioc.fiocruz.br/dengue/folder.pdf). Os avisos de quando pedir ajuda são cuidados definidos por este projeto.

As duas respostas têm ícone e evitam "sim" e "não", para não depender de vírgula nem de leitura fluente.

## Alerta da semana

Usa a previsão de chuva dos próximos 7 dias para agir antes de o foco aparecer. Mostra o que fazer antes e depois da chuva, em uma lista que recomeça toda segunda-feira. No painel, avisa o agente quando a chuva pode agravar focos pendentes.

| Nível | Regra |
| --- | --- |
| Atenção | 3 ou mais dias com chuva previstos, ou 30 mm somados |
| Cuidado | 1 ou 2 dias com chuva previstos, ou 10 mm nos últimos 7 dias |
| Calma | Nenhum dos casos acima |

Dia com chuva é o que tem previsão de 1 mm ou mais. **Os limites são escolhas deste projeto.** O alerta indica se o tempo favorece o mosquito; não prevê casos de dengue.

## Como executar

Requer Node.js 22 ou mais recente.

```bash
npm install
npm run dev     # abre em http://localhost:5173
npm test        # testes automatizados
npm run build   # gera a pasta dist/
```

Acesso de demonstração do agente: `agente@demo.local`, senha `demo1234`. O botão "Restaurar exemplos", no painel, volta aos dados iniciais.

Para demonstrar o fluxo completo, abra duas abas no mesmo navegador: o morador em **Denunciar** e o agente em **Área do agente**. A denúncia aparece na fila sem recarregar, e o resultado da visita aparece em **Acompanhar**.

## Funcionalidades

1. **Triagem** com orientação para eliminar focos simples.
2. **Denúncia** com tipo de foco, larvas, local no mapa ou GPS, foto e protocolo.
3. **Acompanhamento** pelo protocolo, com histórico de visitas.
4. **Mapa de risco** público, por áreas de cerca de 220 m, sem mostrar o endereço exato.
5. **Alerta da semana**, com previsão de chuva e cuidados.
6. **Painel do agente** com login, fila priorizada, contagem regressiva, registro da visita e indicadores.

## Como a prioridade é calculada

Do ovo ao adulto, o mosquito leva de 7 a 10 dias ([Fiocruz](https://www.ioc.fiocruz.br/dengue/folder.pdf)). O sistema conta o menor prazo, 7 dias, e desconta 2 quando o morador viu larvas.

| Critério | Máximo | Regra |
| --- | --- | --- |
| Prazo | 40 | Cresce a cada dia do ciclo. Vencido, cai para 25: o criadouro segue ativo, mas já pode ter gerado mosquitos |
| Tipo de foco | 20 | De 8 (outro) a 20 (caixa d'água) |
| Larvas | 15 | Se o morador viu larvas |
| Vizinhança | 15 | 5 pontos por foco pendente em até 150 m |
| Chuva | 10 | Proporcional à chuva de 7 dias, com máximo em 30 mm. Só conta para focos que enchem com chuva |

A partir de 65 pontos a prioridade é alta; a partir de 40, média. **Os pesos, os limites e o desconto por larvas são escolhas deste projeto**, não uma norma do Ministério da Saúde.

## Organização do código

| Pasta | Responsabilidade |
| --- | --- |
| `src/dominio` | Regras de negócio: prazo, prioridade, distância e indicadores. Não depende de tela nem de banco |
| `src/dados` | Acesso aos dados. As telas conhecem só a interface `Repositorio` |
| `src/servicos` | Clima (Open-Meteo), tratamento da foto e tarefas da semana |
| `src/paginas` e `src/componentes` | Telas em React |
| `src/config.ts` | Município: nome, coordenadas e zoom |

## Tecnologias

TypeScript, React, Vite, Vitest, Leaflet com mapas do [OpenStreetMap](https://www.openstreetmap.org/copyright) e chuva do [Open-Meteo](https://open-meteo.com/) (gratuito para uso não comercial, CC BY 4.0).

## Limitações

- Sem servidor, uma denúncia feita no celular não aparece no computador, e o login é só demonstrativo. Um banco de dados com login real é trabalho futuro: basta criar outra classe com a interface `Repositorio`.
- A contagem é uma estimativa: a temperatura altera o ciclo e a idade real do foco é desconhecida.
- A eliminação pelo morador é autodeclarada: ninguém confere se o foco acabou.
- A chuva e a previsão são as mesmas para toda a cidade, e a previsão pode errar.
- As tarefas marcadas no alerta ficam só no aparelho da pessoa.

## Uso de inteligência artificial

O código, os testes e este texto foram produzidos com o Claude (Anthropic), a partir das decisões do autor sobre problema, solução, município e tecnologia.
