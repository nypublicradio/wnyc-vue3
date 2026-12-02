import { describe, expect, it } from "vitest"
import { insertEvery } from "~/utilities/insertEvery"

const paragraph = (id: number) => ({ id })
const adNode = () => ({ id: "ad" })

describe("insertEvery", () => {
  it("returns the nodes unchanged when n is not set", () => {
    const nodes = [paragraph(1), paragraph(2), paragraph(3)]
    expect(insertEvery(nodes, null, adNode)).toBe(nodes)
  })

  it("inserts after every n-th element, not counting text nodes", () => {
    const nodes = [paragraph(1), "\n", paragraph(2), "\n", paragraph(3), "\n", paragraph(4), "\n", paragraph(5)]
    expect(insertEvery(nodes, 2, adNode)).toEqual([
      paragraph(1), "\n", paragraph(2), adNode(), "\n", paragraph(3), "\n", paragraph(4), adNode(), "\n", paragraph(5),
    ])
  })

  it("does not insert after the last element", () => {
    expect(insertEvery([paragraph(1), paragraph(2), paragraph(3), paragraph(4)], 2, adNode)).toEqual([
      paragraph(1), paragraph(2), adNode(), paragraph(3), paragraph(4),
    ])
  })
})
