import { describe, expect, it } from "vitest"
import { insertEvery } from "~/utilities/insertEvery"

const p = (id: number) => ({ id })
const ad = () => ({ id: "ad" })

describe("insertEvery", () => {
  it("returns the nodes unchanged when n is not set", () => {
    const nodes = [p(1), p(2), p(3)]
    expect(insertEvery(nodes, null, ad)).toBe(nodes)
  })

  it("inserts after every n-th element, not counting text nodes", () => {
    const nodes = [p(1), "\n", p(2), "\n", p(3), "\n", p(4), "\n", p(5)]
    expect(insertEvery(nodes, 2, ad)).toEqual([
      p(1), "\n", p(2), ad(), "\n", p(3), "\n", p(4), ad(), "\n", p(5),
    ])
  })

  it("does not insert after the last element", () => {
    expect(insertEvery([p(1), p(2), p(3), p(4)], 2, ad)).toEqual([
      p(1), p(2), ad(), p(3), p(4),
    ])
  })

  it("continues the count from earlier blocks", () => {
    // 4 elements came before this block, so the 6th element overall is p(6)
    expect(insertEvery([p(5), p(6), p(7)], 6, ad, 4)).toEqual([
      p(5), p(6), ad(), p(7),
    ])
  })

  it("inserts after a block's last element when more of the article follows", () => {
    // block ends on the 6th element overall, 9 elements in the article
    expect(insertEvery([p(5), p(6)], 6, ad, 4, 9)).toEqual([p(5), p(6), ad()])
    // but never after the article's last element
    expect(insertEvery([p(5), p(6)], 6, ad, 4, 6)).toEqual([p(5), p(6)])
  })
})
