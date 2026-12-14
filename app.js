const DIVISIONS=["10ª DIVISÃO","9ª DIVISÃO","8ª DIVISÃO","7ª DIVISÃO","6ª DIVISÃO","5ª DIVISÃO","4ª DIVISÃO","SÉRIE C","SÉRIE B","SÉRIE A"];
const SAVE_KEY="nexusFootballCareerV1";
const $=selector=>document.querySelector(selector);
const firstNames=["Lucas","Enzo","Rafael","Davi","Caio","Noah","Bruno","Theo","Pedro","Gustavo","Andre","Vitor","Miguel","Arthur","Heitor","Ian","Samuel","Daniel","Matheus","Breno"];
const lastNames=["Costa","Alves","Rocha","Mendes","Lima","Barros","Nunes","Souza","Pereira","Ribeiro","Oliveira","Santos"];
const positions=["GOL","ZAG","ZAG","LAT","LAT","VOL","MC","MEI","PE","PD","ATA"];
const captainData={"Kai Nakamura":{overall:88,position:"MEI",initials:"KN"},"Mateo Silva":{overall:87,position:"ATA",initials:"MS"},"Leon Fischer":{overall:86,position:"ZAG",initials:"LF"}};
const opponentNames=["Atlético Vale","União Central","Real Serrano","Esporte Clube Aurora","Ferroviário Azul","Porto Dourado","Estrela do Norte","Nacional da Serra","Desportivo Imperial","Vila Nova FC"];
const divisionTrack=$("#divisionTrack");
DIVISIONS.forEach((division,index)=>{const item=document.createElement("div");item.className="division-item"+(index>=7?" top":"");item.innerHTML=`<strong>${division.replace(" DIVISÃO","")}</strong><small>30 CLUBES</small>`;divisionTrack.appendChild(item);});
function createStarterSquad(captain){const squad=[];positions.forEach((position,index)=>{const overall=60+(index%6);squad.push({id:"player-"+(index+1),name:firstNames[index]+" "+lastNames[(index*3)%lastNames.length],position,overall,baseOverall:overall,upgrades:{technical:0,physical:0,tactical:0},rarity:"COMMON",type:"common"});});const data=captainData[captain];squad.push({id:"captain-1",name:captain,position:data.position,overall:data.overall,baseOverall:data.overall,upgrades:{technical:0,physical:0,tactical:0},rarity:"EPIC",type:"epic",initials:data.initials});return squad;}
function randomItem(items){return items[Math.floor(Math.random()*items.length)];}

const TEAM_NAMES=["Atlético Vale","União Central","Real Serrano","Esporte Clube Aurora","Ferroviário Azul","Porto Dourado","Estrela do Norte","Nacional da Serra","Desportivo Imperial","Vila Nova FC","Acadêmicos do Sul","Grêmio das Colinas","Juventude Imperial","Racing do Litoral","Sporting Aurora","Monte Azul FC","Capital Esporte","Atlético das Águas","União do Oeste","Real Horizonte","Pioneiros FC","Santa Vitória","Deportivo Central","Estrela Dourada","Náutico Serrano","Independente FC","Fortaleza do Vale","Cruzeiro das Pedras","Atlético Imperial"];
function makeLeagueTeams(clubName){
 const names=TEAM_NAMES.filter(name=>name!==clubName).slice(0,29);while(names.length<29)names.push("Clube Regional "+(names.length+1));
 return [{name:clubName,isUser:true,power:0,played:0,wins:0,draws:0,losses:0,gf:0,ga:0,points:0},...names.map((name,i)=>({name,isUser:false,power:58+(i*7%15),played:0,wins:0,draws:0,losses:0,gf:0,ga:0,points:0}))];
}

