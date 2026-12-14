const DIVISIONS = ["10ª DIVISÃO","9ª DIVISÃO","8ª DIVISÃO","7ª DIVISÃO","6ª DIVISÃO","5ª DIVISÃO","4ª DIVISÃO","SÉRIE C","SÉRIE B","SÉRIE A"];
const CLUBS_PER_DIVISION = 30;
const CHAMPIONS_LEAGUE_SIZE = 36;

function buildDivisionTables(){
  return DIVISIONS.map((division, divisionIndex)=>({
    division,
    tier: divisionIndex + 1,
    teams: Array.from({length:CLUBS_PER_DIVISION},(_,i)=>({
      id:`D${divisionIndex+1}-T${i+1}`,
      name:`Clube ${String(i+1).padStart(2,"0")}`,
      division,
      divisionIndex,
      points:Math.floor(Math.random()*70),
      goalDifference:Math.floor(Math.random()*35)-10,
      goalsFor:Math.floor(Math.random()*65)
    })).sort((a,b)=>b.points-a.points || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor)
      .map((team,index)=>({...team,position:index+1}))
  }));
}

// Select exactly 36: the top three in each division, plus the six strongest fourth-place teams.
function qualifyForChampionsLeague(tables){
  const automatic = tables.flatMap(table=>table.teams.slice(0,3));
  const fourthPlace = tables.map(table=>table.teams[3]).filter(Boolean)
    .sort((a,b)=>b.points-a.points || b.goalDifference-a.goalDifference || b.goalsFor-a.goalsFor);
  const qualifiers = [...automatic,...fourthPlace.slice(0,6)];
  if(qualifiers.length!==CHAMPIONS_LEAGUE_SIZE) throw new Error("A Champions League deve ter exatamente 36 clubes.");
  return qualifiers.map((team,index)=>({...team,qualificationSeed:index+1}));
}

function championsLeagueOutcome(position){
  if(position>=1 && position<=8) return "Oitavas de final";
  if(position>=9 && position<=24) return "Playoffs";
  return "Eliminado";
}

const divisionTrack=document.querySelector("#divisionTrack");
DIVISIONS.forEach((division,index)=>{
  const item=document.createElement("div");
  item.className="division-item"+(index>=7?" top":"");
  item.innerHTML=`<strong>${division.replace(" DIVISÃO","")}</strong><small>30 CLUBES</small>`;
  divisionTrack.appendChild(item);
});

const tables=buildDivisionTables();
const qualifiers=qualifyForChampionsLeague(tables);
console.info("Nexus Football — clubes:",tables.length*CLUBS_PER_DIVISION);
console.info("Champions League — classificados:",qualifiers.length);
console.info("Formato de classificação:",qualifiers.map((team,index)=>({clube:team.name,divisao:team.division,posicao:index+1,fase:championsLeagueOutcome(index+1)})));

document.querySelector("#startCareer").addEventListener("click",()=>{
  document.querySelector("#elenco").scrollIntoView({behavior:"smooth",block:"center"});
});
