/**
 * A snapshot of the history graph, shown in the History section.
 *
 * The figures were counted in the SiteSee database on the date below: accepted claims,
 * entities, cited sources (site_sources) and published places. The claims are real accepted
 * claims about the places shown, each with the passage it was checked against.
 * Count again and update this file when the figures move on.
 */

import placesData from "./places.json"

export const graphAsOf = "December 2026"

export const graphStats = {
  claims: 24494,
  entities: 20009,
  sources: 53526,
  places: 1242,
  countries: placesData.countries,
  themes: 156,
}

export type Claim = {
  /** The node's short label on the drawing. */
  node: string
  subject: string
  relation: string
  object: string
  when?: string
  role?: string
  certainty: "fact" | "disputed"
  evidence: string
}

const rievaulx: Claim[] = [
  {
    node: "Henry VIII",
    subject: "Rievaulx Abbey",
    relation: "dissolved_by",
    object: "Henry VIII of England",
    when: "1538",
    certainty: "fact",
    evidence: "It was one of the great monasteries of England until it was seized in 1538 under Henry VIII during the Dissolution of the Monasteries.",
  },
  {
    node: "Walter Espec",
    subject: "Walter Espec",
    relation: "founded",
    object: "Rievaulx Abbey",
    certainty: "fact",
    evidence: "The summary of the house names the founders as Walter l'Espec and Thurstan, Archbishop of York.",
  },
  {
    node: "Melrose Abbey",
    subject: "Melrose Abbey",
    relation: "daughter_house_of",
    object: "Rievaulx Abbey",
    when: "1136",
    certainty: "fact",
    evidence: "William sent colonies to daughter houses: Warden and Melrose in 1136, Dundrennan in 1142, and Revesby in 1143.",
  },
  {
    node: "Aelred",
    subject: "Aelred of Rievaulx",
    relation: "held",
    object: "Rievaulx Abbey",
    role: "abbot",
    when: "1147",
    certainty: "fact",
    evidence: "In 1147 he was elected abbot of Rievaulx, and he held that office until his death.",
  },
  {
    node: "Clairvaux",
    subject: "Rievaulx Abbey",
    relation: "modelled_on",
    object: "Clairvaux Abbey",
    certainty: "fact",
    evidence:
      "William's stone monastery is also described as the first great Cistercian church in England on the model then being developed at Clairvaux from about 1135, and thus one of the earliest surviving examples of the plan that became standard for Cistercian abbeys and for other major orders.",
  },
  {
    node: "Wool trade",
    subject: "Rievaulx Abbey",
    relation: "known_for",
    object: "wool trade",
    certainty: "fact",
    evidence: "Over time the monks mined lead and iron ore, reared sheep, and sold wool to buyers across Europe.",
  },
  {
    node: "Thurstan",
    subject: "Thurstan",
    relation: "founded",
    object: "Rievaulx Abbey",
    certainty: "disputed",
    evidence:
      "The summary of the house names the founders as Walter l'Espec and Thurstan, Archbishop of York. The longer history of the foundation says the land was given by Walter Espec, lord of nearby Helmsley and a royal justiciar, and does not name Thurstan as a founder.",
  },
  {
    node: "Cistercians",
    subject: "Rievaulx Abbey",
    relation: "belonged_to_order",
    object: "Cistercians",
    certainty: "fact",
    evidence: "The house belonged to the Cistercian order, which began at Cîteaux, near Dijon, in 1098, when Benedictine monks from Molesme sought a stricter life.",
  },
]

