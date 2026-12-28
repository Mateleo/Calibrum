/** Every ranked player with their best account. One call site, so the components using it share a single request. */
export const usePlayers = () => useFetch("/api/search")
