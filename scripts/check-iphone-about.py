"""Exercise the published About headline in Mobile Safari on an iPhone simulator."""
import io
import os
import time
from PIL import Image
from selenium import webdriver
from selenium.webdriver.common.actions.action_builder import ActionBuilder
from selenium.webdriver.common.actions.pointer_input import PointerInput
from selenium.webdriver.support.ui import WebDriverWait

options = webdriver.SafariOptions()
options.set_capability("platformName", "iOS")
options.set_capability("safari:useSimulator", True)
options.set_capability("safari:deviceUDID", os.environ["IPHONE_UDID"])
driver = webdriver.Safari(options=options)
wait = WebDriverWait(driver, 35)
base = os.environ.get("STUDIO_URL", "https://tmoreno-01.github.io/test").rstrip("/")

def sample():
    return driver.execute_script("""
      const h=document.getElementById('about-heading');
      const caret=h.querySelector('.about-touch-caret'), text=h.querySelector('.about-typing-text');
      const a=h.querySelector('.about-typing-anchor'), r=h.getBoundingClientRect(), c=caret.getBoundingClientRect();
      const t=text.getBoundingClientRect(), cs=getComputedStyle(caret);
      return {value:text.textContent, fixed:h.querySelector('.about-typing-fixed').textContent,
        anchor:a.textContent, cursorX:c.left+c.width/2-r.left, headWidth:r.width, cursorTop:c.top-r.top,
        cursorHeight:c.height, headHeight:r.height, cursorWidth:c.width, rightGap:c.left-t.right,
        inside:c.right<=r.right+.5 && c.bottom<=r.bottom+.5, reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
        opacity:cs.opacity, color:cs.color, editing:!!h.querySelector('.typing-editing')};
    """)

def exercise(label):
    heading = wait.until(lambda d: d.find_element("css selector","#about:not([hidden]) .about-typing-text")).find_element("xpath","ancestor::h1")
    readings = set()
    painted = False
    deadline = time.monotonic() + 17
    while time.monotonic() < deadline:
        before = sample()
        readings.add(before["value"])
        assert before["fixed"] == "A creative studio for" and before["anchor"] == "things ", before
        assert before["cursorWidth"] >= 1 and before["inside"], before
        if not painted:
            image = Image.open(io.BytesIO(heading.screenshot_as_png)).convert("RGB")
            after = sample()
            if before["value"] == after["value"] and before["headWidth"] > 0:
                sx, sy = image.width/before["headWidth"], image.height/before["headHeight"]
                x = min(image.width-1, max(0, int(before["cursorX"] * sx)))
                ys = [min(image.height-1,max(0,int((before["cursorTop"]+f*before["cursorHeight"])*sy))) for f in (.24,.5,.74)]
                colour = tuple(int(i) for i in before['color'].split('(')[1].split(')')[0].split(',')[:3])
                painted = all(max(abs(v-ref) for v,ref in zip(image.getpixel((x,y)),colour)) < 75 for y in ys)
                if painted:
                    image.save("iphone-about-" + label + ".png")
        if len(readings) >= 4 and painted:
            print(label, "painted cursor and changing suffix", sorted(readings)[:6], flush=True)
            return
        time.sleep(.12)
    raise AssertionError((label, "painted", painted, "samples", len(readings), sample()))

def open_about_from_menu(site):
    driver.get(site + "/experiments/")
    link = wait.until(lambda d: d.find_element("css selector","nav a[href$='/about']"))
    location = driver.execute_script("""
      const a=arguments[0], r=a.getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2;
      return [Math.round(x),Math.round(y),document.elementFromPoint(x,y)?.closest('a')?.href];
    """, link)
    assert location[2] and location[2].endswith("/about"), location
    tap = ActionBuilder(driver, mouse=PointerInput("touch","finger"))
    tap.pointer_action.move_to_location(location[0],location[1])
    tap.pointer_action.pointer_down()
    tap.pointer_action.pause(.12)
    tap.pointer_action.pointer_up()
    tap.perform()
    wait.until(lambda d: d.execute_script("return !document.querySelector('#about').hidden"))

try:
    sites = [("staging",base)]
    if base == "https://tmoreno-01.github.io/test":
        sites.append(("production","https://lifeafterlogic.com"))
    for label, site in sites:
        driver.get(site + "/about/")
        print(label, driver.capabilities.get("browserVersion"), driver.execute_script("return navigator.userAgent"), flush=True)
        exercise(label + "-direct")
        open_about_from_menu(site)
        exercise(label + "-navigation")
except Exception:
    print(driver.execute_script("""
      return {url:location.href, sections:[...document.querySelectorAll('main > section:not([hidden])')].map(s=>s.id),
        current:document.querySelector('nav [aria-current="page"]')?.href, width:innerWidth,
        caret:document.querySelector('.about-touch-caret')?.getBoundingClientRect().width}
    """), flush=True)
    driver.save_screenshot("iphone-about-diagnostic.png")
    raise
finally:
    driver.quit()