/** The places the panel can fly to, each with its claims. Rievaulx comes first: the saved drawing holds its dots. */
export const graphPlaces: { name: string; tab: string; claims: Claim[] }[] = [
  { name: "Rievaulx Abbey", tab: "Rievaulx", claims: rievaulx },
  {
    name: "Colosseum",
    tab: "Colosseum",
    claims: [
      { node: "Vespasian", subject: "Vespasian", relation: "commissioned", object: "Colosseum", certainty: "fact", evidence: "Commissioned by Emperor Vespasian, inaugurated by his elder son Titus, and altered by his younger son Domitian, the oval structure became the supreme architectural emblem of Imperial Rome." },
      { node: "Commodus", subject: "Commodus", relation: "visited", object: "Colosseum", certainty: "fact", evidence: "His son and successor Commodus reversed that restraint completely, descending onto the arena sand himself dressed as Hercules to kill tethered or disabled beasts and duel opponents armed with wooden foils while forcing senators to applaud his staged triumphs." },
      { node: "Burial ground", subject: "Colosseum", relation: "changed_use_to", object: "burial ground", when: "late 6th century", certainty: "fact", evidence: "By the late sixth century a small Christian chapel had been built into one of the vaulted arcades, and the abandoned arena floor was repurposed as a burial ground." },
      { node: "Frangipani", subject: "House of Frangipani", relation: "captured", object: "Colosseum", when: "c. 1200", certainty: "fact", evidence: "Around 1200 the powerful Frangipani clan seized the amphitheatre and fortified it as an urban castle commanding the approaches between the Palatine and the Lateran." },
      { node: "Quarry", subject: "Colosseum", relation: "changed_use_to", object: "quarry", certainty: "fact", evidence: "Enormous heaps of fallen stone turned the site into a ready-made quarry for Renaissance and Baroque Rome." },
    ],
  },
  {
    name: "Siege of Tsingtao",
    tab: "Tsingtao",
    claims: [
      { node: "Meyer-Waldeck", subject: "Alfred Meyer-Waldeck", relation: "commanded_in", object: "Siege of Tsingtao", certainty: "fact", evidence: "Command of the besieged garrison rested with Captain Alfred Meyer-Waldeck, the final governor of the Kiautschou Bay Leased Territory." },
      { node: "Kamio", subject: "Kamio Mitsuomi", relation: "commanded_in", object: "Siege of Tsingtao", certainty: "fact", evidence: "On land, operations were directed by Mitsuomi Kamio, born in 1856 in Shinano province as the son of a samurai retainer." },
      { node: "Kato", subject: "Katō Sadakichi", relation: "commanded_in", object: "Siege of Tsingtao", certainty: "fact", evidence: "On the sea, Vice Admiral Sadakichi Kato commanded the Imperial Japanese Navy's Second Fleet from his flagship, the pre-dreadnought battleship Suwo." },
      { node: "Plüschow", subject: "Gunther Plüschow", relation: "participated_in", object: "Siege of Tsingtao", certainty: "fact", evidence: "For aerial scouting, the defenders had just two Etrich Taube monoplanes, flown by Lieutenant Gunther Plüschow and Lieutenant Friedrich Müllerskowsky." },
      { node: "36th Sikhs", subject: "36th Sikhs", relation: "participated_in", object: "Siege of Tsingtao", certainty: "fact", evidence: "Barnardiston's force consisted of roughly 910 to 1,000 soldiers of the 2nd Battalion, The South Wales Borderers, joined later by 450 to 500 men of the 36th Sikhs of the Indian Army." },
    ],
  },
  {
    name: "Battle of Plassey",
    tab: "Plassey",
    claims: [
      { node: "Robert Clive", subject: "Robert Clive", relation: "commanded_in", object: "Battle of Plassey", certainty: "fact", evidence: "On that day, an army of roughly 3,000 soldiers of the British East India Company under Lieutenant-Colonel Robert Clive defeated the vastly larger forces of Siraj-ud-Daulah, the last independent Nawab of Bengal, along with a small allied detachment of French artillerymen." },
      { node: "Mir Madan", subject: "Mir Madan", relation: "commanded_in", object: "Battle of Plassey", certainty: "fact", evidence: "Directly supporting them were 5,000 cavalry and 7,000 infantry under the Nawab's two staunchest loyalists, Bakshi Mir Madan Khan and Diwan Mohanlal, alongside commanders such as Bahadur Ali Khan and Nauwe Singh Hazari." },
      { node: "Mohanlal", subject: "Diwan Mohanlal", relation: "commanded_in", object: "Battle of Plassey", certainty: "fact", evidence: "Directly supporting them were 5,000 cavalry and 7,000 infantry under the Nawab's two staunchest loyalists, Bakshi Mir Madan Khan and Diwan Mohanlal, alongside commanders such as Bahadur Ali Khan and Nauwe Singh Hazari." },
      { node: "Sinfray", subject: "Sinfray", relation: "commanded_in", object: "Battle of Plassey", certainty: "fact", evidence: "At the forward larger tank stood roughly 50 French artillerymen under Monsieur de St. Frais, also rendered Sinfray, with four light field pieces backed by two heavier guns." },
      { node: "Eyre Coote", subject: "Eyre Coote", relation: "commanded_in", object: "Battle of Plassey", certainty: "fact", evidence: "At 4:30 p.m., Clive launched a coordinated three-pronged assault: two grenadier companies of the 39th Foot under Major Eyre Coote stormed the wooded hill as its defenders fled, while other units drove de St. Frais from the redoubt." },
    ],
  },
  {
    name: "Battle of the Nile",
    tab: "The Nile",
    claims: [
      { node: "Nelson", subject: "Horatio Nelson", relation: "commanded_in", object: "Battle of the Nile", certainty: "fact", evidence: "Rear-Admiral of the Blue Sir Horatio Nelson commanded the British fleet of fourteen warships, while Vice-Admiral François-Paul Brueys d'Aigalliers commanded the anchored French fleet of seventeen vessels." },
      { node: "Brueys", subject: "François-Paul Brueys", relation: "commanded_in", object: "Battle of the Nile", certainty: "fact", evidence: "Rear-Admiral of the Blue Sir Horatio Nelson commanded the British fleet of fourteen warships, while Vice-Admiral François-Paul Brueys d'Aigalliers commanded the anchored French fleet of seventeen vessels." },
      { node: "Hallowell", subject: "Benjamin Hallowell", relation: "participated_in", object: "Battle of the Nile", certainty: "fact", evidence: "Guided clear of Culloden's reef, Captain Benjamin Hallowell brought HMS Swiftsure into the space vacated by Bellerophon on Orient's starboard bow, while Captain Alexander Ball anchored HMS Alexander on Orient's port quarter." },
      { node: "Westcott", subject: "George Blagdon Westcott", relation: "died_at", object: "Battle of the Nile", certainty: "fact", evidence: "Close behind her, Captain George Blagden Westcott's HMS Majestic lost her bearings in the thick smoke, collided with the jib-boom of Heureux, and fell into a punishing crossfire from Tonnant and Heureux; Westcott was killed by musket fire on his quarterdeck, and his first lieutenant took command to extricate the ship." },
      { node: "Casabianca", subject: "Luc-Julien-Joseph Casabianca", relation: "died_at", object: "Battle of the Nile", certainty: "fact", evidence: "Hundreds of French sailors perished instantly, along with Brueys's body and both Luc-Julien-Joseph and Giocante Casabianca." },
    ],
  },
]
