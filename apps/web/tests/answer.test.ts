import { describe, expect, it } from "vitest";

import { computeSuccessionDepths } from "@/features/answer/components/shared";
import { isUsableImageUrl, wikiPageUrl } from "@/features/answer/image-lookup";
import {
  buildRouteGeoJsonLegs,
  buildRouteLegs,
  computeMapViewport,
  hasAntimeridianCrossing,
  projectLonLat,
} from "@/features/answer/components/world-svg";
import { examplePrograms } from "@workspace/answer/examples";
import {
  answerTitle,
  beatVisuals,
  lastDrawable,
  splitSentences,
  tidyProgram,
  validateOpenUI,
} from "@workspace/answer/program";
import { hasHeadline, toExchanges } from "@/features/chat/transcript";
import type { TranscriptMessage } from "@/features/chat/transcript";

const storyProgram = [
  `root = Spread("Magellan's fleet went west around the world", "story", opening, middle, closing, "1519 - 1522")`,
  `opening = Beat("Five ships left Seville in 1519, and only one returned three years later.", voyage)`,
  `voyage = RouteMap("The westward track", [{ name: "Seville", lat: 37.39, lon: -5.98, year: "1519" }, { name: "Guam", lat: 13.44, lon: 144.79, year: "1521" }], true)`,
  `middle = Beat("Spain sailed west to avoid Portuguese waters and entered the Pacific in 1520.", stats)`,
  `stats = StatGrid([{ label: "Ships", value: "5", sublabel: "1 returned", highlight: true }])`,
  `closing = Beat("Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home.", outcome)`,
  `outcome = SplitBar("Crew fate", "men", [{ label: "Lost", value: 252, highlight: true }, { label: "Returned", value: 18 }])`,
].join("\n");

