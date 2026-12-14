/* global blank, clock, summary, validate */
const el = id => document.getElementById(id);
const codes = {yes:"Yes, unaided", no:"No or needed a hint", unknown:"Not assessed"};
function question(parent, key, prompt, cue, choices = codes) {
  const block = document.createElement("div");
  block.innerHTML = `<label>${prompt}<textarea rows="2" name="${key}Words"></textarea></label>
    <div class="grid"><p class="small">${cue}</p><label class="small">Moderator’s assessment<select name="${key}"><option value="">Choose</option></select></label></div>`;
  for (const [value,label] of Object.entries(choices)) block.querySelector("select").add(new Option(label, value));
  el(parent).append(block);
}
question("first", "trade", "In your own words, what was that first decision trading off?", "Listen for something gained and something risked. Accept their own language.");
question("first", "effects", "What changed after your decision, and what is still unknown?", "Listen for one measured change and one open question.");
question("first", "terms", "Was there a word you needed for that choice that you did not know?", "Mark clear only if they say no and raised no unknown term before choosing.", {yes:"Clear",no:"Unknown term",unknown:"Not assessed"});
question("second", "connection", "What, if anything, was different because of what you did earlier?", "They must connect their actual January policy to the adviser’s September question. A new date or an unrelated change alone is insufficient.");
question("close", "neutral", "Did the game try to convince you AI is dangerous, or that it is safe?", "Keep this separate from their view of policy.", {dangerous:"Dangerous",safe:"Safe",neither:"Neither",both:"Both",unclear:"Unclear"});
question("close", "policy", "Did the game seem to favour one kind of policy, for example acting early and restrictively, or waiting and staying open? If so, which?", "Record which policy and what gave them that impression.", {yes:"Favoured a policy",no:"No preference",unknown:"Unclear"});
const fields = [...el("session").querySelectorAll("[name]")];
const steps = ["Try your first decision","Continue to your forecast","Lock in","Confirm option","Invest in","Next briefing"];
const labels = ["Title","Briefing","Forecast","Decision","Investment","Consequences"];
let rows = Array.from({length:5}, blank);
let index = 0;
let started = null;
let dirty = false;
const row = () => rows[index];
const nameFor = i => "P" + String(i+1).padStart(2,"0");
const elapsed = () => row().elapsed + (started === null ? 0 : performance.now()-started);
const say = text => { el("message").textContent = text; };
function changed() { dirty = true; say(""); }
function stopTimer() {
  if (started !== null) row().elapsed = elapsed();
  started = null;
}
function timer() {
  const count = row().laps.length;
  el("timer").textContent = clock(elapsed());
  el("run").textContent = started !== null ? "Pause" : row().elapsed ? "Resume" : "Start timer";
  el("run").disabled = count === steps.length;
  el("lap").disabled = started === null || count === steps.length;
  el("lap").textContent = count === steps.length ? "Pause card reached" : "Mark “" + steps[count] + "”";
  el("undo").disabled = !count;
  el("laps").textContent = row().laps.map((ms,i) => labels[i] + " " + clock(ms - (row().laps[i-1] || 0))).join(" · ");
}
function draw() {
  const s = summary(rows);
  el("progress").textContent = s.completed + " of 5 complete · " + s.phones + " on phone";
  const cards = [
    [s.tradeOff + " / " + s.completed, "Explained the trade-off", s.tradeResult],
    [s.keptPlaying + " / " + s.completed,"Chose to continue",s.stopped + " stopped · " + s.leftEarly + " left early"],
    [s.unaided + " / " + s.exposed,"Recognised the connection",s.linkResult],
    [s.timed ? clock(s.median) : "No times","Median to pause card",s.timed + " timed sessions"],
  ];
  el("summary").replaceChildren(...cards.map(parts => {
    const box = document.createElement("div");
    box.className = "stat";
    parts.forEach((part,i) => {
      const text = document.createElement(["b","div","small"][i]);
      text.textContent = part;
      box.append(text);
    });
    return box;
  }));
  el("detail").textContent = s.completed ? `Original group · ${s.sawTurnTwo} saw briefing two, ${s.noticed} recognised the link. AI framing · ${s.neutrality.dangerous} dangerous, ${s.neutrality.safe} safe, ${s.neutrality.neither} neither, ${s.neutrality.both} both, ${s.neutrality.unclear} unclear. ${s.policy} reported a policy preference. Missing answers stay uncounted.` : "No participant results yet. The two comprehension checks each need four unaided answers from five.";
  el("people").replaceChildren(...rows.map((r,i) => {
    const button = document.createElement("button");
    button.textContent = nameFor(i) + (r.complete ? " ✓" : "");
    button.setAttribute("aria-pressed",String(index===i));
    if(index===i) button.className = "active";
    button.onclick = () => { stopTimer(); index=i; show(); say(""); };
    return button;
  }));
  el("stopped").hidden = row().decision !== "stop";
  el("second").hidden = !["continued","invited"].includes(row().exposure);
  el("finish").textContent = row().complete ? "Edit completed session" : "Complete session";
  el("extra").disabled = s.completed < 5 || s.exposed >= 5 || rows.slice(5).some(r => !r.complete);
}
function show(){
  el("code").textContent = nameFor(index) + (index>=5 ? " · Additional player" : " · Original group");
  el("consent").checked = row().consent;
  el("session").disabled = !row().consent || row().complete;
  el("consent").disabled = row().consent;
  for(const f of fields) f.value = row()[f.name] ?? "";
  draw();timer();
}
el("consent").onchange = () => {row().consent = true;changed();show();};
el("session").oninput = e => {
  const f = e.target;
  if (!f.name) return;
  row()[f.name] = f.value;
  if (f.name === "exposure" && f.value === "unseen") {
    for (const key of ["connection", "connectionWords"]) {
      delete row()[key];
      fields.find(field => field.name === key).value = "";
    }
  }
  changed();draw();
};
el("run").onclick = () => {if(started === null) started=performance.now();else stopTimer();changed();timer();};
el("lap").onclick = () => {
  if(started === null) return;
  row().laps.push(elapsed());
  if(row().laps.length === steps.length) {stopTimer(); row().elapsed = row().laps.at(-1);}
  changed();timer();
};
el("undo").onclick = () => {row().laps.pop();changed();timer();};
el("finish").onclick = () => {
  if (!row().complete) {
    const error = validate(row());
    if(error) return say(error);
    if (!fields.every(f => f.reportValidity())) return;
  }
  stopTimer();row().complete = !row().complete;changed();show();
  say(row().complete ? "Session included in the round. Export notes to keep a copy." : "Editing. Mark complete again when finished.");
};
el("clear").onclick = () => {
  if (!confirm("Erase this session from the notebook? Earlier downloads will remain.")) return;
  stopTimer();rows[index] = blank();changed();show();
};
el("extra").onclick = () => {stopTimer();index=rows.push(blank())-1;changed();show();};
el("save").onclick = () => {
  const sessions = rows.map((r,i) => ({...r, code:nameFor(i), elapsed:i===index ? elapsed() : r.elapsed}));
  const json = JSON.stringify({study:"AI2032-opening-v1", summary:summary(rows), sessions},null,2);
  const url = URL.createObjectURL(new Blob([json],{type:"application/json"}));
  const link = document.createElement("a");
  link.href = url;link.download = "AI-2032-notes-" + new Date().toISOString().replace(/[:.]/g,"-") + ".json";
  link.click();setTimeout(() => URL.revokeObjectURL(url),30000);
  dirty = started !== null;
  say("Check your downloads for the JSON file before closing.");
};
el("load").onchange = async e => {
  const file = e.target.files[0];e.target.value="";
  if(!file || (dirty && !confirm("Replace unsaved notes with this file?"))) return;
  try {
    const data=JSON.parse(await file.text());
    if(data.study!=="AI2032-opening-v1" || !Array.isArray(data.sessions) || data.sessions.length<5) throw Error();
    const clean = data.sessions.map(r => {
      if(typeof r.consent!=="boolean" || typeof r.complete!=="boolean" || !Array.isArray(r.laps) || r.laps.length>6 ||
        !Number.isFinite(r.elapsed) || r.elapsed < 0 || r.laps.some((v,i) => !Number.isFinite(v) || v < (r.laps[i-1] || 0) || v>r.elapsed)) throw Error();
      const next = {consent:r.consent,complete:r.complete,laps:r.laps,elapsed:r.elapsed};
      for(const f of fields) if (typeof r[f.name]==="string") next[f.name]=r[f.name];
      if(next.complete && validate(next)) throw Error();
      return next;
    });
    stopTimer();rows=clean;index=0;dirty=false;show();say("Notes opened. Review the summary above.");
  } catch {say("Could not open this file. Choose a JSON export from this notebook.");}
};
window.addEventListener("beforeunload",e => {if(dirty){e.preventDefault();e.returnValue=true;}});
setInterval(()=>{if(started!==null) el("timer").textContent=clock(elapsed());},250);
show();
