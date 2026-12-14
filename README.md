# NEXUS GAMING FOOTBALL

Jogo de gestão e futebol em desenvolvimento, com carreira local, partidas 2D interativas e suporte PWA.

## Sistemas implementados
- Fundação do clube, nome personalizado e escolha de um capitão Épico.
- Elenco inicial com 11 jogadores Common (overall 60–65) e um capitão Épico.
- Salvamento da carreira no navegador com localStorage.
- Perfil do clube com partidas, vitórias, empates, derrotas e medalhas de ouro, prata e bronze.
- Campo 2D em Canvas com movimentação por teclado e toque, passe, chute, desarme, adversários, goleiros e defesas.
- Laterais, escanteios e tiros de meta com reinício da jogada.
- Partidas rápidas de 90 minutos simulados em 90 segundos reais.
- Recompensas por resultado: vitória = 100 moedas + 50 diamantes; empate = 50 moedas + 25 diamantes; derrota = 25 moedas + 15 diamantes.
- Liga com 30 clubes, 29 rodadas, 15 partidas simuladas por rodada e classificação por pontos, saldo de gols e gols marcados.
- Promoção para os 3 primeiros e rebaixamento dos 3 últimos.
- Mercado com 8 ofertas por janela, com raridades ajustadas à divisão.
- Lendas com overall 90–99 disponíveis no mercado após conquistar a Série A. Cada oferta de Lenda custa entre 1.200 e 1.500 moedas nesta versão.
- Treinamento técnico, físico e tático; treinadores Common (25 diamantes/1 jogador), Rare (50/2) e Legendary (100/3); limite total de +10 overall por jogador.
- Champions League com 36 participantes: 30 vagas diretas (3 por divisão) e 6 vagas para os melhores quartos colocados. Fase de liga com 8 partidas e etapas eliminatórias.
- Mundial de Clubes desbloqueado ao conquistar a Champions League.
- Copa do Mundo disponível a cada 4 temporadas.
- Ao conquistar a Série A, o ciclo reinicia na Série C.
- Manifesto PWA, service worker e workflow GitHub Actions para GitHub Pages.

## Como jogar
1. Crie seu clube e escolha o capitão.
2. Em **Competição**, escolha o Campeonato da divisão ou um torneio que esteja desbloqueado.
3. Use as setas ou WASD para movimentar o atleta.
4. Pressione Espaço para passar ou cobrar uma reposição.
5. Pressione J para chutar ou cobrar uma reposição.
6. Pressione E para tentar um desarme quando o adversário estiver com a bola.
7. No celular, use o direcional de toque e os botões de ação.
8. Confira a classificação, o mercado, o treinamento e o perfil.

## Publicação e instalação
O repositório inclui o workflow `.github/workflows/deploy.yml`. Para publicar, abra **Settings → Pages** no repositório e selecione **GitHub Actions** em **Build and deployment → Source**. Depois, abra a aba **Actions** e execute o workflow **Deploy Nexus Gaming Football**. A instalação PWA fica disponível no navegador após a primeira publicação HTTPS bem-sucedida.

## Limitações conhecidas da versão
- O campo e a partida são um protótipo 2D, não um jogo 3D comparável a Dream League Soccer.
- A IA dos adversários e goleiros usa regras simplificadas.
- A tabela dos clubes rivais e a classificação das fases de torneio usam simulação local; não existe multiplayer nem servidor online.
- A carreira é salva apenas no navegador e dispositivo em que foi criada.
- Esta versão precisa de teste real em navegador e celular após a publicação.