describe("openui gate", () => {
  it("accepts all three approved example programs", () => {
    expect(examplePrograms).toHaveLength(3);
    for (const example of examplePrograms) {
      const result = validateOpenUI(example);
      expect(result.errors).toEqual([]);
      expect(result.valid).toBe(true);
    }
  });

  it("accepts every visual component inside a Beat", () => {
    const visuals = [
      `WorldPin("Capitals", [{ name: "Rome", lat: 41.9, lon: 12.5, highlight: true }])`,
      `Lifespans("Eras", [{ name: "Principate", start: -27, end: 284, certainty: "approx" }, { name: "Dominate", start: 284, end: 476 }], "Year")`,
      `Timeline("Turning points", [{ label: "27 BC", title: "Augustus takes power", certainty: "exact" }])`,
      `PeriodZoom("Titanic night", "20th century", 1900, 2000, "14-15 Apr 1912", 1912, 1913, [{ label: "23:40", title: "Iceberg hit" }, { label: "02:20", title: "Sank", highlight: true }])`,
      `ScaleCompare("Heights", "m", [{ name: "Colosseum", value: 48, silhouette: "building" }, { name: "Person", value: 1.7, silhouette: "person" }])`,
      `ThenVsNow("Population", "150 AD", "1M+", "500 AD", "100k")`,
      `Succession("Julio-Claudians", [{ name: "Augustus", highlight: true }, { name: "Tiberius", parent: "Augustus" }])`,
      `CauseChain("Third century crisis", [{ title: "Succession fights", year: "235 AD", outcome: "Army rule" }])`,
      `QuoteCard("I found Rome a city of bricks and left it a city of marble.", "Augustus", "14 AD")`,
      `Myth("Rome fell in a single night.", "Western imperial power frayed over more than a century.", "Late Roman chronicles", "false")`,
      `SplitBar("Crew fate", "men", [{ label: "Lost", value: 252, highlight: true }, { label: "Returned", value: 18 }])`,
      `SeriesChart("Denarius silver content", "% silver", [{ label: "64 AD", value: 93.5 }, { label: "194 AD", value: 50, highlight: true }, { label: "270 AD", value: 5, highlight: true }])`,
      `RankBars("Ancient cities", "residents", [{ name: "Rome", value: 1000000, icon: "colosseum", highlight: true }, { name: "Alexandria", value: 400000 }])`,
      `ComparisonMatrix("Athens vs Sparta", ["Athens", "Sparta"], [{ label: "Navy", icon: "sailboat", cells: [{ text: "Strong", state: "yes" }, { text: "Weak", state: "no" }] }])`,
      `FlowDiagram("Trade flow", [{ id: "a", label: "East", icon: "temple" }, { id: "b", label: "West", icon: "colosseum" }], [{ from: "a", to: "b", label: "Silk", weight: 2 }])`,
      `StatGrid([{ label: "Ships", value: "5", icon: "ship" }])`,
      `ImageCard("RMS Titanic", "RMS Titanic", "Southampton, 1912", "Wikimedia Commons")`,
      `ImagePair("Two ancient sites", "Pompeii", "Pompeii", "Great Pyramid", "Great Pyramid of Giza")`,
      `Pictogram("Crew home", "people", "men", [{ label: "Set out", value: 270 }, { label: "Came home", value: 18, highlight: true }])`,
      `TerritoryMap("Rome in 117", 117, [{ name: "Roman Empire", highlight: true }])`,
    ];
    const editorialVisuals = new Set([
      "Timeline",
      "ThenVsNow",
      "StatGrid",
      "Succession",
      "CauseChain",
      "QuoteCard",
      "Myth",
    ]);
    for (const visual of visuals) {
      const name = visual.slice(0, visual.indexOf("("));
      const withVisual = storyProgram
        .replace(
          `outcome = SplitBar("Crew fate", "men", [{ label: "Lost", value: 252, highlight: true }, { label: "Returned", value: 18 }])`,
          `outcome = ${visual}`,
        )
        .replace(
          `stats = StatGrid([{ label: "Ships", value: "5", sublabel: "1 returned", highlight: true }])`,
          editorialVisuals.has(name)
            ? `stats = ScaleCompare("Fleet", "ships", [{ name: "Out", value: 5, silhouette: "ship" }, { name: "Back", value: 1, silhouette: "ship", highlight: true }])`
            : `stats = StatGrid([{ label: "Ships", value: "5", sublabel: "1 returned", highlight: true }])`,
        );
      expect(validateOpenUI(withVisual).errors).toEqual([]);
    }
  });

  it("lists each Beat's visual in order", () => {
    expect(beatVisuals(validateOpenUI(storyProgram).result)).toEqual([
      "RouteMap",
      "StatGrid",
      "SplitBar",
    ]);
    expect(beatVisuals(null)).toEqual([]);
  });

  it("rejects a non-plain beat missing a visual", () => {
    const missingVisual = storyProgram.replace(
      `closing = Beat("Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home.", outcome)\noutcome = SplitBar("Crew fate", "men", [{ label: "Lost", value: 252, highlight: true }, { label: "Returned", value: 18 }])`,
      `closing = Beat("Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home.")`,
    );
    expect(validateOpenUI(missingVisual).valid).toBe(false);
    expect(validateOpenUI(missingVisual).drawable).toBe(true);
  });

  it("accepts a short narrative heading on Beat and rejects long or excited ones", () => {
    const withHeading = storyProgram.replace(
      `middle = Beat("Spain sailed west to avoid Portuguese waters and entered the Pacific in 1520.", stats)`,
      `middle = Beat("Spain sailed west to avoid Portuguese waters and entered the Pacific in 1520.", stats, "Blocking the east forced a three-year detour west")`,
    );
    expect(validateOpenUI(withHeading).errors).toEqual([]);

    const excitedHeading = storyProgram.replace(
      `middle = Beat("Spain sailed west to avoid Portuguese waters and entered the Pacific in 1520.", stats)`,
      `middle = Beat("Spain sailed west to avoid Portuguese waters and entered the Pacific in 1520.", stats, "A daring race across the ocean!")`,
    );
    expect(validateOpenUI(excitedHeading).valid).toBe(false);

    const longHeading = storyProgram.replace(
      `middle = Beat("Spain sailed west to avoid Portuguese waters and entered the Pacific in 1520.", stats)`,
      `middle = Beat("Spain sailed west to avoid Portuguese waters and entered the Pacific in 1520.", stats, "Because Portugal held every eastern port along Africa the fleet had to gamble on crossing an unknown ocean west")`,
    );
    expect(validateOpenUI(longHeading).valid).toBe(false);
  });

  it("rejects duplicate visual component types in one Spread", () => {
    const duplicateVisual = storyProgram.replace(
      `outcome = SplitBar("Crew fate", "men", [{ label: "Lost", value: 252, highlight: true }, { label: "Returned", value: 18 }])`,
      `outcome = StatGrid([{ label: "Lost", value: "252" }])`,
    );
    const result = validateOpenUI(duplicateVisual);
    expect(result.valid).toBe(false);
    expect(result.drawable).toBe(true);
    expect(result.errors.some((error) => error.includes("Do not repeat StatGrid"))).toBe(true);
  });

  it("rejects a Spread with fewer than 2 graphic visuals", () => {
    const boxHeavy = [
      `root = Spread("Magellan's fleet went west around the world", "story", opening, middle, closing, "1519 - 1522")`,
      `opening = Beat("Five ships left Seville in 1519, and only one returned three years later.", stats)`,
      `stats = StatGrid([{ label: "Ships", value: "5" }])`,
      `middle = Beat("Spain sailed west to avoid Portuguese waters and entered the Pacific in 1520.", contrast)`,
      `contrast = ThenVsNow("Fleet size", "1519", "5 ships", "1522", "1 ship")`,
      `closing = Beat("Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home.", outcome)`,
      `outcome = CauseChain("Why they survived", [{ title: "Elcano took command", year: "1521" }])`,
    ].join("\n");
    const result = validateOpenUI(boxHeavy);
    expect(result.valid).toBe(false);
    expect(result.drawable).toBe(true);
    expect(result.errors.some((error) => error.includes("at least 2 graphic visuals"))).toBe(true);
  });

  it("rejects a reply missing a beat", () => {
    const missingClosing = [
      `root = Spread("Magellan's fleet went west", "story", opening, middle)`,
      `opening = Beat("Five ships and about 270 men left Seville in 1519. One ship came back in 1522.")`,
      `middle = Beat("They sailed west because Portugal held the eastern route. The fleet crossed the Pacific in late 1520.")`,
    ].join("\n");
    expect(validateOpenUI(missingClosing).valid).toBe(false);
  });

  it("rejects an opening beat with no number", () => {
    const noNumber = storyProgram.replace(
      `opening = Beat("Five ships left Seville in 1519, and only one returned three years later.", voyage)`,
      `opening = Beat("Several ships left Spain long ago, and very few sailors returned.", voyage)`,
    );
    expect(validateOpenUI(noNumber).valid).toBe(false);
  });

  it("allows 1 to 2 caption sentences and rejects 3 or more", () => {
    const threeSentences = storyProgram.replace(
      `middle = Beat("Spain sailed west to avoid Portuguese waters and entered the Pacific in 1520.", stats)`,
      `middle = Beat("Spain wanted to reach the Spice Islands quickly. Portugal controlled the route east around Africa. So Magellan proposed sailing west instead.", stats)`,
    );
    expect(validateOpenUI(threeSentences).valid).toBe(false);
  });

  it("rejects a 3-word punch sentence", () => {
    const punch = storyProgram.replace(
      "Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home.",
      "Elcano finished it.",
    );
    expect(validateOpenUI(punch).valid).toBe(false);
  });

  it("rejects paragraphs and sentences that run long", () => {
    const longSentence = storyProgram.replace(
      "Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home.",
      "Juan Sebastian Elcano brought the last ship home to Spain after a long and hungry run across the Indian Ocean, around the Cape of Good Hope, past the Portuguese forts on the coast of Africa, and then up the whole length of the Atlantic to the river at Seville.",
    );
    expect(validateOpenUI(longSentence).valid).toBe(false);

    const longBeat = storyProgram.replace(
      "Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home.",
      "Juan Sebastian Elcano took command of the battered Victoria after the battle at Mactan in 1521 with very few healthy sailors left. The surviving crew sailed across the entire Indian Ocean avoiding Portuguese patrols until they finally reached Seville in September 1522 carrying cloves and detailed journals.",
    );
    expect(validateOpenUI(longBeat).valid).toBe(false);
  });

  it("keeps decimals and abbreviations intact when splitting sentences", () => {
    const sentences = splitSentences(
      "The ship was 269.1 meters long and carried 2,224 people in c. 1912. Most passengers stayed on deck for hours.",
    );
    expect(sentences).toHaveLength(2);
  });

  it("rejects em dashes, en dashes, smart quotes, ellipses and exclamation marks", () => {
    for (const bad of [
      "\u2014",
      "\u2013",
      "\u201Cwest\u201D",
      "\u2018west\u2019",
      "\u2026",
      "...",
    ]) {
      const flashy = storyProgram.replace("three years later", `three ${bad} years later`);
      expect(flashy).not.toBe(storyProgram);
      expect(validateOpenUI(flashy).valid).toBe(false);
    }
    const excited = storyProgram.replace(
      "so Juan Sebastian Elcano brought the last ship home.",
      "so Juan Sebastian Elcano brought the last ship home!",
    );
    expect(excited).not.toBe(storyProgram);
    expect(validateOpenUI(excited).valid).toBe(false);
  });

  it("requires a Witness in person mode and a Myth in record mode", () => {
    const personWithoutWitness = storyProgram.replace(`"story"`, `"person"`);
    expect(validateOpenUI(personWithoutWitness).valid).toBe(false);

    const recordWithoutMyth = storyProgram.replace(`"story"`, `"record"`);
    expect(validateOpenUI(recordWithoutMyth).valid).toBe(false);
  });

  it("rejects plain prose and mixed prose replies", () => {
    expect(validateOpenUI("Rome fell in 476 AD.").valid).toBe(false);
    expect(validateOpenUI(`Here is the answer:\n${storyProgram}`).valid).toBe(false);
    expect(validateOpenUI(`${storyProgram}\nLet me know more!`).valid).toBe(false);
  });

  it("rejects markdown fenced replies", () => {
    expect(validateOpenUI(`\`\`\`openui\n${storyProgram}\n\`\`\``).valid).toBe(false);
    expect(validateOpenUI(`\`\`\`\n${storyProgram}\n\`\`\``).valid).toBe(false);
  });

  it("rejects truncated replies", () => {
    expect(validateOpenUI(storyProgram.slice(0, storyProgram.length - 12)).valid).toBe(false);
    expect(
      validateOpenUI(
        `root = Spread("Magellan went west", "story", opening, middle, closing)\nopening = Beat("5 ships`,
      ).valid,
    ).toBe(false);
  });

  it("rejects replies with unresolved references or missing root", () => {
    expect(
      validateOpenUI(`root = Spread("Magellan went west", "story", opening, middle, closing)`)
        .valid,
    ).toBe(false);
    expect(validateOpenUI('witness = Witness("No root", "Chronicler", "1491 - 1531")').valid).toBe(
      false,
    );
    expect(validateOpenUI('root = UnknownWidget("Oops")').valid).toBe(false);
  });
});

