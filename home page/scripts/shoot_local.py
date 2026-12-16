import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto("http://localhost:3000", wait_until="domcontentloaded", timeout=60000)
        await page.wait_for_timeout(5000)
        h = await page.evaluate("document.body.scrollHeight")
        print("scrollHeight:", h)
        vh = 900
        idx = 0
        for y in range(0, min(h, 36000), vh):
            idx += 1
            await page.evaluate(f"window.scrollTo(0, {y})")
            await page.wait_for_timeout(900)
            await page.screenshot(path=f"/tmp/render-local/p-{idx:02d}.png")
        print("console errors:", errors[:10] if errors else "none")
        await browser.close()

asyncio.run(main())
