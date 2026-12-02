// Inserts makeInsert() after every n-th element. Strings are text nodes (e.g. "\n" between <p>s) and are not counted.
// start = elements already counted in earlier streamfield blocks, so the spacing continues across blocks.
// Never inserts after the last of these nodes, so it can't stack on EpisodeTemplate's bottom ad.
export const insertEvery = <T>(
  nodes: T[],
  n: number | null,
  makeInsert: () => T,
  start = 0
): T[] => {
  if (!n || n < 1) return nodes
  const total = start + nodes.filter((node) => typeof node !== "string").length
  let count = start
  return nodes.flatMap((node) => {
    if (typeof node === "string") return [node]
    count++
    return count % n === 0 && count < total ? [node, makeInsert()] : [node]
  })
}
