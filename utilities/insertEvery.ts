// Inserts makeInsert() after every n-th element. Strings are text nodes (e.g. "\n" between <p>s) and are not counted.
// Never inserts after the last element, so it can't stack on the ArticleFooter ad below the body.
export const insertEvery = <T>(
  nodes: T[],
  n: number | null,
  makeInsert: () => T
): T[] => {
  if (!n || n < 1) return nodes
  const total = nodes.filter((node) => typeof node !== "string").length
  let count = 0
  return nodes.flatMap((node) => {
    if (typeof node === "string") return [node]
    count++
    return count % n === 0 && count < total ? [node, makeInsert()] : [node]
  })
}
