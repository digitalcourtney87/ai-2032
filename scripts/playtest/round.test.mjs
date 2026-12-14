import { test } from "node:test";
import { strict as assert } from "node:assert";
import { blank, clock, summary, validate } from "./round.mjs";

const played = (extra = {}) => ({
  ...blank(),consent:true,complete:true,device:"laptop",trade:"yes",decision:"go",
  exposure:"continued",connection:"yes",...extra,
});
test("unstarted slots are not evidence", () => {
  const s=summary(Array.from({length:5},blank));
  assert.equal(s.completed,0);
  assert.equal(s.median,null);
  assert.equal(s.tradeResult,"Pending");
  assert.equal(s.linkResult,"Pending");
});
test("a separate invitation never converts a stop into continuation", () => {
  const stopped=played({decision:"stop",exposure:"invited",connection:"no",device:"phone"});
  const s=summary([played(), played(), played(), played(), stopped]);
  assert.equal(s.keptPlaying,4);
  assert.equal(s.stopped,1);
  assert.equal(s.phones,1);
  assert.equal(s.exposed,5);
  assert.equal(s.unaided,4);
  assert.equal(s.linkResult,"Met");
  assert.ok(validate({...stopped,exposure:"continued"}));
  assert.equal(validate(stopped),"");
});
test("additional players only fill missing exposures", () => {
  const rows=[played(),played(),played({connection:"no"}),played({decision:"stop",exposure:"unseen",trade:"no"}),played({decision:"early",trade:"unknown",exposure:"unseen"})];
  assert.equal(summary(rows).linkResult,"Pending");
  const s=summary([...rows,played(),played(),played()]);
  assert.equal(s.completed,5);
  assert.equal(s.tradeOff,3);
  assert.equal(s.tradeResult,"Incomplete");
  assert.equal(s.sawTurnTwo,3);
  assert.equal(s.noticed,2);
  assert.equal(s.exposed,5);
  assert.equal(s.unaided,4);
  assert.equal(s.keptPlaying,3);
});
test("a weak result is flagged and no extra participant can displace it", () => {
  const s=summary([played(),played(),played(),played({connection:"no"}),played({connection:"no"}),played()]);
  assert.equal(s.linkResult,"Review");
  assert.equal(s.unaided,3);
});
test("median uses only six-lap timings, including stops", () => {
  const s=summary([played({laps:[1,2,3,4,5,270000]}),played({decision:"stop",exposure:"unseen",laps:[1,2,3,4,5,330000]}),played({laps:[1,2]})]);
  assert.equal(s.timed,2);
  assert.equal(clock(s.median),"5:00");
});
test("a declined or unfinished session is excluded", () => {
  const r=played({consent:false});
  assert.ok(validate(r));
  assert.equal(summary([r,played({complete:false})]).completed,0);
});