function makeRivalDivisionTable(divisionIndex){
 const suffix=DIVISIONS[divisionIndex].replace(" DIVISÃO","");
 const names=TEAM_NAMES.slice(0,29).map(name=>name+" · "+suffix);names.push("Clube Regional · "+suffix);
 return names.map(name=>{
  const wins=5+Math.floor(Math.random()*19),draws=Math.floor(Math.random()*(30-wins)),played=29,losses=played-wins-draws;
  return{name,isUser:false,played,wins,draws,losses,gf:20+Math.floor(Math.random()*51),ga:20+Math.floor(Math.random()*51),points:wins*3+draws};
 });
}
function makeRivalDivisionTables(activeIndex){return Array.from({length:10},(_,index)=>index===activeIndex?null:makeRivalDivisionTable(index));}
function makeSchedule(){
 let order=Array.from({length:30},(_,i)=>i),schedule=[];
 for(let round=0;round<29;round++){
  const matches=[];for(let i=0;i<15;i++){const a=order[i],b=order[29-i];matches.push(round%2?[b,a]:[a,b]);}
  schedule.push(matches);const fixed=order[0],tail=order.slice(1);tail.unshift(tail.pop());order=[fixed,...tail];
 }
 return schedule;
}
function setNextOpponent(){
 if(!career||!career.schedule||career.round>29)return;
 const match=career.schedule[career.round-1].find(pair=>pair.includes(0));
 const opponentIndex=match?match.find(index=>index!==0):1;
 career.nextOpponent=career.leagueTeams[opponentIndex].name;
 career.opponentPower=career.leagueTeams[opponentIndex].power||62;
}
function divisionName(){return DIVISIONS[Math.max(0,Math.min(9,career?.divisionIndex||0))];}
function sortLeague(teams){return [...teams].sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.name.localeCompare(b.name));}
function applyLeagueResult(team,forGoals,againstGoals){
 team.played++;team.gf+=forGoals;team.ga+=againstGoals;
 if(forGoals>againstGoals){team.wins++;team.points+=3;}
 else if(forGoals===againstGoals){team.draws++;team.points++;}
 else team.losses++;
}
function finishLeagueSeason(){
 const table=sortLeague(career.leagueTeams),position=table.findIndex(team=>team.isUser)+1;
 let message="Temporada encerrada: "+position+"º lugar.";
 const current=career.divisionIndex;
 const allTables=Array.from({length:10},(_,index)=>index===current?career.leagueTeams:(career.rivalTables?.[index]||makeRivalDivisionTable(index)));
 const automatic=allTables.flatMap((divisionTable,index)=>sortLeague(divisionTable).slice(0,3).map(team=>({...team,division:DIVISIONS[index]})));
 const fourthPlaces=allTables.map((divisionTable,index)=>({...sortLeague(divisionTable)[3],division:DIVISIONS[index]})).sort((a,b)=>b.points-a.points||((b.gf-b.ga)-(a.gf-a.ga))||b.gf-a.gf).slice(0,6);
 career.championsParticipants=[...automatic,...fourthPlaces];
 career.championsQualified=career.championsParticipants.some(team=>team.isUser);
 if(position<=3){
  career.medals=career.medals||{gold:0,silver:0,bronze:0};
  if(position===1){career.medals.gold++;career.trophies=(career.trophies||0)+1;}
  else if(position===2)career.medals.silver++;
  else career.medals.bronze++;
 }
 if(current===9&&position===1){
  career.legendMarketUnlocked=true;career.divisionIndex=7;
  message="CAMPEÃO DA SÉRIE A! Lendas desbloqueadas. Sua nova jornada começa na Série C.";
 }else if(position<=3&&current<9){
  career.divisionIndex=current+1;message+=" Promovido para "+divisionName()+".";
 }else if(position>=28&&current>0){
  career.divisionIndex=current-1;message+=" Rebaixado para "+divisionName()+".";
 }else message+=" Você permanece em "+divisionName()+".";
 career.season++;career.round=1;career.leagueTeams=makeLeagueTeams(career.clubName);career.schedule=makeSchedule();career.rivalTables=makeRivalDivisionTables(career.divisionIndex);setNextOpponent();
 return message;
}
function recordLeagueRound(userFor,userAgainst){
 const matches=career.schedule[career.round-1];
 if(!matches)return "Calendário encerrado.";
 for(const [homeIndex,awayIndex] of matches){
  if(homeIndex===0){applyLeagueResult(career.leagueTeams[0],userFor,userAgainst);applyLeagueResult(career.leagueTeams[awayIndex],userAgainst,userFor);}
  else if(awayIndex===0){applyLeagueResult(career.leagueTeams[0],userFor,userAgainst);applyLeagueResult(career.leagueTeams[homeIndex],userAgainst,userFor);}
  else{
   const homeGoals=Math.floor(Math.random()*4),awayGoals=Math.floor(Math.random()*4);
   applyLeagueResult(career.leagueTeams[homeIndex],homeGoals,awayGoals);applyLeagueResult(career.leagueTeams[awayIndex],awayGoals,homeGoals);
  }
 }
 if(career.round>=29)return finishLeagueSeason();
 career.round++;setNextOpponent();return "";
}
function renderLeagueTable(){
 const panel=$("#leaguePanel");if(!career){panel.hidden=true;return;}panel.hidden=false;
 $("#leagueTitle").textContent=divisionName()+" · CLASSIFICAÇÃO";
 $("#leagueSub").textContent="Rodada "+Math.min(career.round,29)+" de 29 · 30 clubes";
 const sorted=sortLeague(career.leagueTeams);
 $("#leagueTableBody").innerHTML=sorted.map((team,index)=>'<tr class="'+(team.isUser?"user-row":"")+(index<3?" promotion-row":index>=27?" relegation-row":"")+'"><td>'+(index+1)+'</td><td>'+escapeHtml(team.name)+(team.isUser?' <b>VOCÊ</b>':'')+'</td><td>'+team.played+'</td><td>'+team.wins+'</td><td>'+team.draws+'</td><td>'+team.losses+'</td><td>'+team.gf+'</td><td>'+team.ga+'</td><td><strong>'+team.points+'</strong></td></tr>').join("");
}
function makeMarketPlayer(index,typeOverride){
 let type=typeOverride||"common",rarity="COMMON",overall=55+Math.floor(Math.random()*15);
 if(type==="legend"){rarity="LEGEND";overall=90+Math.floor(Math.random()*10);}
 else if(type==="epic"){rarity="EPIC";overall=85+Math.floor(Math.random()*6);}
 else if(type==="legendary"){rarity="LEGENDARY";overall=80+Math.floor(Math.random()*6);}
 else if(type==="rare"){rarity="RARE";overall=70+Math.floor(Math.random()*10);}
 const name=randomItem(firstNames)+" "+randomItem(lastNames),position=randomItem(positions);
 const price=type==="legend"?1200+Math.floor(Math.random()*301):type==="epic"?470+Math.floor(Math.random()*180):type==="legendary"?360+Math.floor(Math.random()*120):type==="rare"?240+Math.floor(Math.random()*100):130+Math.floor(Math.random()*100);
 return{id:"market-"+Date.now()+"-"+index+"-"+Math.floor(Math.random()*100000),name,position,overall,rarity,type,price};
}
function createMarket(){
 const division=career?.divisionIndex||0;
 let tiers=[];
 if(division<=2){tiers=["common","common","common","common","common","common","rare","rare"];}
 else if(division<=5){tiers=["common","common","common","common","common","common","rare","legendary"];}
 else if(division===6){tiers=["common","common","common","common","rare","rare","rare","legendary"];}
 else if(division===7||division===8){tiers=["common","common","common","rare","rare","rare","legendary","legendary"];}
 else{tiers=["common","common","common","rare","rare","legendary","legendary","epic"];}
 if(career?.legendMarketUnlocked)tiers[0]="legend";
 for(let i=tiers.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[tiers[i],tiers[j]]=[tiers[j],tiers[i]];}
 return tiers.map((tier,index)=>makeMarketPlayer(index,tier));
}
function loadCareer(){try{return JSON.parse(localStorage.getItem(SAVE_KEY));}catch{return null;}}
let career=loadCareer();
function normaliseCareer(){
 if(!career)return;
 career.coins=Number.isFinite(career.coins)?career.coins:500;career.gems=Number.isFinite(career.gems)?career.gems:100;
 career.stats={played:0,wins:0,draws:0,losses:0,...career.stats};career.history=Array.isArray(career.history)?career.history:[];
 career.divisionIndex=Number.isInteger(career.divisionIndex)?Math.max(0,Math.min(9,career.divisionIndex)):0;
 career.season=Number.isInteger(career.season)?career.season:1;career.medals=career.medals||{gold:0,silver:0,bronze:0};
 career.squad=Array.isArray(career.squad)?career.squad:[];career.squad.forEach(player=>{player.baseOverall=Number.isFinite(player.baseOverall)?player.baseOverall:player.overall;player.upgrades={technical:0,physical:0,tactical:0,...player.upgrades};});
 if(!Array.isArray(career.leagueTeams)||career.leagueTeams.length!==30)career.leagueTeams=makeLeagueTeams(career.clubName);
 career.leagueTeams[0].name=career.clubName;career.leagueTeams[0].isUser=true;
 if(!Array.isArray(career.rivalTables)||career.rivalTables.length!==10)career.rivalTables=makeRivalDivisionTables(career.divisionIndex);
 if(!Array.isArray(career.schedule)||career.schedule.length!==29)career.schedule=makeSchedule();
 career.round=Number.isFinite(career.round)?Math.max(1,Math.min(29,career.round)):1;setNextOpponent();
 career.market=Array.isArray(career.market)&&career.market.length===8?career.market:createMarket();
}
normaliseCareer();
function saveCareer(){localStorage.setItem(SAVE_KEY,JSON.stringify(career));}
function showToast(message){const toast=$("#toast");toast.textContent=message;toast.classList.add("visible");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("visible"),2800);}
function openModal(edit=false){$("#careerModal").hidden=false;$("#modalTitle").textContent=edit?"Atualize o nome do clube":"Crie a identidade do seu clube";$("#careerForm").dataset.edit=edit?"true":"false";$("#clubNameInput").value=edit?career.clubName:"";if(edit){$("#captainOptions").hidden=true;$("#careerForm>label:nth-of-type(2)").hidden=true;}else{$("#captainOptions").hidden=false;$("#careerForm>label:nth-of-type(2)").hidden=false;}$("#clubNameInput").focus();}
function closeModal(){$("#careerModal").hidden=true;}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
function getTeamPower(){if(!career)return 0;return Math.round(career.squad.reduce((sum,player)=>sum+player.overall,0)/career.squad.length);}
function totalUpgrades(player){return player.overall-player.baseOverall;}
function renderTrainingRoster(){const box=$("#trainingRoster");if(!career){box.innerHTML="<p class=\"empty-state\">Crie seu clube para treinar jogadores.</p>";return;}box.innerHTML=career.squad.map(p=>"<span class=\"training-player "+(totalUpgrades(p)>=10?"maxed":"")+"\">"+escapeHtml(p.name)+" <b>"+p.overall+"</b><small>+"+totalUpgrades(p)+"/10</small></span>").join("");}
function renderSquad(){ $("#squadCount").textContent=career.squad.length;$("#squadGrid").innerHTML=career.squad.map(player=>`<article class="player-card ${player.type==="epic"?"epic":""}"><div class="overall">${player.overall}</div><div class="player-position">${player.position}</div><div class="player-initials">${player.initials||player.name.split(" ").map(part=>part[0]).slice(0,2).join("")}</div><div class="player-name">${escapeHtml(player.name)}</div><small class="rarity">${player.rarity}</small><small class="upgrade-count">EVOLUÇÃO +${totalUpgrades(player)}/10</small></article>`).join("");renderTrainingRoster();}
function renderMarket(){
 if(!career){$("#marketGrid").innerHTML='<p class="empty-state">Crie seu clube para abrir o mercado.</p>';return;}
 $("#marketGrid").innerHTML=career.market.map(player=>`<article class="market-player ${player.type}"><div class="market-overall">${player.overall}</div><div class="market-name">${escapeHtml(player.name)}</div><div class="market-meta">${player.position} · ${player.rarity}</div><div class="market-rarity">NEXUS TRANSFER</div><div class="market-price">🪙 ${player.price}</div><button data-buy="${player.id}" ${career.coins<player.price?"disabled":""}>CONTRATAR</button></article>`).join("");
}
function renderHistory(){
 $("#winsRecord").textContent=career.stats.wins;$("#drawsRecord").textContent=career.stats.draws;$("#lossesRecord").textContent=career.stats.losses;
 $("#recentResults").innerHTML=career.history.length?career.history.slice(0,5).map(match=>`<div class="result-row"><span class="result-tag ${match.outcome}">${match.outcome==="win"?"V":match.outcome==="draw"?"E":"D"}</span><span>${escapeHtml(match.opponent)}</span><b>${match.goalsFor} × ${match.goalsAgainst}</b></div>`).join(""):'<p class="empty-state">Suas partidas aparecerão aqui.</p>';
}
function renderCareer(){
 const started=!!career;$("#coins").textContent=started?career.coins:0;$("#gems").textContent=started?career.gems:0;
 $("#played").textContent=started?career.stats.played:0;$("#wins").textContent=started?career.stats.wins:0;$("#divisionStat").textContent=started?divisionName().replace(" DIVISÃO",""):"10ª";$("#played").parentElement.querySelector("small").textContent="Na carreira";
 $("#seasonLabel").textContent=started?"TEMPORADA "+String(career.season).padStart(2,"0")+" · "+divisionName():"TEMPORADA 01 · DIVISÃO 10";
 $("#startCareer").textContent=started?"VER MEU CLUBE ↗":"CRIAR MEU CLUBE ↗";
 $("#heroTitle").innerHTML=started?`${escapeHtml(career.clubName)}<br><em>rumo à glória.</em>`:"Seu legado<br><em>começa aqui.</em>";
 $("#heroDescription").textContent=started?"Seu clube está pronto. Jogue partidas, conquiste recompensas e fortaleça seu elenco.":"Crie seu clube, escolha seu capitão e comece a caminhada rumo ao topo do futebol mundial.";
 $("#clubPanel").hidden=!started;$("#startGame").disabled=!started;$("#leaguePanel").hidden=!started;
 if(!started){renderMarket();return;}
 $("#clubNameHeading").textContent=career.clubName;$("#clubSummaryName").textContent=career.clubName;$("#clubSummaryMeta").textContent="Temporada "+String(career.season).padStart(2,"0")+" · "+divisionName()+" · Capitão: "+career.captain;
 $("#captainBadge").textContent="CAPITÃO ÉPICO · "+career.captain;$("#homeTeamName").textContent=career.clubName;$("#homeCrest").textContent=career.clubName.slice(0,1).toUpperCase();
 $("#roundNumber").textContent=String(career.round).padStart(2,"0");$("#teamPower").textContent=getTeamPower();$("#opponentName").textContent=career.nextOpponent||opponentNames[(career.round-1)%opponentNames.length];$("#opponentPower").textContent=career.opponentPower||62;$("#divisionPill").textContent=divisionName();
 renderSquad();renderHistory();renderMarket();renderLeagueTable();updateCompetitionSelect();[...divisionTrack.children].forEach((item,index)=>item.classList.toggle("current",index===career.divisionIndex));$("#championsStatus").textContent=career.championsQualified?"VAGA GARANTIDA":"36 CLUBES · 8 JOGOS";$("#championsSummary").textContent=career.championsQualified?"Seu clube está entre os 36 classificados para a Champions League.":"Classifique-se entre os 3 primeiros ou fique entre os 6 melhores quartos colocados das dez divisões.";$("#legendStatus").textContent=career.legendMarketUnlocked?"LENDAS DESBLOQUEADAS":"DESBLOQUEIO SÉRIE A";
 if(career.lastMatch){const last=career.lastMatch;const result=$("#matchResult");result.hidden=false;result.className="match-result "+last.outcome;result.innerHTML=`<strong>${last.goalsFor} × ${last.goalsAgainst} · ${last.label}</strong><p>Recompensa: +${last.coins} moedas e +${last.gems} diamantes. Mercado renovado!</p>`;}else{$("#matchResult").hidden=true;}
}

