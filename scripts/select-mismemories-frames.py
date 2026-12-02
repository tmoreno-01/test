import pathlib, subprocess, tempfile, concurrent.futures
from PIL import Image, ImageFilter, ImageStat, ImageChops

root = pathlib.Path("media/mismemories-studies")
base = "https://lifeafterlogic.com/media/experiments/"
films = [
    ("frame-01.webp", base+"FINAL_02_A1111_seed731_300f_1280x720_prob3_website_720p.mp4", .58),
    ("frame-02.webp", base+"FINAL_01_A1111_seed114_300f_1280x720_prob3_website_720p.mp4", .38),
    ("frame-03.webp", base+"FINAL_02_A1111_seed731_300f_1280x720_prob3_website_720p.mp4", .20),
    ("frame-04.webp", base+"RTNVE_26B_website_720p.mp4", .64),
    ("frame-05.webp", base+"regional-hq.mp4", .48),
]
def select(item):
    name, url, target = item
    with tempfile.TemporaryDirectory() as temp:
        tmp = pathlib.Path(temp)
        src = tmp/"film.mp4"
        subprocess.run(["curl","-fL","--retry","2","--max-time","100","-o",str(src),url],check=True)
        duration = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(src)]))
        candidates = []
        previous = None
        for i in range(23):
            pct = .12+i*.76/22
            out = tmp/f"{i}.png"
            subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",str(duration*pct),"-i",str(src),"-frames:v","1",str(out)],check=True)
            if not out.exists(): continue
            im = Image.open(out).convert("RGB")
            w,h = im.size
            im = im.crop((round(w*.012),round(h*.012),w-round(w*.012),h-round(h*.012)))
            sample = im.resize((160,96))
            gray = sample.convert("L")
            stat = ImageStat.Stat(gray)
            edge = ImageStat.Stat(gray.filter(ImageFilter.FIND_EDGES).crop((4,4,156,92))).stddev[0]
            contrast = stat.stddev[0]
            movement = sum(ImageStat.Stat(ImageChops.difference(sample,previous)).mean)/3 if previous else 0
            previous = sample
            score = edge*.55 + contrast*.50 + movement*1.05 - abs(pct-target)*65 - max(0,30-stat.mean[0])*2
            candidates.append((score,pct,im))
        if not candidates: raise RuntimeError(name)
        _,pct,im = max(candidates,key=lambda x:x[0])
        if name in ("frame-03.webp","frame-05.webp"):
            w,h=im.size
            cw=int(w*.63); ch=int(h*.88)
            x=int((w-cw)*(.62 if name=="frame-03.webp" else .38)); y=(h-ch)//2
            im=im.crop((x,y,x+cw,y+ch))
        im.save(root/name,quality=94,method=6)
        print(f"{name}: {pct:.0%}, {im.size}",flush=True)
if __name__ == "__main__":
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        futures = [pool.submit(select,item) for item in films]
        failures = []
        for f in futures:
            try: f.result()
            except Exception as e: failures.append(str(e))
    if failures: print("Some source films unavailable: "+"; ".join(failures),flush=True)
    if len(failures)==len(films): raise SystemExit("No frames extracted")
