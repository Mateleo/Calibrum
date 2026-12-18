import { z } from "zod"

const RegisterBodySchema = z.object({
  discordId: z.string(),
  name: z.string(),
  accounts: z.array(z.string()),
  role: z.enum(["top", "jungle", "mid", "adc", "support"])
})

export default defineEventHandler(async (event) => {
  const parsed = RegisterBodySchema.safeParse(await readBody(event))
  if (!parsed.success) return { error: "incorrect data type" }

  const player = parsed.data
  const accounts = player.accounts
    .flatMap((account) => account.split(","))
    .map((acc) => decodeURI(acc).replace(/\s/g, ""))

  const decodedName = decodeURI(player.name)
  const registeredPlayer = await prisma.player.upsert({
    where: { discordId: player.discordId },
    create: { discordId: player.discordId, name: decodedName, role: player.role },
    update: { name: decodedName, role: player.role }
  })

  const registeredAccounts = []
  for (const account of accounts) {
    const [name, tag] = account.split("#")
    const registeredAccount = await registerAccount(name, tag, player.discordId)
    registeredAccounts.push(await fetchAccountData(registeredAccount.id))
  }

  return { player: registeredPlayer, accounts: registeredAccounts }
})
