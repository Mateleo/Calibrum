/** Snow shows from December to January, and each visitor can switch it off. */
export function useSnow() {
  const enabled = useCookie<boolean>("snow", { default: () => true, maxAge: 60 * 60 * 24 * 120 })
  const season = [11, 0].includes(new Date().getMonth())
  const active = computed(() => season && enabled.value)
  const toggle = () => (enabled.value = !enabled.value)
  return { season, active, toggle }
}