const tournamentOpponents={
 champions:["Real Madrid","Manchester City","Bayern München","Paris Saint-Germain","Inter","Barcelona","Arsenal","Benfica","Milan","Dortmund","Atlético Madrid","Porto"],
 clubWorldCup:["Al-Hilal","Monterrey","Flamengo","Al Ahly","Seattle FC","Urawa Reds","Auckland City"],
 worldCup:["Argentina","Uruguai","México","França","Japão","Espanha","Portugal"]
};
function tournamentState(mode){
 career.tournaments=career.tournaments||{};
 const season=career.season;
 if(mode==="champions"&&(!career.tournaments.champions||career.tournaments.champions.season!==season))career.tournaments.champions={season,played:0,points:0,stage:"league",rank:null,complete:false};
 if(mode==="clubWorldCup"&&!career.tournaments.clubWorldCup)career.tournaments.clubWorldCup={played:0,stage:"quarterfinal",complete:false};
 if(mode==="worldCup"&&(!career.tournaments.worldCup||career.tournaments.worldCup.season!==season))career.tournaments.worldCup={season,played:0,points:0,stage:"groups",complete:false};
 return career.tournaments[mode];
}
function modeAvailable(mode){
 if(!career)return false;
 if(mode==="league")return true;
 if(mode==="champions")return !!career.championsQualified&&!tournamentState("champions").complete;
 if(mode==="clubWorldCup")return !!career.clubWorldCupUnlocked&&!tournamentState("clubWorldCup").complete;
 if(mode==="worldCup")return career.season%4===0&&!tournamentState("worldCup").complete;
 return false;
}
function stageLabel(mode,state){
 if(mode==="league")return divisionName();
 if(mode==="champions")return state.stage==="league"?"FASE DE LIGA "+(state.played+1)+"/8":({playoffs:"PLAYOFF",round16:"OITAVAS",quarterfinal:"QUARTAS",semifinal:"SEMIFINAL",final:"FINAL",champion:"CAMPEÃO",eliminated:"ELIMINADO"}[state.stage]||"CHAMPIONS");
 if(mode==="clubWorldCup")return ({quarterfinal:"QUARTAS",semifinal:"SEMIFINAL",final:"FINAL",champion:"CAMPEÃO",eliminated:"ELIMINADO"}[state.stage]||"MUNDIAL DE CLUBES");
 return state.stage==="groups"?"FASE DE GRUPOS "+(state.played+1)+"/3":({round16:"OITAVAS",quarterfinal:"QUARTAS",semifinal:"SEMIFINAL",final:"FINAL",champion:"CAMPEÃO",eliminated:"ELIMINADO"}[state.stage]||"COPA DO MUNDO");
}
function modeOpponent(mode){
 if(mode==="league")return career.nextOpponent;
 const state=tournamentState(mode),list=tournamentOpponents[mode];
 if((mode==="champions"&&state.stage==="league")||(mode==="worldCup"&&state.stage==="groups"))return list[state.played%list.length];
 if(mode==="clubWorldCup")return ({quarterfinal:"Al Ahly",semifinal:"Flamengo",final:"Real Madrid"})[state.stage]||"Rival Internacional";
 if(mode==="worldCup")return ({round16:"Holanda",quarterfinal:"Inglaterra",semifinal:"Alemanha",final:"Brasil"})[state.stage]||"Rival Internacional";
 return ({playoffs:"RB Leipzig",round16:"Liverpool",quarterfinal:"Juventus",semifinal:"Chelsea",final:"Boca Juniors"})[state.stage]||"Rival Internacional";
}
function updateCompetitionSelect(){
 const select=$("#matchCompetition");if(!select)return;
 if(!career){select.value="league";return;}
 for(const option of select.options)option.disabled=!modeAvailable(option.value);
 if(select.selectedOptions[0]?.disabled)select.value="league";
 refreshMatchModeDisplay();
}
function refreshMatchModeDisplay(){
 if(!career)return;
 const mode=$("#matchCompetition").value||"league",state=mode==="league"?null:tournamentState(mode);
 $("#opponentName").textContent=modeOpponent(mode)||career.nextOpponent;
 $("#roundNumber").textContent=mode==="league"?String(career.round).padStart(2,"0"):stageLabel(mode,state);
 $("#divisionPill").textContent=mode==="league"?divisionName():mode==="champions"?"CHAMPIONS LEAGUE":mode==="clubWorldCup"?"MUNDIAL DE CLUBES":"COPA DO MUNDO";
 $("#opponentPower").textContent=mode==="league"?(career.opponentPower||62):75+Math.floor(Math.random()*12);
 const summary=$("#competitionProgress");
 if(summary)summary.textContent=mode==="league"?"Campeonato: "+career.round+"/29 rodadas":stageLabel(mode,state)+" · "+(state.played||0)+" partidas disputadas";
}
function tournamentWin(won,draw,mode,state){
 const success=won||(draw&&Math.random()>.5);
 const paths={champions:{playoffs:"round16",round16:"quarterfinal",quarterfinal:"semifinal",semifinal:"final",final:"champion"},clubWorldCup:{quarterfinal:"semifinal",semifinal:"final",final:"champion"},worldCup:{round16:"quarterfinal",quarterfinal:"semifinal",semifinal:"final",final:"champion"}};
 if(success){state.stage=paths[mode][state.stage]||"champion";if(state.stage==="champion"){state.complete=true;if(mode==="champions"){career.championsWon=true;career.clubWorldCupUnlocked=true;}if(mode==="clubWorldCup")career.clubWorldCupWon=true;if(mode==="worldCup")career.worldCupWonSeason=career.season;return "CAMPEÃO! "+(mode==="champions"?"Mundial de Clubes desbloqueado.":"");}return "Classificado para "+stageLabel(mode,state)+".";}
 state.stage="eliminated";state.complete=true;return "Fim da campanha: "+stageLabel(mode,state)+".";
}
function recordTournamentMatch(mode,goalsFor,goalsAgainst){
 const state=tournamentState(mode),win=goalsFor>goalsAgainst,draw=goalsFor===goalsAgainst;
 if(mode==="champions"&&state.stage==="league"){
  state.played++;state.points+=win?3:draw?1:0;
  if(state.played>=8){const rivalPoints=Array.from({length:35},()=>Math.floor(Math.random()*25));state.rank=1+rivalPoints.filter(points=>points>state.points).length;if(state.rank<=8)state.stage="round16";else if(state.rank<=24)state.stage="playoffs";else{state.stage="eliminated";state.complete=true;}return "Champions: "+state.rank+"º lugar na fase de liga. "+stageLabel(mode,state)+".";}
  return "Champions League: "+state.points+" pontos em "+state.played+"/8 jogos.";
 }
 if(mode==="worldCup"&&state.stage==="groups"){
  state.played++;state.points+=win?3:draw?1:0;
  if(state.played>=3){if(state.points>=4){state.stage="round16";return "Classificado para as oitavas da Copa do Mundo.";}state.stage="eliminated";state.complete=true;return "Eliminado na fase de grupos da Copa do Mundo.";}
  return "Copa do Mundo: "+state.points+" pontos em "+state.played+"/3 jogos.";
 }
 return tournamentWin(win,draw,mode,state);
}