describe("questions outside the usual story", () => {
  const plain = `root = Spread("Historica tells stories about the past", "plain", opening)\nopening = Beat("Hello, and welcome to Historica. You could ask why the Titanic sank so quickly.")`;

  it("accepts one Beat with no number in plain mode only", () => {
    expect(validateOpenUI(plain).errors).toEqual([]);
    expect(validateOpenUI(plain.replace(`"plain"`, `"story"`)).drawable).toBe(false);
  });

  it("counts sentences and words in scripts without spaces or Latin punctuation", () => {
    expect(splitSentences("本能寺の変は1582年に起きました。光秀は信長を討ちました。")).toHaveLength(
      2,
    );
    expect(splitSentences("متى ولد صلاح الدين؟ ولد في تكريت.")).toHaveLength(2);
    const japanese = plain.replace(
      "Hello, and welcome to Historica. You could ask why the Titanic sank so quickly.",
      "本能寺の変は1582年に起きました。明智光秀は主君の織田信長を討ちました。",
    );
    expect(validateOpenUI(japanese).errors).toEqual([]);
  });

  it("still shows a readable answer when only its writing breaks a rule", () => {
    const flashy = storyProgram.replace("three years later", "three years later \u2014 barely");
    expect(validateOpenUI(flashy)).toMatchObject({ valid: false, drawable: true });
    expect(lastDrawable([flashy])).toBe(flashy);
    expect(answerTitle(flashy)).toBe("Magellan's fleet went west around the world");
  });
});

