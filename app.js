const DIVISIONS=["10ª DIVISÃO","9ª DIVISÃO","8ª DIVISÃO","7ª DIVISÃO","6ª DIVISÃO","5ª DIVISÃO","4ª DIVISÃO","SÉRIE C","SÉRIE B","SÉRIE A"];
const SAVE_KEY="nexusFootballCareerV1";
const $=selector=>document.querySelector(selector);
const divisionTrack=$("#divisionTrack");
DIVISIONS.forEach((division,index)=>{const item=document.createElement("div");item.className="division-item"+(index>=7?" top":"");item.innerHTML=`<strong>${division.replace(" DIVISÃO","")}</strong><small>30 CLUBES</small>`;divisionTrack.appendChild(item);});
const firstNames=["Lucas","Enzo","Rafael","Davi","Caio","Noah","Bruno","Theo","Pedro","Gustavo","Andre","Vitor"];
const lastNames=["Costa","Alves","Rocha","Mendes","Lima","Barros","Nunes","Souza","Pereira","Ribeiro"];
const positions=["GOL","ZAG","ZAG","LAT","LAT","VOL","MC","MEI","PE","PD","ATA"];
const captainData={
 "Kai Nakamura":{overall:88,position:"MEI",initials:"KN",nationality:"Japão"},
 "Mateo Silva":{overall:87,position:"ATA",initials:"MS",nationality:"Brasil"},
 "Leon Fischer":{overall:86,position:"ZAG",initials:"LF",nationality:"Alemanha"}
};
function createStarterSquad(captain){
 const squad=[];
 positions.forEach((position,index)=>squad.push({id:"player-"+(index+1),name:firstNames[index]+" "+lastNames[(index*3)%lastNames.length],position,overall:60+(index%6),rarity:"COMMON",type:"common"}));
 const data=captainData[captain];
 squad.push({id:"captain-1",name:captain,position:data.position,overall:data.overall,rarity:"EPIC",type:"epic",initials:data.initials});
 return squad;
}
function loadCareer(){try{return JSON.parse(localStorage.getItem(SAVE_KEY));}catch{return null;}}
let career=loadCareer();
function saveCareer(){localStorage.setItem(SAVE_KEY,JSON.stringify(career));}
function showToast(message){const toast=$("#toast");toast.textContent=message;toast.classList.add("visible");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("visible"),2800);}
function openModal(edit=false){$("#careerModal").hidden=false;$("#modalTitle").textContent=edit?"Atualize o nome do clube":"Crie a identidade do seu clube";$("#careerForm").dataset.edit=edit?"true":"false";$("#clubNameInput").value=edit?career.clubName:"";if(edit){$("#captainOptions").hidden=true;$("#careerForm>label:nth-of-type(2)").hidden=true;}else{$("#captainOptions").hidden=false;$("#careerForm>label:nth-of-type(2)").hidden=false;}$("#clubNameInput").focus();}
function closeModal(){$("#careerModal").hidden=true;}
function renderCareer(){
 const started=!!career;
 $("#coins").textContent=started?career.coins:0;$("#gems").textContent=started?career.gems:0;
 $("#played").textContent=started?career.stats.played:0;$("#wins").textContent=started?career.stats.wins:0;
 $("#squadCount").textContent=started?career.squad.length:0;$("#divisionStat").textContent=started?"10ª":"10ª";
 $("#seasonLabel").textContent=started?"TEMPORADA "+String(career.season).padStart(2,"0")+" · DIVISÃO 10":"TEMPORADA 01 · DIVISÃO 10";
 $("#startCareer").textContent=started?"VER MEU CLUBE ↗":"CRIAR MEU CLUBE ↗";
 $("#heroTitle").innerHTML=started?`${escapeHtml(career.clubName)}<br><em>rumo à glória.</em>`:"Seu legado<br><em>começa aqui.</em>";
 $("#heroDescription").textContent=started?"Seu clube já está fundado. Cuide do elenco e prepare-se para a primeira partida.":"Crie seu clube, escolha seu capitão e comece a caminhada rumo ao topo do futebol mundial.";
 $("#clubPanel").hidden=!started;
 if(!started)return;
 $("#clubNameHeading").textContent=career.clubName;$("#clubSummaryName").textContent=career.clubName;$("#clubSummaryMeta").textContent="Temporada "+String(career.season).padStart(2,"0")+" · 10ª Divisão · Capitão: "+career.captain;
 $("#captainBadge").textContent="CAPITÃO ÉPICO · "+career.captain;
 $("#squadGrid").innerHTML=career.squad.map(player=>`<article class="player-card ${player.type==="epic"?"epic":""}"><div class="overall">${player.overall}</div><div class="player-position">${player.position}</div><div class="player-initials">${player.initials||player.name.split(" ").map(part=>part[0]).slice(0,2).join("")}</div><div class="player-name">${escapeHtml(player.name)}</div><small class="rarity">${player.rarity}</small></article>`).join("");
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
$("#startCareer").addEventListener("click",()=>career?$("#clubPanel").scrollIntoView({behavior:"smooth"}):openModal());
$("#closeModal").addEventListener("click",closeModal);
$("#careerModal").addEventListener("click",event=>{if(event.target===$("#careerModal"))closeModal();});
$("#careerForm").addEventListener("submit",event=>{
 event.preventDefault();const name=$("#clubNameInput").value.trim();if(name.length<3){showToast("O nome do clube precisa ter pelo menos 3 caracteres.");return;}
 if($("#careerForm").dataset.edit==="true"){career.clubName=name;saveCareer();renderCareer();closeModal();showToast("Nome do clube atualizado!");return;}
 const captain=new FormData(event.currentTarget).get("captain")||"Kai Nakamura";
 career={clubName:name,captain,season:1,coins:500,gems:100,squad:createStarterSquad(captain),stats:{played:0,wins:0,draws:0,losses:0},trophies:0,createdAt:new Date().toISOString()};
 saveCareer();renderCareer();closeModal();showToast("Clube fundado! Sua carreira começou.");
});
$("#editClub").addEventListener("click",()=>openModal(true));
$("#profileButton").addEventListener("click",()=>showToast(career?"Perfil de "+career.clubName+" · "+career.stats.played+" partidas":"Crie seu clube para iniciar o perfil."));
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>{document.querySelectorAll(".nav-link").forEach(item=>item.classList.remove("active"));link.classList.add("active");}));
renderCareer();
