"""Smoke-test public studio media in the Safari supplied by the runner."""
import os
from selenium import webdriver
from selenium.webdriver.support.ui import WebDriverWait

base = os.environ.get("STUDIO_URL", "https://tmoreno-01.github.io/test").rstrip("/")
driver = webdriver.Safari()
driver.set_window_size(1280, 850)
video = None

def snapshot():
    return driver.execute_script("""
      const v = arguments[0], r = v.getBoundingClientRect();
      return {url: location.href, src: v.currentSrc || v.getAttribute('src'),
        error: v.error && [v.error.code, v.error.message], ready: v.readyState,
        paused: v.paused, muted: v.muted, documentHidden: document.hidden,
        sectionHidden: v.closest('section').hidden, top: r.top, height: r.height,
        playerTime: v.currentTime, support: v.canPlayType('video/mp4; codecs="avc1.42E01E"')};
    """, video)

try:
    wait = WebDriverWait(driver, 35)
    for path, selector in [
        ("mismemories", "#neural-hero-film"), ("matter-of-perspective", "#gaussian-film")
    ]:
        driver.get(f"{base}/experiments/{path}/")
        video = wait.until(lambda browser: browser.find_element("css selector", selector))
        driver.execute_script("arguments[0].scrollIntoView({block:'center'})", video)
        wait.until(lambda browser: browser.execute_script(
            "return !!arguments[0].getAttribute('src')", video))
        print("Attached", snapshot(), flush=True)
        # Safari may wait for a trusted click before decoding even the first frame.
        if driver.execute_script("return arguments[0].paused", video):
            driver.execute_script("""
              arguments[0].addEventListener('click', event => {
                event.preventDefault();
                event.currentTarget.play().catch(() => {});
              }, {once: true});
            """, video)
            video.click()
        wait.until(lambda browser: browser.execute_script(
            "return arguments[0].readyState >= 2 && arguments[0].videoWidth > 0", video))
        wait.until(lambda browser: browser.execute_script("return arguments[0].currentTime > 0", video))
        result = driver.execute_script(
            "return [arguments[0].currentSrc, arguments[0].videoWidth, arguments[0].videoHeight]", video)
        assert result[0].startswith("https://lifeafterlogic.com/media/experiments/"), result
        print(path, *result, flush=True)
        driver.execute_script("arguments[0].currentTime = arguments[0].duration * 0.65", video)
        wait.until(lambda browser: browser.execute_script(
            "return !arguments[0].seeking && arguments[0].readyState >= 2", video))
        print("Seek passed", flush=True)
    driver.get(base + "/experiments/")
    wait.until(lambda browser: browser.execute_script(
        "return document.querySelector('#experiments')?.hidden === false"))
    assert driver.execute_script("return document.querySelectorAll('video[src]').length") == 0
    print("Listing loads no MP4s", flush=True)
except Exception:
    if video is not None:
        print("Safari media state", snapshot(), flush=True)
    raise
finally:
    driver.quit()
