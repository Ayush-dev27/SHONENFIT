import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await ctx.new_page()
        await page.goto("http://localhost:3000", wait_until="domcontentloaded", timeout=60000)
        await page.wait_for_timeout(4000)
        info = await page.evaluate(
            """() => {
              const out = {};
              for (const id of ['hero', 'manifesto', 'jjk', 'demonslayer']) {
                const el = document.getElementById(id);
                if (!el) { out[id] = 'missing'; continue; }
                const r = el.getBoundingClientRect();
                out[id] = {
                  offsetTop: el.offsetTop,
                  rectTop: Math.round(r.top),
                  offsetParent: el.offsetParent ? (el.offsetParent.id || el.offsetParent.className || el.offsetParent.tagName) : 'null',
                  position: getComputedStyle(el).position,
                  height: Math.round(r.height),
                };
              }
              out.scrollY = window.scrollY;
              out.spacer = [...document.querySelectorAll('.pin-spacer')].map(s => ({
                child: s.firstElementChild && s.firstElementChild.id,
                padTop: getComputedStyle(s).paddingTop,
                h: Math.round(s.getBoundingClientRect().height),
              }));
              return out;
            }"""
        )
        for k, v in info.items():
            print(k, "=>", v)
        await browser.close()

asyncio.run(main())