function resolveMatch(finalHome,finalAway){
 if(!career)return;
 const mode=game.matchMode||"league";const opponent=modeOpponent(mode)||career.nextOpponent||opponentNames[(career.round-1)%opponentNames.length];
 const ownPower=getTeamPower(),oppPower=career.opponentPower||62,difference=ownPower-oppPower;
 const winChance=Math.max(.22,Math.min(.68,.43+difference*.012)),drawChance=Math.max(.18,Math.min(.30,.27-Math.abs(difference)*.003));
 const roll=Math.random();let outcome,goalsFor,goalsAgainst,label;
 if(Number.isInteger(finalHome)&&Number.isInteger(finalAway)){goalsFor=finalHome;goalsAgainst=finalAway;outcome=goalsFor>goalsAgainst?"win":goalsFor<goalsAgainst?"loss":"draw";label=outcome==="win"?"VITÓRIA":outcome==="draw"?"EMPATE":"DERROTA";}
 else if(roll<winChance){outcome="win";goalsFor=1+Math.floor(Math.random()*3);goalsAgainst=Math.floor(Math.random()*goalsFor);label="VITÓRIA";}
 else if(roll<winChance+drawChance){outcome="draw";goalsFor=Math.floor(Math.random()*4);goalsAgainst=goalsFor;label="EMPATE";}
 else{outcome="loss";goalsAgainst=1+Math.floor(Math.random()*3);goalsFor=Math.floor(Math.random()*goalsAgainst);label="DERROTA";}
 const reward={win:{coins:100,gems:50},draw:{coins:50,gems:25},loss:{coins:25,gems:15}}[outcome];
 career.coins+=reward.coins;career.gems+=reward.gems;career.stats.played++;
 career.stats[outcome==="win"?"wins":outcome==="draw"?"draws":"losses"]++;
 const match={opponent,competition:mode,goalsFor,goalsAgainst,outcome,label,coins:reward.coins,gems:reward.gems,round:career.round};
 career.lastMatch=match;career.history.unshift(match);career.history=career.history.slice(0,20);
 const seasonMessage=mode==="league"?recordLeagueRound(goalsFor,goalsAgainst):recordTournamentMatch(mode,goalsFor,goalsAgainst);
 career.market=createMarket();saveCareer();renderCareer();$("#gameScore").textContent=goalsFor+" — "+goalsAgainst;
 showToast(label+"! "+(seasonMessage?seasonMessage:"Tabela atualizada. Mercado renovado."));
}
function buyPlayer(playerId){
 const index=career.market.findIndex(player=>player.id===playerId);if(index<0)return;
 const player=career.market[index];if(career.coins<player.price){showToast("Moedas insuficientes para contratar este jogador.");return;}
 career.coins-=player.price;career.squad.push({...player,id:"signed-"+Date.now(),baseOverall:player.overall,upgrades:{technical:0,physical:0,tactical:0},price:undefined});
 career.market.splice(index,1);saveCareer();renderCareer();showToast(player.name+" contratado com sucesso!");
}
$("#startCareer").addEventListener("click",()=>career?$("#clubPanel").scrollIntoView({behavior:"smooth"}):openModal());
$("#closeModal").addEventListener("click",closeModal);$("#careerModal").addEventListener("click",event=>{if(event.target===$("#careerModal"))closeModal();});
$("#careerForm").addEventListener("submit",event=>{
 event.preventDefault();const name=$("#clubNameInput").value.trim();if(name.length<3){showToast("O nome do clube precisa ter pelo menos 3 caracteres.");return;}
 if($("#careerForm").dataset.edit==="true"){career.clubName=name;if(career.leagueTeams?.[0])career.leagueTeams[0].name=name;saveCareer();renderCareer();closeModal();showToast("Nome do clube atualizado!");return;}
 const captain=new FormData(event.currentTarget).get("captain")||"Kai Nakamura";
 career={clubName:name,captain,season:1,divisionIndex:0,coins:500,gems:100,squad:createStarterSquad(captain),stats:{played:0,wins:0,draws:0,losses:0},medals:{gold:0,silver:0,bronze:0},trophies:0,round:1,leagueTeams:makeLeagueTeams(name),rivalTables:makeRivalDivisionTables(0),schedule:makeSchedule(),history:[],market:[],nextOpponent:"",opponentPower:62,legendMarketUnlocked:false,championsQualified:false,createdAt:new Date().toISOString()};
 setNextOpponent();career.market=createMarket();saveCareer();renderCareer();closeModal();showToast("Clube fundado! Sua carreira começou.");
});
$("#editClub").addEventListener("click",()=>openModal(true));
function openProfile(){if(!career){showToast("Crie seu clube para iniciar o perfil.");return;}$("#profileModal").hidden=false;$("#profileClub").textContent=career.clubName;$("#profileDivision").textContent=divisionName()+" · TEMPORADA "+career.season;$("#profilePlayed").textContent=career.stats.played;$("#profileWins").textContent=career.stats.wins;$("#profileDraws").textContent=career.stats.draws;$("#profileLosses").textContent=career.stats.losses;$("#profileGold").textContent=career.medals.gold||0;$("#profileSilver").textContent=career.medals.silver||0;$("#profileBronze").textContent=career.medals.bronze||0;}
$("#profileButton").addEventListener("click",openProfile);$("#closeProfile").addEventListener("click",()=>$("#profileModal").hidden=true);$("#profileModal").addEventListener("click",event=>{if(event.target===$("#profileModal"))$("#profileModal").hidden=true;});

