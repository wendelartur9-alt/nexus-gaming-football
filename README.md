# NEXUS GAMING FOOTBALL

Jogo de gerenciamento de futebol em desenvolvimento, com interface responsiva e suporte inicial a PWA.

## Funcionalidades implementadas
- Criação do clube com nome personalizado e escolha de um capitão Épico fictício.
- Elenco inicial com 11 jogadores Common (overall 60–65) e um capitão Épico.
- Salvamento local da carreira no navegador usando localStorage.
- Painel de carreira, moedas, diamantes, elenco e histórico de partidas.
- Simulação de partidas com três resultados possíveis: vitória, empate e derrota.
- Recompensas: vitória = 100 moedas + 50 diamantes; empate = 50 moedas + 25 diamantes; derrota = 25 moedas + 15 diamantes.
- Mercado com oito jogadores fictícios; renova automaticamente depois de cada partida.
- Contratação de jogadores usando moedas, com preço conforme raridade e overall.
- Centro de treinamento com especialidades técnica, física e tática.
- Treinadores Common (25 diamantes/1 jogador), Rare (50/2 jogadores) e Legendary (100/3 jogadores), selecionando atletas elegíveis aleatoriamente.
- Evolução limitada a +10 overall por jogador.
- Campo 2D interativo com movimentação, passe, chute, recuperação de bola e cobranças funcionais de lateral, escanteio e tiro de meta.
- Estrutura visual de 10 divisões com 30 clubes por divisão.
- Painel informativo da Champions League com 36 clubes e fase de liga.
- Carta visual de Lenda; overall das Lendas: 90–99, com desbloqueio planejado após conquistar a Série A.
- Manifesto PWA, service worker e workflow GitHub Actions para Pages.

## Como testar
1. Abra `index.html` em um navegador.
2. Crie o clube e selecione o capitão.
3. Na tela do clube, clique em **Jogar partida**.
4. Confira o placar, as recompensas e o mercado renovado.
5. Contrate um jogador se tiver moedas suficientes.
6. Durante a partida, use Espaço ou J para cobrar laterais, escanteios e tiros de meta quando aparecer a indicação.\n7. Atualize a página: saldo, elenco e histórico devem permanecer salvos.

## Próximas etapas
Evolução técnica/física/tática, treinadores, calendário e tabela completa da divisão, promoção/rebaixamento, temporadas, taças, medalhas e competições ainda precisam ser implementados.

## Perfil e estatísticas\n- Perfil do clube com partidas, vitórias, empates, derrotas e medalhas de ouro, prata e bronze.\n\n## Estado do projeto
Versão alpha avançada com carreira, partidas 2D interativas, liga de 30 clubes, tabela, progressão de divisões, treinamento, mercado e suporte PWA. Ainda requer testes de navegador e conclusão dos torneios eliminatórios e da experiência de goleiros antes de ser considerada versão final.


### Partidas 2D interativas
- Campo 2D em Canvas com movimentação do atleta por teclado e controles de toque.
- Passe e chute acionados pelo jogador; companheiros e adversários com movimentação básica.
- Posse de bola, recuperação, gols, laterais, escanteios e tiros de meta.
- Partida com cronômetro e placar real da sessão, conectado às recompensas e ao histórico da carreira.
