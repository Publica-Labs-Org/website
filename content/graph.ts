/**
 * A snapshot of the history graph, shown in the History section.
 *
 * The figures were counted in the SiteSee database on the date below: accepted claims,
 * entities, cited sources (site_sources) and published places. The claims are real accepted
 * claims about Rievaulx Abbey, each with the passage it was checked against.
 * Count again and update this file when the figures move on.
 */

export const graphAsOf = "December 2026"

export const graphStats = {
  claims: 24494,
  entities: 20009,
  sources: 53526,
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

export const graphPlace = { name: "Rievaulx Abbey", claims: 29 }

export const claims: Claim[] = [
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
