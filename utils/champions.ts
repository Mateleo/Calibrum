// Riot's championName is an internal name: map the odd ones, then split the camelCase ("MissFortune").
const DISPLAY_NAMES: Record<string, string> = {
  MonkeyKing: "Wukong",
  FiddleSticks: "Fiddlesticks",
  KSante: "K'Sante",
  Khazix: "Kha'Zix",
  Kaisa: "Kai'Sa",
  KogMaw: "Kog'Maw",
  Velkoz: "Vel'Koz",
  Chogath: "Cho'Gath",
  RekSai: "Rek'Sai",
  Belveth: "Bel'Veth",
  DrMundo: "Dr. Mundo",
  Leblanc: "LeBlanc",
  Nunu: "Nunu & Willump"
}

export const championName = (raw?: string | null) =>
  raw ? (DISPLAY_NAMES[raw] ?? raw.replace(/([a-z])([A-Z])/g, "$1 $2")) : "Champion inconnu"

export const championIcon = (id: number) =>
  `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-icons/${id}.png`

export const championSplash = (id: number) =>
  `https://cdn.communitydragon.org/latest/champion/${id}/splash-art/centered`
