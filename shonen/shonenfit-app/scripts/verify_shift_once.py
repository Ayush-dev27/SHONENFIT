import asyncio
from playwright.async_api import async_playwright

MATRIX_FN = """
(sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const tr = getComputedStyle(el).transform;
  if (tr === 'none') return { angle: 0, tx: 0 };
  const m = tr.match(/matrix\\(([^)]+)\\)/);
  if (!m) return tr;
  const p = m[1].split(',').map(parseFloat);
  return {
    angle: +(Math.atan2(p[1], p[0]) * 180 / Math.PI).toFixed(2),
    tx: +p[4].toFixed(1),
  };
}
"""

CLASS_FN = """
(sel) => {
  const el = document.querySelector(sel);
  return el ? el.className : null;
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
        for t in (400, 1400, 1800, 2400, 3000, 4500):
            await page.wait_for_timeout(t - prev)
            prev = t
            m = await page.evaluate(MATRIX_FN, ".hero .tilt-rot")
            print(f"hero        t={t:>5}ms  {m}")
            if t == 1800:
                await page.screenshot(path="/tmp/render-local/page01-hero-peak.png")
            if t == 4500:
                await page.screenshot(path="/tmp/render-local/page01-hero-final.png")

        # --- pages 02-05: scroll PAST the trigger start, sample peak & final ---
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

        async def target_for(sel):
            return await page.evaluate(
                """sel => {
                  const el = document.querySelector(sel);
                  return Math.round(el.getBoundingClientRect().top + window.scrollY)
                       - window.innerHeight * 0.5;
                }""",
                sel,
            )

        for sel, name, bg in (
            ("#manifesto", "page02-manifesto", "#manifesto .panel-bg img"),
            ("#jjk", "page03-jjk", "#jjk .universe-bg img"),
            ("#demonslayer", "page04-demonslayer", "#demonslayer .universe-bg img"),
            ("#mha", "page05-mha", "#mha .universe-bg img"),
        ):
            y = await scroll_to(await target_for(sel))
            await page.wait_for_timeout(1000)  # gesture just reached peak (if any)
            peak = await page.evaluate(MATRIX_FN, bg)
            await page.screenshot(path=f"/tmp/render-local/{name}-peak.png")
            await page.wait_for_timeout(2600)  # yoyo finished (2s) + margin
            final = await page.evaluate(MATRIX_FN, bg)
            await page.screenshot(path=f"/tmp/render-local/{name}-final.png")
            print(f"{name:<18} scrollY={y}  peak={peak}  final={final}")

        # --- once-only check: leave page 02, re-enter; must NOT replay ---
        await page.evaluate("y => window.scrollTo(0, y)", 0)
        await page.wait_for_timeout(1200)
        await scroll_to(await target_for("#manifesto"))
        await page.wait_for_timeout(1000)
        again = await page.evaluate(MATRIX_FN, "#manifesto .panel-bg img")
        print(f"re-entry    manifesto  {again}  (must be angle 0 / tx 0)")

        print("mha bg class:", await page.evaluate(CLASS_FN, "#mha .universe-bg"))
        print("pageerrors:", errors if errors else "none")
        await browser.close()

asyncio.run(main())
