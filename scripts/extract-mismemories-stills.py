import pathlib, subprocess, tempfile, json, os
from PIL import Image, ImageFilter, ImageStat, ImageChops
root=pathlib.Path("media/unstable-continuity")
names=["highercar","underground","highstreet","citydreamer","sidetrack","upresunderground"]
with tempfile.TemporaryDirectory() as tmp:
    for name in names:
        src=pathlib.Path(tmp)/f"{name}.mp4"
        base = "https://media.tyronemoreno.com/motion/" if name == "citydreamer" else "https://lifeafterlogic.com/media/experiments/"
        subprocess.run(["curl","-fL","--retry","2","--max-time","120","-o",str(src),f"{base}{name}-web.mp4"],check=True)
        dur=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(src)]))
        old=Image.open(root/f"{name}.webp").convert("RGB").resize((96,96))
        candidates=[]
        for j,pct in enumerate([.14,.23,.32,.41,.50,.59,.68,.77,.86]):
            out=pathlib.Path(tmp)/f"{name}-{j}.png"
            subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",str(dur*pct),"-i",str(src),"-frames:v","1",str(out)],check=True)
            if not out.exists(): continue
            im=Image.open(out).convert("RGB")
            w,h=im.size
            im=im.crop((round(w*.012),round(h*.012),w-round(w*.012),h-round(h*.012)))
            small=im.resize((192,192))
            gray=small.convert("L")
            sharp=ImageStat.Stat(gray.filter(ImageFilter.FIND_EDGES).crop((4,4,188,188))).stddev[0]
            contrast=ImageStat.Stat(gray).stddev[0]
            delta=sum(ImageStat.Stat(ImageChops.difference(small.resize((96,96)),old)).mean)/3
            score=sharp+.22*contrast+.18*delta
            candidates.append((score,pct,im))
        if not candidates: raise RuntimeError(name)
        _,pct,im=max(candidates,key=lambda x:x[0])
        im.thumbnail((1920,1920),Image.Resampling.LANCZOS)
        im.save(root/f"{name}.webp",quality=92,method=6)
        print(f"{name}: {pct:.0%} of duration, {im.size}",flush=True)
