"""Smoke-test public studio media in the Safari supplied by the runner."""
import os
from selenium import webdriver
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait

base = os.environ.get("STUDIO_URL", "https://tmoreno-01.github.io/test").rstrip("/")
driver = webdriver.Safari()
video = None

def snapshot():
    return driver.execute_script("""
      const v = arguments[0], r = v.getBoundingClientRect();
      return {url: location.href, src: v.currentSrc || v.getAttribute('src'),
        error: v.error && [v.error.code, v.error.message], ready: v.readyState,
        paused: v.paused, muted: v.muted, documentHidden: document.hidden,
        network: v.networkState, playResult: window.safariPlayResult,
        buffered: Array.from({length:v.buffered.length}, (_,i)=>[v.buffered.start(i),v.buffered.end(i)]),
        sectionHidden: v.closest('section').hidden, top: r.top, height: r.height,
        playerTime: v.currentTime, support: v.canPlayType('video/mp4; codecs="avc1.42E01E"')};
    """, video)

try:
    wait = WebDriverWait(driver, 35)
    for width, path, selector in [
        (1280, "mismemories", "#neural-hero-film"),
        (1280, "matter-of-perspective", "#gaussian-film"),
        (600, "mismemories", "#neural-hero-film"),
        (600, "matter-of-perspective", "#gaussian-film"),
    ]:
        driver.set_window_size(width, 850)
        driver.get(f"{base}/experiments/{path}/")
        video = wait.until(lambda browser: browser.find_element("css selector", selector))
        driver.execute_script("arguments[0].scrollIntoView({block:'center'})", video)
        wait.until(lambda browser: browser.execute_script(
            "return !!arguments[0].getAttribute('src')", video))
        print("Attached", snapshot(), flush=True)
        # Native video controls live in Safari's shadow DOM. A plain HTML button
        # gives WebDriver a reliable trusted gesture when Safari blocks autoplay.
        if driver.execute_script("return arguments[0].paused", video):
            button = driver.execute_script("""
              const video = arguments[0], button = document.createElement('button');
              button.textContent = 'Play test film';
              button.style.cssText = 'position:fixed;top:8px;left:8px;z-index:2147483647';
              button.addEventListener('click', () => {
                window.safariPlayResult = 'pending';
                video.play().then(() => { window.safariPlayResult = 'playing'; },
                  e => { window.safariPlayResult = e.name + ' ' + e.message; });
              });
              document.body.appendChild(button);
              button.focus();
              return button;
            """, video)
            button.send_keys(Keys.SPACE)
        wait.until(lambda browser: browser.execute_script(
            "return arguments[0].readyState >= 2 && arguments[0].videoWidth > 0", video))
        wait.until(lambda browser: browser.execute_script("return arguments[0].currentTime > 0", video))
        result = driver.execute_script(
            "return [arguments[0].currentSrc, arguments[0].videoWidth, arguments[0].videoHeight]", video)
        assert result[0].startswith("https://lifeafterlogic.com/media/experiments/"), result
        assert ("/phone/" in result[0]) == (width == 600), result
        print(width, path, *result, flush=True)
        target = driver.execute_script("return arguments[0].duration * 0.47", video)
        driver.execute_script("arguments[0].currentTime = arguments[1]", video, target)
        wait.until(lambda browser: browser.execute_script(
            "return !arguments[0].seeking && arguments[0].readyState >= 2 "
            "&& arguments[0].currentTime > arguments[1] + 0.1", video, target))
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
