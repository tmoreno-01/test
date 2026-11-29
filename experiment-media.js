(() => {
  const listing=document.getElementById("experiments"), project=document.getElementById("gaussian");
  const thumb=document.getElementById("gaussian-thumb"), cover=document.getElementById("gaussian-cover");
  const gallery=document.getElementById("gaussian-gallery"), hero=document.getElementById("gaussian-hero");
  const live=document.getElementById("gaussian-live"), film=document.getElementById("gaussian-film");
  const label=document.getElementById("gaussian-media-label");
  if(!listing||!project||!cover||!gallery)return;
  const nextBase="/test/media/matter-of-perspective/";
    const style=document.createElement("style");
    style.textContent=`
      .study img[role="button"]{cursor:zoom-in}
      .study img[role="button"]:focus-visible{outline:2px solid currentColor;outline-offset:3px}
      html.image-view-open,html.image-view-open body{overflow:hidden}
      .image-view{position:fixed;inset:0;margin:0;border:0;padding:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;box-sizing:border-box;background:var(--page-bg);color:var(--page-fg);overscroll-behavior:contain}
      .image-view[open]{display:grid;place-items:center;cursor:zoom-out}
      .image-view img{display:block;width:auto;height:auto;max-width:100%;max-height:100%;min-width:0;min-height:0;object-fit:contain}
      .image-view button{position:absolute;top:max(8px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));width:44px;height:44px;border:0;border-radius:50%;background:var(--page-bg);color:var(--page-fg);cursor:pointer}
      .image-view button::before,.image-view button::after{content:"";position:absolute;top:50%;left:12px;width:20px;height:1.5px;background:currentColor;transform:rotate(45deg)}
      .image-view button::after{transform:rotate(-45deg)}
      #gaussian .study-hero{aspect-ratio:16/9;background:#030303}
      #gaussian .study-gallery figure{grid-column:auto;aspect-ratio:auto;background:transparent;overflow:visible}
      #gaussian .study-gallery img{position:static;display:block;width:100%;height:auto;object-fit:contain;opacity:1}
      #gaussian .study-gallery figcaption{font-size:11px;opacity:.65;padding:10px 0}
      #gaussian .study-gallery{align-items:start}
      @media(max-width:600px){#gaussian .study-gallery{grid-template-columns:1fr}}
    `;
    document.head.append(style);
    const viewer=document.createElement("dialog");
    viewer.className="image-view";
    viewer.setAttribute("aria-label","Full-screen image");
    const enlarged=document.createElement("img");
    const closeButton=document.createElement("button");
    closeButton.type="button";
    closeButton.setAttribute("aria-label","Close image");
    viewer.append(enlarged,closeButton);
    document.body.append(viewer);
    let opener=null;
    function openImage(image){
      if(viewer.open)return;
      opener=image;
      enlarged.src=image.currentSrc||image.src;
      enlarged.alt=image.alt;
      viewer.showModal();
      document.documentElement.classList.add("image-view-open");
      closeButton.focus({preventScroll:true});
    }
    viewer.addEventListener("click",()=>viewer.close());
    viewer.addEventListener("close",()=>{
      document.documentElement.classList.remove("image-view-open");
      enlarged.removeAttribute("src");
      if(opener && !opener.closest("section")?.hidden)opener.focus({preventScroll:true});
      opener=null;
    });
    window.addEventListener("lifeafterlogic:route-change",()=>{if(viewer.open)viewer.close();});
    for(const image of document.querySelectorAll("#gaussian .film-collage img,#gaussian .study-gallery img,#neural .neural-stills img,#neural .regional-still img")){
      image.tabIndex=0;
      image.setAttribute("role","button");
      image.setAttribute("aria-label","Enlarge image: "+image.alt);
      image.setAttribute("aria-haspopup","dialog");
      image.addEventListener("click",()=>openImage(image));
      image.addEventListener("keydown",event=>{
        if(event.key==="Enter"||event.key===" "){event.preventDefault();openImage(image);}
      });
    }
    // Reserve the width of both spellings so the surrounding layout stays still.
    const typeStyle=document.createElement("style");
    typeStyle.textContent=`
      .typing-word{display:inline-grid;white-space:nowrap;vertical-align:baseline}
      .typing-word>span{grid-area:1/1}
      .typing-measure{visibility:hidden;pointer-events:none}
      .typing-text{justify-self:start;position:relative}
      .typing-word.typing-active .typing-text::after{content:"";position:absolute;left:calc(100% + .045em);bottom:.06em;width:.035em;min-width:1px;height:.78em;background:currentColor;animation:experiment-caret 1s step-end infinite}
      @keyframes experiment-caret{50%{opacity:0}}
      @media(prefers-reduced-motion:reduce){.typing-text::after{display:none}}
    `;
    document.head.append(typeStyle);
    const pick = values => values[Math.floor(Math.random() * values.length)];
    const otherWords = ["Parallax","Perception","Distance","Depth","Motion","Scale","Time","Space","Focus","Light","Form","Position","Rotation","Memory","Reflection","Viewpoint","Texture","Gravity","Alignment","Presence","Surface","Dimension","Contrast","Framing","Angle","Volume","Density","Rhythm","Balance","Tension","Weight","Origin","Context","Relief","Sequence","Interval","Overlap","Offset","Phase","Exposure","Shadow","Grain","Colour","Signal","Gesture","Silence","Absence","Trace","Echo","Contour","Profile","Outline","Aspect","Order","Fracture","Drift","Return","Optics","Orbit","Horizon","Pattern","Measure","Chance","Symmetry","Relation","Inversion","Aperture","Intensity","Duration","Attention","Resonance","Frequency","Precision"];
    function spellings(word) {
      const variants = new Set();
      const neighbours = {e:"wr",r:"et",s:"ad",p:"ol",c:"xv",t:"ry",i:"uo",v:"cb"};
      for (let i=1; i<word.length; i++) {
        const before=word.slice(0,i), letter=word[i], after=word.slice(i+1);
        variants.add(before+after);
        variants.add(before+letter+letter+after);
        if(after)variants.add(before+after[0]+letter+after.slice(1));
        for(const neighbour of neighbours[letter] || "") {
          variants.add(before+neighbour+after);
          variants.add(before+neighbour+letter+after);
          variants.add(before+letter+neighbour+after);
        }
        if(after.length>=2) {
          variants.add(before+after.slice(1));
          variants.add(before+after.slice(0,2)+letter+after.slice(2));
          variants.add(before+after[1]+after[0]+letter+after.slice(2));
        }
      }
      variants.delete(word);
      return [...variants];
    }
    function drawVariant(t) {
      const whole=!t.lastWhole && Math.random()<0.22;
      const pool=whole?(t.correct==="Reset"?["Repeat","Restart","Return","Restore","Rewind","Reform","Rewrite","Renew","Recall","Rebuild","Reboot","Reorder","Reframe","Rerun"]:otherWords):t.variants;
      const candidates=pool.filter(v=>v!==t.correct&&!t.recent.includes(v));
      const value=pick(candidates.length?candidates:pool.filter(v=>v!==t.correct));
      t.lastWhole=whole;
      t.recent.push(value);
      if(t.recent.length>24)t.recent.shift();
      return value;
    }
    const titles=[];
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    function resetTitle(t){
      clearTimeout(t.timer);t.timer=null;t.word.classList.remove("typing-active");
      t.text.textContent=t.correct;
    }
    const betweenMs=(min,max)=>min+Math.random()*(max-min);
    function startTitle(t){
      resetTitle(t);
      if(!t.visible||t.owner.hidden||document.hidden||motion.matches)return;
      let current=t.correct;
      t.word.classList.add("typing-active");
      function wait(fn,ms){t.timer=setTimeout(fn,ms);}
      function edit(target){
        let common=0;
        while(common<Math.min(current.length,target.length)&&current[common]===target[common])common++;
        const swap=otherWords.includes(current)||otherWords.includes(target);
        const keep=swap?0:Math.max(0,common-(Math.random()<.08?1:0));
        const pace=betweenMs(.82,1.18);
        // Sometimes the typist notices the slip a keystroke or two later.
        const catchEarly=!swap&&target!==t.correct&&Math.random()<.42;
        const stopAt=catchEarly?Math.min(target.length,common+1+Math.floor(Math.random()*3)):target.length;
        // One nearby-key slip at most per correction, after the first error is fixed.
        const slipAt=target===t.correct && keep+1<target.length && Math.random()<.18
          ? Math.floor(betweenMs(keep+1,target.length)) : -1;
        let slipped=false;
        function finish(){
          if(target===t.correct)wait(()=>edit(drawVariant(t)),betweenMs(2800,5700));
          else wait(()=>edit(t.correct),swap?betweenMs(1100,2300):betweenMs(300,1050));
        }
        function type(){
          if(current.length>=stopAt){finish();return;}
          if(!slipped && current.length===slipAt){
            slipped=true;
            const nearby={e:"wr",r:"et",s:"ad",p:"ol",c:"xv",t:"ry",i:"uo",v:"cb"};
            const prefix=current;
            current+=pick(nearby[target[slipAt]] || "etaoin".split("").filter(c=>c!==target[slipAt]));
            t.text.textContent=current;
            wait(()=>{
              current=prefix;
              t.text.textContent=current;
              wait(type,betweenMs(115,290));
            },betweenMs(220,640));
            return;
          }
          current=target.slice(0,current.length+1);
          t.text.textContent=current;
          if(current.length===stopAt){finish();return;}
          wait(type,pace*betweenMs(48,135));
        }
        function erase(){
          if(current.length<=keep){type();return;}
          current=current.slice(0,-1);
          t.text.textContent=current;
          if(current.length===keep)wait(type,betweenMs(140,380));
          else wait(erase,pace*(current.length===startLength-1?betweenMs(100,190):betweenMs(35,78)));
        }
        const startLength=current.length;
        erase();
      }
      wait(()=>edit(drawVariant(t)),betweenMs(1800,3500));
    }
    for(const heading of document.querySelectorAll(".study-heading h1")){
      const tail=heading.lastChild;
      if(tail?.nodeType!==Node.TEXT_NODE)continue;
      const correct=tail.textContent.match(/\S+$/)?.[0];
      if(!correct || correct.length<2)continue;
      const variants=spellings(correct);
      heading.setAttribute("aria-label",Array.from(heading.childNodes,n=>n.nodeName==="BR"?" ":n.textContent).join("").trim());
      const word=document.createElement("span");word.className="typing-word";word.setAttribute("aria-hidden","true");
      for(const spelling of [correct]){
        const measure=document.createElement("span");measure.className="typing-measure";measure.textContent=spelling;word.append(measure);
      }
      const text=document.createElement("span");text.className="typing-text";text.textContent=correct;word.append(text);
      tail.textContent=tail.textContent.slice(0,-correct.length);heading.append(word);
      titles.push({heading,owner:heading.closest("section"),word,text,correct,variants,recent:[],lastWhole:false,visible:false,timer:null});
    }
    const syncTitles=()=>titles.forEach(startTitle);
    if("IntersectionObserver" in window){
      const observer=new IntersectionObserver(entries=>{
        for(const entry of entries){
          const t=titles.find(item=>item.heading===entry.target);
          t.visible=entry.isIntersecting;startTitle(t);
        }
      });
      titles.forEach(t=>observer.observe(t.heading));
    }
    motion.addEventListener("change",syncTitles);
    document.addEventListener("visibilitychange",syncTitles);
    window.addEventListener("lifeafterlogic:route-change",syncTitles);
    cover.addEventListener("load",()=>cover.classList.add("loaded"));
    film.muted=true;film.defaultMuted=true;film.loop=true;film.playsInline=true;film.preload="metadata";
    film.hidden=false;live.hidden=true;film.setAttribute("aria-label","Matter of Perspective — 60-second 4D reconstruction film");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const source="https://lifeafterlogic.com/media/matter-of-perspective/matter-of-perspective-web.mp4";
    let visible=false;
    function sync(){
      if (!listing.hidden && !cover.hasAttribute("src")) cover.src=nextBase+"tile.webp";
      if (!project.hidden && !film.hasAttribute("poster")) film.poster=nextBase+"cover.webp";
      if(project.hidden||document.hidden||!visible){film.pause();return;}
      if(!film.hasAttribute("src"))film.src=source;
      if(!reduced.matches)film.play().catch(()=>{});
    }
    film.addEventListener("error",()=>{film.hidden=true;hero.style.background='black url("'+film.poster+'") center / contain no-repeat';});
    if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(hero);
    else visible=true;
    document.addEventListener("visibilitychange",sync);
    window.addEventListener("lifeafterlogic:route-change",sync);
    sync();
})();