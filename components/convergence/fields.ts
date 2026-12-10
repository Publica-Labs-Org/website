/** The social sciences in the About section's spectacle, each with its colour. */
export const FIELDS: readonly (readonly [name: string, color: string])[] = [
  ["History", "#5cc8ff"],
  ["Economics", "#c6f135"],
  ["Sociology", "#ff9f43"],
  ["Anthropology", "#ff6f91"],
  ["Political science", "#6c8cff"],
  ["Psychology", "#d68cff"],
  ["Geography", "#2dd4bf"],
  ["Linguistics", "#ffd23f"],
  ["Archaeology", "#ff7a59"],
  ["Demography", "#4ade80"],
  ["Law", "#9fd8ff"],
  ["Art", "#f472b6"],
]

export const FIELD_NAMES = FIELDS.map(([name]) => name)
