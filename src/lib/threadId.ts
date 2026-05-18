/** Stable dm thread id for two user ids. */
export function dmThreadId(userA: string, userB: string): string {
  const [a, b] = userA < userB ? [userA, userB] : [userB, userA];
  return `dm_${a}_${b}`;
}
