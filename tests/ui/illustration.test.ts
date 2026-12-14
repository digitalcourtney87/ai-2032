import { createElement, createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { loadContent, publicContent } from "../../src/content";
import { Chapter, Finale, landscapes, yearChange } from "../../src/ui/components/Chapter";
import { Portrait } from "../../src/ui/components/Portrait";
import { createSession } from "../../src/ui/session";
import { exampleActions, exampleSeed } from "../../src/ui/crisisPreview";

const content = loadContent();
const pub = publicContent(content);
const api = createSession(content);

test("the four advisers use distinct portrait quadrants, separate from their accessible names", () => {
  const portraits = pub.advisers.map(({ id }) => renderToStaticMarkup(createElement(Portrait, { id })));
  expect(new Set(portraits).size).toBe(4);
  for (const portrait of portraits) {
    expect(portrait).toContain('alt=""');
    expect(portrait).toContain('aria-hidden="true"');
  }
});

test("every ending has its own landscape, description and immediately readable title", () => {
  const ids = Object.keys(pub.endings);
  expect(Object.keys(landscapes).sort()).toEqual([...ids].sort());
  expect(new Set(ids.map(id => landscapes[id]!.position)).size).toBe(ids.length);
  for (const id of ids) {
    const title = pub.endings[id]!.title;
    const markup = renderToStaticMarkup(createElement(Finale, { id, title, heading: createRef<HTMLHeadingElement>() }));
    expect(markup).toContain(landscapes[id]!.alt);
    expect(markup).toContain(title + "</h1>");
    expect(markup).toContain("October 2032");
    expect(markup).toContain("October 2034");
  }
});

test("dates follow completed scheduled briefings only, skipping the undated interruption", () => {
  const signed = api.apply(api.start(exampleSeed), exampleActions("ready")).signed;
  const changes = signed.map(({ scenarioId }, i) => yearChange(pub, signed.slice(0, i), scenarioId));
  expect(changes).toEqual([undefined, undefined, { previous: "2027-09", date: "2028-06" }, undefined, undefined]);
  const election = yearChange(pub, signed, "deepfake-election");
  expect(election).toEqual({ previous: "2028-10", date: "2029-05" });
  const markup = renderToStaticMarkup(createElement(Chapter, election!));
  expect(markup).toContain("October 2028");
  expect(markup).toContain("May 2029");
  expect(markup).not.toContain("2030");
});

test("the last jump spans two years without inventing an intervening turn", () => {
  const change = yearChange(pub, [{ scenarioId: "sandbagging-finding", turn: 7, choiceId: "A" }], "threshold-2032");
  expect(change).toEqual({ previous: "2030-11", date: "2032-10" });
});