/* Playable 2D match engine: canvas, keyboard/touch movement, passing, shooting and basic rival AI. */
const gameCanvas=$("#gameCanvas"),gameCtx=gameCanvas.getContext("2d");
const game={active:false,finished:false,elapsed:0,duration:90,scoreHome:0,scoreAway:0,lastFrame:0,lastTouch:"home",setPiece:null,goalkeepers:{home:{x:.05,y:.5},away:{x:.95,y:.5}},player:{x:.22,y:.5,vx:0,vy:0},ball:{x:.22,y:.5,vx:0,vy:0,owner:"home",cooldown:0},teammates:[{x:.36,y:.27},{x:.43,y:.72},{x:.58,y:.38},{x:.67,y:.65}],rivals:[{x:.48,y:.24},{x:.56,y:.5},{x:.48,y:.76},{x:.72,y:.3},{x:.76,y:.7}],keys:{},touch:{},event:"Apito inicial"};
let lastGameEvent=0;
function gameSize(){const rect=gameCanvas.getBoundingClientRect();const dpr=Math.min(window.devicePixelRatio||1,2);gameCanvas.width=Math.max(1,Math.round(rect.width*dpr));gameCanvas.height=Math.max(1,Math.round(rect.height*dpr));gameCtx.setTransform(gameCanvas.width/1000,0,0,gameCanvas.height/580,0,0);drawGame();}
function drawGame(){
 const ctx=gameCtx;ctx.clearRect(0,0,1000,580);
 ctx.fillStyle="#176b48";ctx.fillRect(0,0,1000,580);
 for(let i=0;i<10;i++){ctx.fillStyle=i%2?"#1b754e":"#176b48";ctx.fillRect(i*100,0,100,580);}
 ctx.strokeStyle="#d8f4df";ctx.lineWidth=3;ctx.strokeRect(18,18,964,544);ctx.beginPath();ctx.moveTo(500,18);ctx.lineTo(500,562);ctx.stroke();ctx.beginPath();ctx.arc(500,290,86,0,Math.PI*2);ctx.stroke();ctx.strokeRect(18,180,115,220);ctx.strokeRect(867,180,115,220);ctx.strokeRect(18,235,48,110);ctx.strokeRect(934,235,48,110);
 ctx.fillStyle="#e8f7e9";ctx.fillRect(0,235,18,110);ctx.fillRect(982,235,18,110);
 function drawPlayer(p,color,selected=false){ctx.beginPath();ctx.fillStyle="#041c13aa";ctx.ellipse(p.x*1000,(p.y*580)+9,14,6,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.fillStyle=color;ctx.arc(p.x*1000,p.y*580,selected?15:13,0,Math.PI*2);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=selected?"#fff4a8":"#ffffff";ctx.stroke();if(selected){ctx.fillStyle="#fff";ctx.font="bold 13px Arial";ctx.textAlign="center";ctx.fillText("10",p.x*1000,p.y*580+5);}}
 game.teammates.forEach(p=>drawPlayer(p,"#32d8e4"));game.rivals.forEach(p=>drawPlayer(p,"#e9a74e"));drawPlayer(game.goalkeepers.home,"#e8f1ff");drawPlayer(game.goalkeepers.away,"#f4d8a0");drawPlayer(game.player,"#23d5e5",true);
 ctx.beginPath();ctx.fillStyle="#fff";ctx.arc(game.ball.x*1000,game.ball.y*580,8,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#15251d";ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.moveTo(game.ball.x*1000-5,game.ball.y*580-5);ctx.lineTo(game.ball.x*1000+5,game.ball.y*580+5);ctx.moveTo(game.ball.x*1000+5,game.ball.y*580-5);ctx.lineTo(game.ball.x*1000-5,game.ball.y*580+5);ctx.stroke();
}
function gameMessage(message){game.event=message;const feedback=$("#playFeedback");if(feedback)feedback.textContent=message;const eventLabel=$("#pitchEvent");if(eventLabel)eventLabel.textContent=message;const timeline=$("#matchTimeline");if(timeline)timeline.textContent=String(Math.max(0,90-Math.floor(game.elapsed)))+":00 · "+message;}
function updateGameHud(){const left=Math.max(0,game.duration-game.elapsed);const minutes=Math.ceil((left/game.duration)*90);$("#gameClock").textContent=String(minutes).padStart(2,"0")+":00";$("#gameScore").textContent=game.scoreHome+" — "+game.scoreAway;$("#gamePossession").textContent=game.setPiece?"REPOSIÇÃO":game.ball.owner==="home"?"SUA POSSE":game.ball.owner==="away"?"POSSE ADVERSÁRIA":game.ball.owner==="dead"?"BOLA PARADA":"BOLA LIVRE";}
function resetGame(){game.elapsed=0;game.scoreHome=0;game.scoreAway=0;game.finished=false;game.lastTouch="home";game.setPiece=null;game.pendingReceiver=null;game.keys={};game.touch={};game.player={x:.22,y:.5,vx:0,vy:0};game.ball={x:.245,y:.5,vx:0,vy:0,owner:"home",cooldown:0};game.teammates=[{x:.36,y:.27},{x:.43,y:.72},{x:.58,y:.38},{x:.67,y:.65}];game.rivals=[{x:.48,y:.24},{x:.56,y:.5},{x:.48,y:.76},{x:.72,y:.3},{x:.76,y:.7}];game.goalkeepers={home:{x:.05,y:.42+Math.random()*.16},away:{x:.95,y:.42+Math.random()*.16}};updateGameHud();drawGame();}
function awardSetPiece(type,team,x,y){game.setPiece={type,team,x:Math.max(.035,Math.min(.965,x)),y:Math.max(.045,Math.min(.955,y))};game.ball={x:game.setPiece.x,y:game.setPiece.y,vx:0,vy:0,owner:"dead",cooldown:0};game.pendingReceiver=null;const labels={throw:"LATERAL",corner:"ESCANTEIO",goalKick:"TIRO DE META"};gameMessage(labels[type]+"! Reposição para "+(team==="home"?"seu time":"o adversário")+". Pressione ESPAÇO ou J para cobrar.");updateGameHud();}
function restartSetPiece(){if(!game.setPiece)return;const {type,team,x,y}=game.setPiece;game.setPiece=null;game.ball={x,y,vx:0,vy:0,owner:team,cooldown:0};game.lastTouch=team;if(team==="home"){game.player.x=Math.max(.04,Math.min(.93,x-.025));game.player.y=y;game.ball.x=game.player.x+.025;}else{const nearest=game.rivals.reduce((best,p)=>Math.hypot(p.x-x,p.y-y)<Math.hypot(best.x-x,best.y-y)?p:best,game.rivals[0]);nearest.x=x;nearest.y=y;}gameMessage((type==="throw"?"Cobrança de lateral":type==="corner"?"Cobrança de escanteio":"Cobrança de tiro de meta")+"! A partida continua.");updateGameHud();}
function nearestTeammate(){return game.teammates.reduce((best,p)=>Math.hypot(p.x-game.player.x,p.y-game.player.y)<Math.hypot(best.x-game.player.x,best.y-game.player.y)?p:best,game.teammates[0]);}
function passBall(){if(!game.active||game.finished)return;if(game.setPiece){restartSetPiece();return;}if(game.ball.owner!=="home"){gameMessage("Seu time precisa recuperar a bola para passar.");return;}const target=nearestTeammate();const dx=target.x-game.ball.x,dy=target.y-game.ball.y;game.lastTouch="home";game.ball.owner="free";game.ball.vx=dx*2.1;game.ball.vy=dy*2.1;game.ball.cooldown=.25;game.pendingReceiver=target;gameMessage("Passe! A bola segue para um companheiro.");}
function attemptTackle(){if(!game.active||game.finished)return;if(game.ball.owner!=="away"){gameMessage("O adversário não está com a bola.");return;}const distance=Math.hypot(game.ball.x-game.player.x,game.ball.y-game.player.y);if(distance<.14){game.ball.owner="home";game.lastTouch="home";game.ball.x=game.player.x+.025;game.ball.y=game.player.y;gameMessage("DESARME! Você recuperou a posse.");}else gameMessage("Chegue mais perto do adversário para tentar o desarme.");}
function shootBall(){if(!game.active||game.finished)return;if(game.setPiece){restartSetPiece();return;}if(game.ball.owner!=="home"){gameMessage("Recupere a posse antes de finalizar.");return;}game.lastTouch="home";game.ball.owner="free";game.ball.vx=3.25;game.ball.vy=(.5-game.ball.y)*1.7;game.ball.cooldown=.65;game.pendingReceiver=null;gameMessage("CHUTE! A bola vai em direção ao gol.");}
function finishInteractiveMatch(){if(game.finished)return;game.finished=true;game.active=false;$("#gameOverlay").hidden=false;$("#gameOverlay").querySelector("b").textContent="FIM DE JOGO";$("#gameOverlay").querySelector("span").textContent="Placar final: "+game.scoreHome+" — "+game.scoreAway;$("#startGame").textContent="JOGAR NOVAMENTE";gameMessage("Apito final! Placar "+game.scoreHome+" a "+game.scoreAway+".");resolveMatch(game.scoreHome,game.scoreAway);updateGameHud();}
function tickGame(now){if(!game.active)return;const dt=Math.min((now-game.lastFrame)/1000,.04);game.lastFrame=now;game.elapsed+=dt;
 const k=game.keys,t=game.touch;let dx=(k.ArrowRight||k.d||t.right?1:0)-(k.ArrowLeft||k.a||t.left?1:0),dy=(k.ArrowDown||k.s||t.down?1:0)-(k.ArrowUp||k.w||t.up?1:0);const len=Math.hypot(dx,dy)||1;const speed=(k.Shift? .48:.34)*dt;game.player.x=Math.max(.04,Math.min(.94,game.player.x+dx/len*speed));game.player.y=Math.max(.05,Math.min(.95,game.player.y+dy/len*speed));
 if(game.ball.owner==="home"){game.ball.x=game.player.x+.025;game.ball.y=game.player.y;const challenger=game.rivals.find(p=>Math.hypot(p.x-game.player.x,p.y-game.player.y)<.032);if(challenger){game.ball.owner="away";game.pendingReceiver=null;gameMessage("Pressão adversária! Eles roubaram a bola.");}}
 else if(game.ball.owner==="free"){game.ball.x+=game.ball.vx*dt;game.ball.y+=game.ball.vy*dt;game.ball.vx*=.985;game.ball.vy*=.985;if(game.ball.cooldown>0)game.ball.cooldown-=dt;if(game.ball.cooldown<=0){const receiver=game.pendingReceiver;if(receiver&&Math.hypot(game.ball.x-receiver.x,game.ball.y-receiver.y)<.035){game.player=receiver;game.pendingReceiver=null;game.ball.owner="home";gameMessage("Passe recebido! Agora você controla este jogador.");}else if(Math.hypot(game.ball.x-game.player.x,game.ball.y-game.player.y)<.035){game.ball.owner="home";gameMessage("Você dominou a bola!");}else{const rival=game.rivals.find(p=>Math.hypot(game.ball.x-p.x,game.ball.y-p.y)<.035);if(rival){game.ball.owner="away";game.pendingReceiver=null;gameMessage("O adversário recuperou a bola!");}}}}
 else if(game.ball.owner==="away"){game.lastTouch="away";if(Math.hypot(game.ball.x-game.player.x,game.ball.y-game.player.y)<.055){game.ball.owner="home";game.lastTouch="home";gameMessage("Desarme perfeito! Você recuperou a bola.");}game.ball.vx=-.18;game.ball.x-=.18*dt;game.ball.y+=((.5-game.ball.y)*.65)*dt;const nearest=game.rivals.reduce((best,p)=>Math.hypot(p.x-game.ball.x,p.y-game.ball.y)<Math.hypot(best.x-game.ball.x,best.y-game.ball.y)?p:best,game.rivals[0]);nearest.x+=(game.ball.x-nearest.x)*Math.min(1,dt*2);nearest.y+=(game.ball.y-nearest.y)*Math.min(1,dt*2);}
 game.rivals.forEach((p,i)=>{if(game.ball.owner!=="away"&&i<3){p.x+=(game.ball.x-p.x)*Math.min(1,dt*.55);p.y+=(game.ball.y-p.y)*Math.min(1,dt*.55);}else if(game.ball.owner==="home"){p.x+=(game.player.x+.13-p.x)*Math.min(1,dt*.22);}});
 game.teammates.forEach((p,i)=>{p.x+=(Math.min(.9,.34+i*.13)-p.x)*Math.min(1,dt*.3);});game.goalkeepers.away.y+=(Math.max(.32,Math.min(.68,game.ball.y))-game.goalkeepers.away.y)*Math.min(1,dt*.65);game.goalkeepers.home.y+=(Math.max(.32,Math.min(.68,game.ball.y))-game.goalkeepers.home.y)*Math.min(1,dt*.65);
 if((game.ball.owner==="free"||game.ball.owner==="away")&&!game.setPiece){
  if(game.ball.x>.92&&game.ball.vx>0&&Math.abs(game.ball.y-game.goalkeepers.away.y)<.045){game.ball.x=.91;game.ball.y=game.goalkeepers.away.y;game.ball.vx=-.35;game.ball.vy=(Math.random()-.5)*.45;game.ball.owner="free";game.ball.cooldown=.2;game.lastTouch="away";gameMessage("DEFESA DO GOLEIRO! A bola foi espalmada.");}else if(game.ball.x<.08&&game.ball.vx<0&&Math.abs(game.ball.y-game.goalkeepers.home.y)<.045){game.ball.x=.09;game.ball.y=game.goalkeepers.home.y;game.ball.vx=.35;game.ball.vy=(Math.random()-.5)*.45;game.ball.owner="free";game.ball.cooldown=.2;game.lastTouch="home";gameMessage("DEFESA DO SEU GOLEIRO!");}else if(game.ball.x>.985&&game.ball.y>.37&&game.ball.y<.63){game.scoreHome++;gameMessage("GOOOOOOL! Nexus marcou!");game.ball={x:.5,y:.5,vx:0,vy:0,owner:"free",cooldown:1};game.lastTouch="home";}
  else if(game.ball.x<.015&&game.ball.y>.37&&game.ball.y<.63){game.scoreAway++;gameMessage("Gol do adversário. Vamos buscar!");game.ball={x:.5,y:.5,vx:0,vy:0,owner:"free",cooldown:1};game.lastTouch="away";}
  else if(game.ball.x<.015){const type=game.lastTouch==="away"?"goalKick":"corner";awardSetPiece(type,type==="corner"?"away":"home",.055,type==="goalKick"?.5:game.ball.y<.5?.055:.945);}
  else if(game.ball.x>.985){const type=game.lastTouch==="home"?"goalKick":"corner";awardSetPiece(type,type==="corner"?"home":"away",.945,type==="goalKick"?.5:game.ball.y<.5?.055:.945);}
  else if(game.ball.y<.025||game.ball.y>.975){awardSetPiece("throw",game.lastTouch==="home"?"away":"home",game.ball.x,game.ball.y<.5?.055:.945);}
 }
 updateGameHud();drawGame();if(game.elapsed>=game.duration)finishInteractiveMatch();else requestAnimationFrame(tickGame);}
function startInteractiveMatch(){if(!career){showToast("Crie seu clube antes de jogar.");return;}if(game.active)return;game.matchMode=$("#matchCompetition").value||"league";if(!modeAvailable(game.matchMode)){showToast("Esta competição ainda não está disponível.");return;}resetGame();game.active=true;game.lastFrame=performance.now();$("#gameOverlay").hidden=true;gameMessage("Partida iniciada! Você controla o atleta destacado.");requestAnimationFrame(tickGame);}
$("#startGame").addEventListener("click",startInteractiveMatch);$("#passButton").addEventListener("click",passBall);$("#shootButton").addEventListener("click",shootBall);$("#tackleButton").addEventListener("click",attemptTackle);$("#matchCompetition").addEventListener("change",refreshMatchModeDisplay);
document.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();game.keys[e.key.length===1?e.key.toLowerCase():e.key]=true;if(e.code==="Space"){e.preventDefault();passBall();}if(e.key.toLowerCase()==="j")shootBall();if(e.key.toLowerCase()==="e")attemptTackle();});
document.addEventListener("keyup",e=>{game.keys[e.key.length===1?e.key.toLowerCase():e.key]=false;});
document.querySelectorAll("[data-dir]").forEach(button=>{const dir=button.dataset.dir;button.addEventListener("pointerdown",e=>{e.preventDefault();game.touch[dir]=true;});["pointerup","pointerleave","pointercancel"].forEach(type=>button.addEventListener(type,()=>game.touch[dir]=false));});
window.addEventListener("resize",gameSize);gameSize();updateGameHud();

