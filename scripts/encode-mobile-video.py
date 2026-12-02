"""Build only missing mobile renditions; preserve desktop originals."""
import json, pathlib, subprocess, tempfile, urllib.request
OUT=pathlib.Path("media/mobile-v1")
OUT.mkdir(parents=True, exist_ok=True)
SOURCES={
 "mismemories-hero": ("https://lifeafterlogic.com/media/experiments/FINAL_02_A1111_seed731_300f_1280x720_prob3_website_720p.mp4",720,1800),
 "mismemories-sidetrack-02": ("https://lifeafterlogic.com/media/experiments/FINAL_01_RTNVE_seed114_300f_1280x720_prob3_website_720p.mp4",540,1150),
 "mismemories-sidetrack-01": ("https://lifeafterlogic.com/media/experiments/FINAL_01_A1111_seed114_300f_1280x720_prob3_website_720p.mp4",540,1150),
 "mismemories-regional": ("https://lifeafterlogic.com/media/experiments/regional-hq.mp4",540,1150),
 "matter-of-perspective": ("https://lifeafterlogic.com/media/matter-of-perspective/matter-of-perspective-web.mp4",720,1800),
}
manifest={}
def probe(path):
    return json.loads(subprocess.check_output(["ffprobe","-v","error","-show_format","-show_streams","-of","json",str(path)]))
for name,(url,short_edge,rate) in SOURCES.items():
    with tempfile.TemporaryDirectory() as temp:
        raw=pathlib.Path(temp)/"original.mp4"
        request=urllib.request.Request(url,headers={"User-Agent":"LifeAfterLogic mobile media encoder/1.0"})
        with urllib.request.urlopen(request,timeout=90) as response,raw.open("wb") as f:
            while chunk:=response.read(1024*1024): f.write(chunk)
        before=probe(raw)
        video=next(s for s in before["streams"] if s["codec_type"]=="video")
        w,h=int(video["width"]),int(video["height"])
        scale=min(1,short_edge/min(w,h))
        tw=max(2,int(w*scale)//2*2); th=max(2,int(h*scale)//2*2)
        dest=OUT/(name+".mp4")
        subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(raw),"-map","0:v:0","-an","-vf",f"scale={tw}:{th}:flags=lanczos","-c:v","libx264","-preset","medium","-crf","22","-maxrate",f"{rate}k","-bufsize",f"{rate*2}k","-pix_fmt","yuv420p","-movflags","+faststart",str(dest)],check=True)
        after=probe(dest)
        assert abs(float(before["format"]["duration"])-float(after["format"]["duration"]))<0.25, name
        assert dest.stat().st_size<24*1024*1024, name
        subprocess.run(["ffmpeg","-v","error","-xerror","-i",str(dest),"-f","null","-"],check=True)
        manifest[url]={"file":dest.name,"bytes":dest.stat().st_size,"originalBytes":raw.stat().st_size,"width":tw,"height":th}
        print(name,manifest[url],flush=True)
(OUT/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
