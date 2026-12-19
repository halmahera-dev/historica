/** The three approved OpenUI example programs, one per narrative mode. */
export const examplePrograms: readonly string[] = [
  [
    `root = Spread("Half the Titanic passengers lacked a lifeboat seat", "story", opening, middle, closing, "1912", null, ["How did the 1912 rules change?", "Who survived by passenger class?", "What happened to the Carpathia rescue?"])`,
    `opening = Beat("The liner sank on 15 April 1912 in under three hours, leaving most of the people aboard dead.", titanicPhoto, "A celebrated liner vanished on her maiden voyage")`,
    `titanicPhoto = ImageCard("RMS Titanic leaving Southampton", "RMS Titanic", "April 1912, days before her maiden voyage", "Wikimedia Commons")`,
    `middle = Beat("The 20 boats could only hold about half the ship, and early boats launched half empty.", outcomeSplit, "Half the people aboard never reached a boat")`,
    `outcomeSplit = SplitBar("What happened to everyone aboard", "people", [{ label: "Died", value: 1517, highlight: true, note: "Many waited indoors until late" }, { label: "Survived", value: 705, note: "Early boats left with empty seats" }])`,
    `closing = Beat("Owners met the 1894 rules, which stopped scaling up above 10,000 tons.", seatScale, "Outdated tonnage rules capped the boats years earlier")`,
    `seatScale = ScaleCompare("People vs lifeboat capacity", "people", [{ name: "Aboard", value: 2224, silhouette: "person" }, { name: "Seats", value: 1178, silhouette: "person", highlight: true }, { name: "Saved", value: 705, silhouette: "person" }])`,
  ].join("\n"),
  [
    `root = Spread("Magellan's fleet sailed west around the world", "person", opening, middle, closing, "1519 - 1522", pigafetta, ["What happened to Elcano after 1522?", "Why did Portugal block the east route?", "How long was the Pacific crossing?"])`,
    `pigafetta = Witness("Antonio Pigafetta", "Chronicler aboard Trinidad and Victoria", "c. 1491 - c. 1531", "We ate biscuit swarming with worms.", "Antonio Pigafetta")`,
    `opening = Beat("Five ships left Spain in 1519, and only one returned three years later.", crewSplit, "Most of the crew never saw Seville again")`,
    `crewSplit = SplitBar("What happened to the 270 sailors", "men", [{ label: "Lost or deserted", value: 252, highlight: true, note: "Most died of scurvy or left the fleet" }, { label: "Returned on Victoria", value: 18, note: "Reached Seville in September 1522" }])`,
    `middle = Beat("Portugal held the eastern route, so Pigafetta recorded a desperate westward crossing across the Pacific.", voyage, "Blocking the east forced a three-year detour west")`,
    `voyage = RouteMap("Magellan and Elcano's westward track", [{ name: "Seville", lat: 37.39, lon: -5.98, year: "1519", detail: "Five ships depart", value: 5, icon: "ship" }, { name: "Strait of Magellan", lat: -53.5, lon: -70.9, year: "1520", detail: "38 days through the strait", value: 3, icon: "compass" }, { name: "Guam", lat: 13.44, lon: 144.79, year: "1521", detail: "99 days across the Pacific", value: 3, icon: "anchor" }, { name: "Cebu", lat: 10.31, lon: 123.89, year: "1521", detail: "Magellan killed at Mactan", value: 2, icon: "sword" }, { name: "Seville", lat: 37.39, lon: -5.98, year: "1522", detail: "Victoria returns under Elcano", value: 1, icon: "flag" }], true, "ships", 1519, 1522, ["Spain", "Portugal"])`,
    `closing = Beat("Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home.", routeTurns, "Command passed halfway through the crossing")`,
    `routeTurns = Timeline("Key turns of the voyage", [{ label: "1519", title: "Leaves Seville", icon: "ship" }, { label: "1520", title: "Enters Pacific", icon: "compass" }, { label: "1521", title: "Magellan killed", highlight: true, icon: "sword" }, { label: "1522", title: "Victoria returns", highlight: true, icon: "flag" }])`,
  ].join("\n"),
  [
    `root = Spread("Pompeii was buried over about a day, not an instant", "record", opening, middle, closing, "79 AD", null, ["How did Herculaneum differ from Pompeii?", "Who else wrote about the eruption?", "How were the plaster casts made?"])`,
    `opening = Beat("Vesuvius erupted in 79 AD above a city of 11,000, yet digs found roughly 1,150 bodies.", eruptionZoom, "The eruption unfolded across nearly a full day")`,
    `eruptionZoom = PeriodZoom("The eruption inside the 1st century", "1st century AD", 1, 100, "24-25 Aug 79 AD", 78, 80, [{ label: "Midday", title: "Ash column rises", icon: "flame" }, { label: "Night", title: "Roofs give way", icon: "mountain" }, { label: "Morning", title: "Pyroclastic surges hit", highlight: true, icon: "skull" }])`,
    `middle = Beat("Pliny the Younger watched from across the bay, where residents had hours to flee before morning surges.", bayMap, "Distance across the bay gave witnesses time to record it")`,
    `bayMap = WorldPin("Bay of Naples in 79 AD", [{ name: "Pompeii", lat: 40.75, lon: 14.49, era: "79 AD", note: "Buried under pumice and ash", highlight: true, icon: "city" }, { name: "Mount Vesuvius", lat: 40.82, lon: 14.43, era: "79 AD", note: "Source of the 18-hour eruption", icon: "mountain" }, { name: "Misenum", lat: 40.79, lon: 14.08, era: "79 AD", note: "Where Pliny watched the plume", icon: "quill" }], 79, null, ["Roman Empire"])`,
    `closing = Beat("The famous plaster casts came from the final surge next morning, not the first blast.", burialMyth, "Excavations overturned the idea of a single instant")`,
    `burialMyth = Myth("Everyone in Pompeii froze in place in one instant.", "Ash and pumice fell for roughly 18 hours before hot gas surges killed those who stayed.", "Pliny's letters and Pompeii excavations", "false")`,
  ].join("\n"),
];