describe("tidying punctuation", () => {
  it("turns dashes, curly quotes and ellipses into the plain marks the rules ask for", () => {
    const flashy = storyProgram
      .replace("three years later", "three years later \u2014 barely")
      .replace("avoid Portuguese waters", "avoid \u201CPortuguese\u201D waters\u2026")
      .replace("1519 - 1522", "1519 \u2013 1522")
      .replace("Magellan died halfway", "Magellan\u2019s crew saw him die halfway...");
    const tidied = tidyProgram(flashy);
    expect(tidied).toContain("three years later - barely");
    expect(tidied).toContain("avoid 'Portuguese' waters.");
    expect(tidied).toContain("1519 - 1522");
    expect(tidied).toContain("Magellan's crew saw him die halfway.");
    expect(validateOpenUI(tidied).errors).toEqual([]);
  });

  it("leaves a program with plain punctuation as it is", () => {
    expect(tidyProgram(storyProgram)).toBe(storyProgram);
  });

  it("never closes a single-quoted string with the quote it swaps in", () => {
    const singleQuoted = storyProgram.replace(
      `Beat("Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home."`,
      `Beat('Magellan\u2019s fleet lost its captain in 1521, so Elcano brought the \u201Clast\u201D ship home.'`,
    );
    const { drawable, result } = validateOpenUI(tidyProgram(singleQuoted));
    expect(drawable).toBe(true);
    expect(result?.root?.props["closing"]).toMatchObject({
      props: {
        text: "Magellan's fleet lost its captain in 1521, so Elcano brought the 'last' ship home.",
      },
    });
  });
});

