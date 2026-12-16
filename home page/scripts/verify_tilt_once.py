import asyncio
from playwright.async_api import async_playwright

ANGLE_FN = """
(sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const tr = getComputedStyle(el).transform;
  if (tr === 'none') return 0;
  const m = tr.match(/matrix\\(([^)]+)\\)/);
  if (!m) return tr;
  const p = m[1].split(',').map(parseFloat);
  return +(Math.atan2(p[1], p[0]) * 180 / Math.PI).toFixed(2);
}
"""

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto("http://localhost:3000", wait_until="domcontentloaded", timeout=60000)

        # --- page 01 hero: sample the whole gesture over time (no scroll) ---
        prev = 0
        for t in (400, 1400, 2200, 2800, 3600, 5000):
            await page.wait_for_timeout(t - prev)
            prev = t
            a = await page.evaluate(ANGLE_FN, ".hero .tilt-rot")
            print(f"hero        t={t:>5}ms  angle={a}")

        # --- pages 02-04: scroll PAST the trigger start, sample peak & final ---
        async def scroll_to(target):
            # stepwise scroll (mimics a real user; avoids Lenis snap-back on
            # a single cold jump) until we reach the target position
            for _ in range(40):
                cur = await page.evaluate("() => window.scrollY")
                if abs(cur - target) < 40:
                    return cur
                step = min(220, max(80, abs(target - cur) // 6))
                nxt = cur + step if target > cur else max(0, cur - step * 2)
                await page.evaluate("y => window.scrollTo(0, y)", nxt)
                await page.wait_for_timeout(50)
            return await page.evaluate("() => window.scrollY")

        for sel, name in (("#manifesto", "page02-manifesto"),
                          ("#jjk", "page03-jjk"),
                          ("#demonslayer", "page04-demonslayer")):
            target = await page.evaluate(
                """sel => {
                  const el = document.querySelector(sel);
                  return Math.round(el.getBoundingClientRect().top + window.scrollY)
                       - window.innerHeight * 0.5;
                }""",
                sel,
            )
            y = await scroll_to(target)
            await page.wait_for_timeout(1000)  # gesture just reached peak
            peak = await page.evaluate(ANGLE_FN, f"{sel} .panel-bg img, {sel} .universe-bg img")
            await page.screenshot(path=f"/tmp/render-local/{name}-peak.png")
            await page.wait_for_timeout(2600)  # yoyo finished (2s) + margin
            final = await page.evaluate(ANGLE_FN, f"{sel} .panel-bg img, {sel} .universe-bg img")
            await page.screenshot(path=f"/tmp/render-local/{name}-final.png")
            print(f"{name:<18} scrollY={y}  peak={peak}  final={final}")

        print("pageerrors:", errors if errors else "none")
        await browser.close()

asyncio.run(main())
