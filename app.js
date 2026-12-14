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
function makeMarketPlayer(index){
 const roll=Math.random();let type="common",rarity="COMMON",overall=55+Math.floor(Math.random()*15);
 if(roll>.94){type="epic";rarity="EPIC";overall=85+Math.floor(Math.random()*6);}
 else if(roll>.82){type="legendary";rarity="LEGENDARY";overall=80+Math.floor(Math.random()*6);}
 else if(roll>.57){type="rare";rarity="RARE";overall=70+Math.floor(Math.random()*10);}
 const name=randomItem(firstNames)+" "+randomItem(lastNames),position=randomItem(positions);
 const price=type==="epic"?470+Math.floor(Math.random()*180):type==="legendary"?360+Math.floor(Math.random()*120):type==="rare"?240+Math.floor(Math.random()*100):130+Math.floor(Math.random()*100);
 return{id:"market-"+Date.now()+"-"+index+"-"+Math.floor(Math.random()*100000),name,position,overall,rarity,type,price};
}
function createMarket(){return Array.from({length:8},(_,index)=>makeMarketPlayer(index));}
function loadCareer(){try{return JSON.parse(localStorage.getItem(SAVE_KEY));}catch{return null;}}
let career=loadCareer();
function normaliseCareer(){
 if(!career)return;
 career.coins=Number.isFinite(career.coins)?career.coins:500;career.gems=Number.isFinite(career.gems)?career.gems:100;
 career.stats={played:0,wins:0,draws:0,losses:0,...career.stats};
 career.history=Array.isArray(career.history)?career.history:[];
 career.market=Array.isArray(career.market)&&career.market.length===8?career.market:createMarket();
 career.round=Number.isFinite(career.round)?career.round:career.stats.played+1;career.squad=Array.isArray(career.squad)?career.squad:[];career.squad.forEach(player=>{player.baseOverall=Number.isFinite(player.baseOverall)?player.baseOverall:player.overall;player.upgrades={technical:0,physical:0,tactical:0,...player.upgrades};});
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
 $("#played").textContent=started?career.stats.played:0;$("#wins").textContent=started?career.stats.wins:0;$("#divisionStat").textContent="10ª";
 $("#seasonLabel").textContent=started?"TEMPORADA "+String(career.season).padStart(2,"0")+" · DIVISÃO 10":"TEMPORADA 01 · DIVISÃO 10";
 $("#startCareer").textContent=started?"VER MEU CLUBE ↗":"CRIAR MEU CLUBE ↗";
 $("#heroTitle").innerHTML=started?`${escapeHtml(career.clubName)}<br><em>rumo à glória.</em>`:"Seu legado<br><em>começa aqui.</em>";
 $("#heroDescription").textContent=started?"Seu clube está pronto. Jogue partidas, conquiste recompensas e fortaleça seu elenco.":"Crie seu clube, escolha seu capitão e comece a caminhada rumo ao topo do futebol mundial.";
 $("#clubPanel").hidden=!started;$("#playMatch").disabled=!started;
 if(!started){renderMarket();return;}
 $("#clubNameHeading").textContent=career.clubName;$("#clubSummaryName").textContent=career.clubName;$("#clubSummaryMeta").textContent="Temporada "+String(career.season).padStart(2,"0")+" · 10ª Divisão · Capitão: "+career.captain;
 $("#captainBadge").textContent="CAPITÃO ÉPICO · "+career.captain;$("#homeTeamName").textContent=career.clubName;$("#homeCrest").textContent=career.clubName.slice(0,1).toUpperCase();
 $("#roundNumber").textContent=String(career.round).padStart(2,"0");$("#teamPower").textContent=getTeamPower();$("#opponentName").textContent=career.nextOpponent||opponentNames[(career.round-1)%opponentNames.length];$("#opponentPower").textContent=career.opponentPower||62;
 renderSquad();renderHistory();renderMarket();
 if(career.lastMatch){const last=career.lastMatch;const result=$("#matchResult");result.hidden=false;result.className="match-result "+last.outcome;result.innerHTML=`<strong>${last.goalsFor} × ${last.goalsAgainst} · ${last.label}</strong><p>Recompensa: +${last.coins} moedas e +${last.gems} diamantes. Mercado renovado!</p>`;}else{$("#matchResult").hidden=true;}
}
function resolveMatch(){
 if(!career)return;
 const opponent=career.nextOpponent||opponentNames[(career.round-1)%opponentNames.length];
 const ownPower=getTeamPower(),oppPower=career.opponentPower||62,difference=ownPower-oppPower;
 const winChance=Math.max(.22,Math.min(.68,.43+difference*.012)),drawChance=Math.max(.18,Math.min(.30,.27-Math.abs(difference)*.003));
 const roll=Math.random();let outcome,goalsFor,goalsAgainst,label;
 if(roll<winChance){outcome="win";goalsFor=1+Math.floor(Math.random()*3);goalsAgainst=Math.floor(Math.random()*goalsFor);label="VITÓRIA";}
 else if(roll<winChance+drawChance){outcome="draw";goalsFor=Math.floor(Math.random()*4);goalsAgainst=goalsFor;label="EMPATE";}
 else{outcome="loss";goalsAgainst=1+Math.floor(Math.random()*3);goalsFor=Math.floor(Math.random()*goalsAgainst);label="DERROTA";}
 const reward={win:{coins:100,gems:50},draw:{coins:50,gems:25},loss:{coins:25,gems:15}}[outcome];
 career.coins+=reward.coins;career.gems+=reward.gems;career.stats.played++;
 career.stats[outcome==="win"?"wins":outcome==="draw"?"draws":"losses"]++;
 const match={opponent,goalsFor,goalsAgainst,outcome,label,coins:reward.coins,gems:reward.gems,round:career.round};
 career.lastMatch=match;career.history.unshift(match);career.history=career.history.slice(0,20);
 career.round++;career.nextOpponent=opponentNames[(career.round-1)%opponentNames.length];career.opponentPower=58+Math.floor(Math.random()*13);
 career.market=createMarket();saveCareer();renderCareer();$("#pitchScore").textContent=goalsFor+" — "+goalsAgainst;
 showToast(label+"! Recompensas adicionadas e mercado renovado.");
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
 if($("#careerForm").dataset.edit==="true"){career.clubName=name;saveCareer();renderCareer();closeModal();showToast("Nome do clube atualizado!");return;}
 const captain=new FormData(event.currentTarget).get("captain")||"Kai Nakamura";
 career={clubName:name,captain,season:1,coins:500,gems:100,squad:createStarterSquad(captain),stats:{played:0,wins:0,draws:0,losses:0},trophies:0,round:1,history:[],market:createMarket(),nextOpponent:opponentNames[0],opponentPower:62,createdAt:new Date().toISOString()};
 saveCareer();renderCareer();closeModal();showToast("Clube fundado! Sua carreira começou.");
});
$("#editClub").addEventListener("click",()=>openModal(true));
$("#profileButton").addEventListener("click",()=>showToast(career?"Perfil de "+career.clubName+" · "+career.stats.played+" partidas":"Crie seu clube para iniciar o perfil."));
const playEvents=[{text:"Passe curto no meio-campo",kind:"pass",left:"50%",time:"08'"},{text:"Bola aberta pela direita",kind:"wide",left:"78%",time:"19'"},{text:"LATERAL para o seu time",kind:"throw",left:"91%",time:"27'"},{text:"Chute de fora da área!",kind:"shot",left:"85%",time:"36'"},{text:"TIRO DE META para o adversário",kind:"goal-kick",left:"14%",time:"48'"},{text:"ESCANTEIO! Pressão na área",kind:"corner",left:"96%",time:"63'"},{text:"Passe em profundidade e finalização",kind:"finish",left:"72%",time:"81'"}];
function animateMatch(){const pitch=$("#livePitch"),ball=$("#matchBall"),event=$("#pitchEvent"),timeline=$("#matchTimeline"),button=$("#playMatch");button.disabled=true;pitch.classList.add("playing");$("#pitchScore").textContent="AO VIVO";let index=0;function step(){if(index>=playEvents.length){pitch.classList.remove("playing");resolveMatch();button.disabled=false;return;}const item=playEvents[index++];event.textContent=item.text;timeline.innerHTML="<span>"+item.time+"</span> "+item.text;ball.className="match-ball "+item.kind;ball.style.left=item.left;pitch.classList.toggle("set-piece",["throw","goal-kick","corner"].includes(item.kind));setTimeout(step,850);}step();}
function simulateMatch(){if(career)animateMatch();}
$("#playMatch").addEventListener("click",simulateMatch);
$("#marketGrid").addEventListener("click",event=>{const button=event.target.closest("[data-buy]");if(button&&career)buyPlayer(button.dataset.buy);});
let selectedSpecialty="technical";
document.querySelectorAll("[data-specialty]").forEach(button=>button.addEventListener("click",()=>{selectedSpecialty=button.dataset.specialty;document.querySelectorAll("[data-specialty]").forEach(item=>item.classList.toggle("active",item===button));}));
$("#evolucao").addEventListener("click",event=>{const button=event.target.closest("[data-coach]");if(!button||!career)return;const tier=button.dataset.coach;const config={common:{cost:25,count:1},rare:{cost:50,count:2},legendary:{cost:100,count:3}}[tier];if(career.gems<config.cost){showToast("Diamantes insuficientes para esta sessão.");return;}const eligible=career.squad.filter(player=>totalUpgrades(player)<10);if(!eligible.length){showToast("Todos os jogadores já atingiram o limite +10.");return;}const selected=[];while(selected.length<Math.min(config.count,eligible.length)){const candidate=randomItem(eligible.filter(player=>!selected.includes(player)));selected.push(candidate);}career.gems-=config.cost;selected.forEach(player=>{player.overall++;player.upgrades[selectedSpecialty]=(player.upgrades[selectedSpecialty]||0)+1;});saveCareer();renderCareer();$("#trainingFeedback").textContent="Sessão concluída: "+selected.map(p=>p.name).join(", ")+" receberam +1 em "+({technical:"técnica",physical:"físico",tactical:"tática"}[selectedSpecialty])+".";showToast("Treinamento concluído! "+selected.length+" jogador(es) evoluíram.");});

document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>{document.querySelectorAll(".nav-link").forEach(item=>item.classList.remove("active"));link.classList.add("active");}));
renderCareer();
