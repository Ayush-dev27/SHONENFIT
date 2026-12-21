import asyncio
from playwright.async_api import async_playwright

# Verify STATIC composition: bg shifted left + slight CCW tilt on pages 01-04,
# page 05 (mha) untouched.
READ_FN = """
(sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const tr = getComputedStyle(el).transform;
  if (tr === 'none') return { angle: 0, tx: 0, scale: 1 };
  const m = tr.match(/matrix\\(([^)]+)\\)/);
  if (!m) return tr;
  const p = m[1].split(',').map(parseFloat);
  const [a, b, , d, e] = p;
  return {
    angle: +(Math.atan2(b, a) * 180 / Math.PI).toFixed(2),
    tx: Math.round(e),
    scale: +Math.hypot(a, b).toFixed(3),
  };
}
"""

async def scroll_to(page, target):
    for _ in range(40):
        cur = await page.evaluate("() => window.scrollY")
        if abs(cur - target) < 40:
            return cur
        step = min(220, max(80, abs(target - cur) // 6))
        nxt = cur + step if target > cur else max(0, cur - step * 2)
        await page.evaluate("y => window.scrollTo(0, y)", nxt)
        await page.wait_for_timeout(50)
    return await page.evaluate("() => window.scrollY")

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto("http://localhost:3000", wait_until="domcontentloaded", timeout=60000)
        await page.wait_for_timeout(3000)

        checks = [
            (".hero .tilt-rot", "page01-hero", None, "hero-static.png"),
            ("#manifesto .panel-bg img", "page02-manifesto", "#manifesto", None),
            ("#jjk .universe-bg img", "page03-jjk", "#jjk", "jjk-static.png"),
            ("#demonslayer .universe-bg img", "page04-demonslayer", "#demonslayer", "demonslayer-static.png"),
            ("#mha .universe-bg img", "page05-mha-control", "#mha", None),
        ]
        for sel, name, section, shot in checks:
            if section:
                await scroll_to(page, await page.evaluate(
                    """sel => {
                      const el = document.querySelector(sel);
                      return Math.round(el.getBoundingClientRect().top + window.scrollY)
                           - window.innerHeight * 0.5;
                    }""", section))
                await page.wait_for_timeout(700)
            t = await page.evaluate(READ_FN, sel)
            print(f"{name:<22} angle={t['angle']:>7}  tx={t['tx']:>5}px  scale={t['scale']}")
            if shot:
                await page.screenshot(path=f"/tmp/render-local/{shot}")

        # back to top for a clean hero screenshot
        await scroll_to(page, 0)
        await page.wait_for_timeout(800)
        await page.screenshot(path="/tmp/render-local/hero-static.png")
        print("pageerrors:", errors if errors else "none")
        await browser.close()

asyncio.run(main())
