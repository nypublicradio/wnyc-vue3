import { describe, expect, it } from "vitest"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

// Icons are decorative: the button or link around them carries the accessible name (WNYC-944).
// For a rare standalone meaningful icon, pass role="img" aria-label="..." aria-hidden="false" at the call site.
const iconFiles = ["components/icons", "assets/icons"].flatMap((dir) =>
  readdirSync(join(process.cwd(), dir))
    .filter((file) => file.endsWith(".vue"))
    .map((file) => join(dir, file))
)

describe("icon components are hidden from screen readers", () => {
  it.each(iconFiles)("%s", (file) => {
    const svg = readFileSync(join(process.cwd(), file), "utf8").match(
      /<svg\b[^>]*>/
    )?.[0]
    if (!svg) return
    expect(svg).toContain('aria-hidden="true"')
    expect(svg).not.toMatch(/role="img"|aria-label/)
  })
})
