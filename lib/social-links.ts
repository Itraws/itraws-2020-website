export function visibleSocials<T extends { display: boolean }>(socials: readonly T[]): T[] {
  return socials.filter((social) => social.display !== false)
}
