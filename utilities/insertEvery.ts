// Inserts makeInsert() after every n-th element. Strings are text nodes (e.g. "\n" between <p>s) and are not counted.
// start = elements already counted in earlier streamfield blocks, so the spacing continues across blocks.
// total = elements in the whole article; never inserts after the last one, so it can't stack on EpisodeTemplate's bottom ad.
export const insertEvery = <T>(
  nodes: T[],
  n: number | null,
  makeInsert: () => T,
  start = 0,
  total = start + nodes.filter((node) => typeof node !== "string").length
): T[] => {
  if (!n || n < 1) return nodes
  let count = start
  return nodes.flatMap((node) => {
    if (typeof node === "string") return [node]
    count++
    return count % n === 0 && count < total ? [node, makeInsert()] : [node]
  })
}
