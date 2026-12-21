import asyncio
from playwright.async_api import async_playwright

URL = "https://chat.z.ai/space/w1p4099qs0d0-art"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await ctx.new_page()
        await page.goto(URL, wait_until="domcontentloaded", timeout=90000)
        await page.wait_for_timeout(8000)

        for i, frame in enumerate(page.frames):
            print(f"Frame {i}: url={frame.url[:100]} name={frame.name}")

        target = None
        for frame in page.frames:
            if frame != page.main_frame:
                target = frame
                break
        print("Target frame:", target.url if target else None)

        if target:
            html = await target.content()
            with open("/home/z/my-project/upload/site-source.html", "w", encoding="utf-8") as f:
                f.write(html)
            print("Saved HTML, length:", len(html))

            h = await target.evaluate("document.body.scrollHeight")
            print("iframe scrollHeight:", h)
            vh = 900
            idx = 0
            for y in range(0, min(h, 27000), vh):
                idx += 1
                await page.evaluate(f"window.scrollTo(0, {y})")
                try:
                    await target.evaluate(f"window.scrollTo(0, {y})")
                except Exception:
                    pass
                await page.wait_for_timeout(700)
                await page.screenshot(path=f"/tmp/render/shot-{idx:02d}.png")
        await browser.close()

asyncio.run(main())
