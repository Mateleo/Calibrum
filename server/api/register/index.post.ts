import { z } from "zod"
import { players, role as roles } from "../../db/schema"

const RegisterBodySchema = z.object({
  discordId: z.string(),
  name: z.string(),
  accounts: z.array(z.string()),
  role: z.enum(roles.enumValues)
})

export default defineEventHandler(async (event) => {
  const { data } = RegisterBodySchema.safeParse(await readBody(event))
  if (!data) return { error: "incorrect data type" }

  const { discordId, role } = data
  const name = decodeURI(data.name)
  const [player] = await db
    .insert(players)
    .values({ discordId, name, role })
    .onConflictDoUpdate({ target: players.discordId, set: { name, role } })
    .returning()

  const accounts = []
  for (const account of data.accounts.flatMap((names) => names.split(","))) {
    const [gameName, tag] = decodeURI(account).replace(/\s/g, "").split("#")
    const { id } = await registerAccount(gameName, tag, discordId)
    accounts.push(await fetchAccountData(id))
  }
  return { player, accounts }
})