describe("route legs", () => {
  const seville = { lat: 37.39, lon: -5.98 };
  const strait = { lat: -53.5, lon: -70.9 };
  const guam = { lat: 13.44, lon: 144.79 };

  it("gives each trip between stops one leg, and two strokes across the dateline", () => {
    const legs = buildRouteLegs([seville, strait, guam], false);
    expect(legs.map((strokes) => strokes.length)).toEqual([1, 2]);
  });

  it("closes a loop once, even when the last stop repeats the first", () => {
    expect(buildRouteLegs([seville, strait, guam], true)).toHaveLength(3);
    expect(buildRouteLegs([seville, strait, guam, seville], true)).toHaveLength(3);
  });

  it("splits GeoJSON route legs across the antimeridian and detects crossings", () => {
    const geoLegs = buildRouteGeoJsonLegs([seville, strait, guam], false);
    expect(geoLegs.map((segments) => segments.length)).toEqual([1, 2]);
    expect(hasAntimeridianCrossing([seville, strait, guam], false)).toBe(true);
    expect(hasAntimeridianCrossing([seville, strait], false)).toBe(false);
  });
});

describe("map viewport", () => {
  it("zooms into regional stops while keeping global routes full-world", () => {
    const mediterranean = computeMapViewport([
      projectLonLat(12.5, 41.9),
      projectLonLat(23.7, 37.9),
      projectLonLat(29.9, 31.2),
    ]);
    expect(mediterranean.scale).toBeLessThan(0.5);
    expect(mediterranean.viewBox).not.toBe("0 0 720 360");

    const global = computeMapViewport([
      projectLonLat(-5.98, 37.39),
      projectLonLat(-70.9, -53.5),
      projectLonLat(144.79, 13.44),
    ]);
    expect(global.scale).toBe(1);
    expect(global.viewBox).toBe("0 0 720 360");
  });
});

describe("image lookup filtering", () => {
  it("allows HTTPS Wikimedia raster assets and rejects non-raster or non-Wikimedia URLs", () => {
    expect(
      isUsableImageUrl(
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/RMS_Titanic.jpg/960px-RMS_Titanic.jpg",
        "RMS_Titanic.jpg",
      ),
    ).toBe(true);
    expect(
      isUsableImageUrl("https://upload.wikimedia.org/wikipedia/commons/a/ab/Flag_of_Rome.svg"),
    ).toBe(false);
    expect(
      isUsableImageUrl(
        "https://upload.wikimedia.org/wikipedia/commons/a/ab/Flag_of_Rome.png",
        "Flag_of_Rome.png",
      ),
    ).toBe(false);
    expect(isUsableImageUrl("https://example.com/titanic.jpg")).toBe(false);
    expect(isUsableImageUrl("http://upload.wikimedia.org/wikipedia/commons/a/a/Test.jpg")).toBe(
      false,
    );
    expect(wikiPageUrl("Great Pyramid of Giza")).toBe(
      "https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza",
    );
  });
});

