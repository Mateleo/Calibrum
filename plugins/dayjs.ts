import dayjs from "dayjs"
import "dayjs/locale/fr"
import customParseFormat from "dayjs/plugin/customParseFormat"
import relativeTime from "dayjs/plugin/relativeTime"

dayjs.extend(relativeTime)
dayjs.extend(customParseFormat)
dayjs.locale("fr")

export default defineNuxtPlugin(() => ({ provide: { dayjs } }))
