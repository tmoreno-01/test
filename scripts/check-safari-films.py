"""Smoke-test public studio media in the Safari supplied by the runner."""
import os
from selenium import webdriver
from selenium.webdriver.support.ui import WebDriverWait

base = os.environ.get("STUDIO_URL", "https://tmoreno-01.github.io/test").rstrip("/")
driver = webdriver.Safari()
try:
    wait = WebDriverWait(driver, 35)
    for path, selector in [
        ("mismemories", "#neural-hero-film"), ("matter-of-perspective", "#gaussian-film")
    ]:
        driver.get(f"{base}/experiments/{path}/")
        video = wait.until(lambda browser: browser.find_element("css selector", selector))
        driver.execute_script("arguments[0].scrollIntoView({block:'center'})", video)
        wait.until(lambda browser: browser.execute_script(
            "return arguments[0].readyState >= 2 && arguments[0].videoWidth > 0", video))
        # Desktop Safari can require a user gesture before starting media via automation.
        if driver.execute_script("return arguments[0].paused", video):
            video.click()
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
finally:
    driver.quit()