describe("succession depths", () => {
  it("resolves out-of-order and case-insensitive parents and guards cycles", () => {
    const outOfOrder = computeSuccessionDepths([
      { name: "Caligula", parent: "tiberius" },
      { name: "Tiberius", parent: "Augustus" },
      { name: "Augustus" },
    ]);
    expect(outOfOrder).toEqual([2, 1, 0]);

    const cycle = computeSuccessionDepths([
      { name: "A", parent: "B" },
      { name: "B", parent: "A" },
    ]);
    expect(cycle.every((depth) => Number.isFinite(depth) && depth >= 0 && depth <= 3)).toBe(true);
  });
});

function asked(text: string, turnId?: string, status = "complete"): TranscriptMessage {
  return { role: "user", parts: [{ type: "text", text }], metadata: { status, turnId } };
}

function answered(text: string, turnId?: string, status = "complete"): TranscriptMessage {
  return { role: "assistant", parts: [{ type: "text", text }], metadata: { status, turnId } };
}

const noRepairs: ReadonlySet<string> = new Set();

describe("a conversation", () => {
  it("keeps every question with its own answer when a follow-up is asked", () => {
    const exchanges = toExchanges(
      [
        asked("Who was Nero?"),
        answered("An emperor."),
        asked("When?"),
        answered("5", "t1", "streaming"),
      ],
      noRepairs,
    );
    expect(exchanges).toEqual([
      {
        id: 0,
        question: "Who was Nero?",
        replies: [{ text: "An emperor.", isStreaming: false }],
      },
      { id: 1, question: "When?", replies: [{ text: "5", isStreaming: true }] },
    ]);
  });

  it("shows a follow-up as soon as it is sent, before any answer", () => {
    const sent = asked("When?", undefined, "submitted");
    const exchanges = toExchanges(
      [asked("Who?"), answered("Nero."), sent, answered("")],
      noRepairs,
    );
    expect(exchanges.at(-1)).toEqual({ id: 1, question: "When?", replies: [] });
  });

  it("never shows the repair instruction, and gives its reply to the person's question", () => {
    const exchanges = toExchanges(
      [
        asked("Who was Nero?", "turn_0"),
        answered("A draft.", "turn_0"),
        asked("Your previous reply did not pass", "turn_1"),
        answered("A fix.", "turn_1"),
      ],
      new Set(["turn_1"]),
    );
    expect(exchanges).toHaveLength(1);
    expect(exchanges[0]?.question).toBe("Who was Nero?");
    expect(exchanges[0]?.replies.map(({ text }) => text)).toEqual(["A draft.", "A fix."]);
  });

  it("leaves out a question that never reached the agent", () => {
    const unsent = asked("When?", undefined, "failed");
    expect(toExchanges([asked("Who?"), answered("Nero."), unsent], noRepairs)).toHaveLength(1);
    expect(toExchanges([unsent], noRepairs)).toEqual([]);
  });

  it("has no question text when only files were sent", () => {
    const files: TranscriptMessage = { role: "user", parts: [{ type: "file" }] };
    expect(toExchanges([files], noRepairs)[0]?.question).toBeNull();
  });
});

describe("the attempt that gets drawn", () => {
  it("is the newest one that can be", () => {
    expect(lastDrawable([storyProgram, "Bad prose."])).toBe(storyProgram);
    expect(lastDrawable(["Bad prose."])).toBeUndefined();
  });
});

describe("chat title", () => {
  it("names a chat after the headline of a valid answer", () => {
    expect(answerTitle(storyProgram)).toBe("Magellan's fleet went west around the world");
  });

  it("names nothing after an answer that fails the gate", () => {
    expect(answerTitle("Magellan went west.")).toBeNull();
    expect(answerTitle(storyProgram.slice(0, 120))).toBeNull();
  });
});

describe("when an answer replaces the wait", () => {
  it("waits for the whole headline while the reply streams", () => {
    expect(hasHeadline({ text: 'root = Spread("Rome fell slo', isStreaming: true })).toBe(false);
    expect(hasHeadline({ text: 'root = Spread("Rome fell slowly"', isStreaming: true })).toBe(true);
  });

  it("reads past a quote inside the headline", () => {
    expect(hasHeadline({ text: 'root = Spread("The \\"Iron', isStreaming: true })).toBe(false);
    expect(hasHeadline({ text: 'root = Spread("The \\"Iron\\" Duke", ', isStreaming: true })).toBe(
      true,
    );
  });

  it("stops waiting once the reply ends, even without a headline", () => {
    expect(hasHeadline({ text: "Sorry, no.", isStreaming: false })).toBe(true);
  });
});