$("#marketGrid").addEventListener("click",event=>{const button=event.target.closest("[data-buy]");if(button&&career)buyPlayer(button.dataset.buy);});
let selectedSpecialty="technical";
document.querySelectorAll("[data-specialty]").forEach(button=>button.addEventListener("click",()=>{selectedSpecialty=button.dataset.specialty;document.querySelectorAll("[data-specialty]").forEach(item=>item.classList.toggle("active",item===button));}));
$("#evolucao").addEventListener("click",event=>{const button=event.target.closest("[data-coach]");if(!button||!career)return;const tier=button.dataset.coach;const config={common:{cost:25,count:1},rare:{cost:50,count:2},legendary:{cost:100,count:3}}[tier];if(career.gems<config.cost){showToast("Diamantes insuficientes para esta sessão.");return;}const eligible=career.squad.filter(player=>totalUpgrades(player)<10);if(!eligible.length){showToast("Todos os jogadores já atingiram o limite +10.");return;}const selected=[];while(selected.length<Math.min(config.count,eligible.length)){const candidate=randomItem(eligible.filter(player=>!selected.includes(player)));selected.push(candidate);}career.gems-=config.cost;selected.forEach(player=>{player.overall++;player.upgrades[selectedSpecialty]=(player.upgrades[selectedSpecialty]||0)+1;});saveCareer();renderCareer();$("#trainingFeedback").textContent="Sessão concluída: "+selected.map(p=>p.name).join(", ")+" receberam +1 em "+({technical:"técnica",physical:"físico",tactical:"tática"}[selectedSpecialty])+".";showToast("Treinamento concluído! "+selected.length+" jogador(es) evoluíram.");});

document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>{document.querySelectorAll(".nav-link").forEach(item=>item.classList.remove("active"));link.classList.add("active");}));
renderCareer();
