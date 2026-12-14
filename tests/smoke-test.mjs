import fs from "node:fs";
import assert from "node:assert/strict";

const read = path => fs.readFileSync(path, "utf8");
const app = read("app.js");
const html = read("index.html");
const css = read("styles.css");
const manifest = JSON.parse(read("manifest.webmanifest"));
const sw = read("sw.js");

function extractFunction(source, name) {
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "Missing function: " + name);
  const open = source.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}") {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error("Unclosed function: " + name);
}

const divisionMatch = app.match(/const DIVISIONS=(\[[^\n]+\]);/);
const teamMatch = app.match(/const TEAM_NAMES=(\[[^\n]+\]);/);
assert.ok(divisionMatch && teamMatch, "Division and club data must be declared");
const divisions = JSON.parse(divisionMatch[1]);
const teamNames = JSON.parse(teamMatch[1]);

const schedule = new Function(extractFunction(app, "makeSchedule") + "; return makeSchedule();")();
assert.equal(schedule.length, 29, "A season must contain 29 rounds");
assert.ok(schedule.every(round => round.length === 15), "Each round must contain 15 matches");
const appearances = Array(30).fill(0);
const pairings = new Set();
for (const round of schedule) {
  for (const [home, away] of round) {
    assert.notEqual(home, away, "A club cannot play itself");
    appearances[home]++;
    appearances[away]++;
    const key = [Math.min(home, away), Math.max(home, away)].join("-");
    assert.ok(!pairings.has(key), "A pairing must not repeat");
    pairings.add(key);
  }
}
assert.ok(appearances.every(count => count === 29), "Every club must play 29 matches");
assert.equal(pairings.size, 435, "A 30-club single round robin has 435 unique matches");

const leagueFn = extractFunction(app, "makeLeagueTeams");
const leagueTeams = new Function("TEAM_NAMES", leagueFn + "; return makeLeagueTeams('Nexus Test FC');")(teamNames);
assert.equal(leagueTeams.length, 30, "The active division must contain 30 clubs");
assert.equal(leagueTeams.filter(team => team.isUser).length, 1, "The user's club must appear exactly once");

const rivalFn = extractFunction(app, "makeRivalDivisionTable");
const rivalTablesFn = extractFunction(app, "makeRivalDivisionTables");
const rivals = new Function("DIVISIONS", "TEAM_NAMES", rivalFn + "; return makeRivalDivisionTable(0);")(divisions, teamNames);
assert.equal(rivals.length, 30, "Each simulated rival division must contain 30 clubs");
for (const team of rivals) {
  assert.equal(team.played, 29);
  assert.equal(team.wins + team.draws + team.losses, 29, "Rival table record must total 29 matches");
  assert.equal(team.points, team.wins * 3 + team.draws);
}
const rivalTables = new Function("DIVISIONS", "TEAM_NAMES", rivalFn + ";" + rivalTablesFn + "; return makeRivalDivisionTables(0);")(divisions, teamNames);
assert.equal(rivalTables.length, 10, "The career must track all ten divisions");
assert.equal(rivalTables.filter(table => table === null).length, 1, "Only the active division is managed as the player's live table");

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, "HTML IDs must be unique");
const missingSelectors = [...app.matchAll(/\$\("#([A-Za-z0-9_-]+)"\)/g)]
  .map(match => match[1])
  .filter(id => !ids.includes(id) && id !== "pitchEvent");
assert.deepEqual([...new Set(missingSelectors)], [], "Static JS selectors must exist in HTML");
assert.ok(app.includes('if(eventLabel)eventLabel.textContent=message;'), "Optional legacy pitch event must be guarded");

assert.equal(divisions.length, 10);
assert.equal(manifest.display, "standalone");
assert.ok(manifest.start_url && manifest.scope);
assert.ok(manifest.icons.length > 0);
assert.ok(sw.includes("addEventListener(\"fetch\""), "Service worker must support offline fetches");
assert.ok(app.includes("common:{cost:25,count:1},rare:{cost:50,count:2},legendary:{cost:100,count:3}"));
assert.ok(app.includes("totalUpgrades(player)<10"), "Player upgrades must stop at +10");
assert.ok(app.includes("career.championsParticipants=[...automatic,...fourthPlaces]"), "Champions qualification must build a 36-club field");
assert.ok(app.includes("career.season%4===0"), "World Cup must recur every four seasons");
assert.ok(app.includes('career.legendMarketUnlocked=true;career.divisionIndex=7'), "Winning Series A must unlock Legends and return to Series C");
assert.ok(app.includes("function attemptTackle()"), "A defensive tackle action must exist");
assert.ok(app.includes("DEFESA DO GOLEIRO"), "Goalkeeper saves must exist");
assert.equal((css.match(/{/g) || []).length, (css.match(/}/g) || []).length, "CSS braces must balance");

console.log("NEXUS smoke tests: all checks passed.");
