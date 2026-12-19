/** The three approved OpenUI example programs, one per narrative mode. */
export const examplePrograms: readonly string[] = [
  [
    `root = Spread("Half the Titanic passengers lacked a lifeboat seat", "story", opening, middle, closing, "1912", null, ["How did the 1912 rules change?", "Who survived by passenger class?", "What happened to the Carpathia rescue?"])`,
    `opening = Beat("The liner sank on 15 April 1912 in under three hours, leaving most of the people aboard dead.", titanicPhoto)`,
    `titanicPhoto = ImageCard("RMS Titanic leaving Southampton", "RMS Titanic", "April 1912, days before her maiden voyage", "Wikimedia Commons")`,
    `middle = Beat("The 20 boats could only hold about half the ship, and early boats launched half empty.", outcomeSplit)`,
    `outcomeSplit = SplitBar("What happened to everyone aboard", "people", [{ label: "Died", value: 1517, highlight: true, note: "Many waited indoors until late" }, { label: "Survived", value: 705, note: "Early boats left with empty seats" }])`,
    `closing = Beat("Owners met the 1894 rules, which stopped scaling up above 10,000 tons.", seatScale)`,
    `seatScale = ScaleCompare("People vs lifeboat capacity", "people", [{ name: "Aboard", value: 2224, silhouette: "person" }, { name: "Seats", value: 1178, silhouette: "person", highlight: true }, { name: "Saved", value: 705, silhouette: "person" }])`,
  ].join("\n"),
  [
    `root = Spread("Magellan's fleet sailed west around the world", "person", opening, middle, closing, "1519 - 1522", pigafetta, ["What happened to Elcano after 1522?", "Why did Portugal block the east route?", "How long was the Pacific crossing?"])`,
    `pigafetta = Witness("Antonio Pigafetta", "Chronicler aboard Trinidad and Victoria", "c. 1491 - c. 1531", "We ate biscuit swarming with worms.", "Antonio Pigafetta")`,
    `opening = Beat("Five ships left Spain in 1519, and only one returned three years later.", fleetStats)`,
    `fleetStats = StatGrid([{ label: "Ships out", value: "5" }, { label: "Men out", value: "270" }, { label: "Returned", value: "18 men", highlight: true }])`,
    `middle = Beat("Portugal held the eastern route, so Pigafetta recorded a desperate westward crossing across the Pacific.", voyage)`,
    `voyage = RouteMap("Magellan and Elcano's westward track", [{ name: "Seville", lat: 37.39, lon: -5.98, year: "1519", detail: "Five ships depart" }, { name: "Strait of Magellan", lat: -53.5, lon: -70.9, year: "1520", detail: "38 days through the strait" }, { name: "Guam", lat: 13.44, lon: 144.79, year: "1521", detail: "99 days across the Pacific" }, { name: "Cebu", lat: 10.31, lon: 123.89, year: "1521", detail: "Magellan killed at Mactan" }, { name: "Seville", lat: 37.39, lon: -5.98, year: "1522", detail: "Victoria returns under Elcano" }], true)`,
    `closing = Beat("Magellan died halfway in 1521, so Juan Sebastian Elcano brought the last ship home.", routeTurns)`,
    `routeTurns = Timeline("Key turns of the voyage", [{ label: "1519", title: "Leaves Seville" }, { label: "1520", title: "Enters Pacific" }, { label: "1521", title: "Magellan killed", highlight: true }, { label: "1522", title: "Victoria returns", highlight: true }])`,
  ].join("\n"),
  [
    `root = Spread("Pompeii was buried over about a day, not an instant", "record", opening, middle, closing, "79 AD", null, ["How did Herculaneum differ from Pompeii?", "Who else wrote about the eruption?", "How were the plaster casts made?"])`,
    `opening = Beat("Vesuvius erupted in 79 AD above a city of 11,000, yet digs found roughly 1,150 bodies.", eruptionHours)`,
    `eruptionHours = Timeline("The eruption hour by hour", [{ label: "Midday", title: "Ash column rises" }, { label: "Afternoon", title: "Light pumice falls" }, { label: "Night", title: "Roofs give way" }, { label: "Morning", title: "Pyroclastic surges hit", highlight: true }])`,
    `middle = Beat("Pliny the Younger watched from across the bay, so most residents had hours to flee.", plinyQuote)`,
    `plinyQuote = QuoteCard("It rose to a great height on a sort of trunk and then split off into branches.", "Pliny the Younger", "Letter to Tacitus, c. 107 AD")`,
    `closing = Beat("The famous plaster casts came from the final surge next morning, not the first blast.", burialMyth)`,
    `burialMyth = Myth("Everyone in Pompeii froze in place in one instant.", "Ash and pumice fell for roughly 18 hours before hot gas surges killed those who stayed.", "Pliny's letters and Pompeii excavations", "false")`,
  ].join("\n"),
];
