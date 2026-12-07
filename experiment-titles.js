(() => {
 if(document.documentElement.dataset.experimentTitleMounted)return;
 document.documentElement.dataset.experimentTitleMounted='1';
    // Reserve the width of both spellings so the surrounding layout stays still.
    const typeStyle=document.createElement("style");
    typeStyle.textContent=`
      .typing-word{display:inline-grid;white-space:nowrap;vertical-align:baseline}
      .typing-word>span{grid-area:1/1}
      .typing-measure{visibility:hidden;pointer-events:none}
      .typing-text{justify-self:start;position:relative}
      .typing-word.typing-active .typing-text::after,.about-touch-caret{box-sizing:border-box;width:clamp(1px,.022em,2.5px);height:1.05em;background:currentColor;pointer-events:none}
      .typing-word.typing-active .typing-text::after{content:"";position:absolute;left:calc(100% + .025em);top:50%;transform:translateY(-50%)}
      html[data-title-caret-off] .typing-active:not(.typing-editing) .typing-text::after,
      html[data-title-caret-off] .typing-active:not(.typing-editing) .about-touch-caret{opacity:0}
      .about-line.about-typing-mounted{max-width:1440px;min-width:0}
      .about-typing-fixed,.about-typing-live{display:block;min-width:0;white-space:nowrap;text-wrap:nowrap;line-height:1.05;font-size:var(--about-type-size,1em)}
      /* Keep both rows and the caret on a fixed line box. An empty
         inline-block falls back to its bottom edge as a baseline, which
         previously shifted the whole second line during a full erase. */
      .about-typing-fixed,.about-typing-live{height:1.05em}
      .about-typing-live{position:relative;display:grid;grid-template-columns:max-content minmax(0,1fr);grid-template-rows:1.05em;align-items:start;column-gap:0}
      .about-typing-anchor,.about-typing-text{display:block;white-space:pre;height:1.05em;line-height:1.05}
      .about-typing-text{position:relative;width:max-content;min-width:0;justify-self:start}
      .about-typing-tail{display:inline-flex;align-items:center;justify-self:start;min-width:0;width:max-content;height:1.05em}
      .about-touch-caret{display:block;flex:none;font-size:var(--mismemories-title-size,1em);margin-left:.025em}
      /* Keep the full opening phrase inside the phone viewport during a font swap. */
      @media(max-width:760px){
        .about-typing-fixed,.about-typing-live{font-size:min(var(--about-type-size,1em),7.25vw)}
      }
      .about-typing-probe{position:absolute;left:0;top:0;display:inline-block;width:max-content;max-width:none;white-space:pre;visibility:hidden;pointer-events:none}
      

      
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
    // A deliberately finite vocabulary, not generic random text. All clauses
    // complete the fixed studio statement grammatically.
    const aboutPhrases = [
      "that defy logic", "beyond the obvious", "without precedent",
      "we can't explain", "that feel unfamiliar", "that question reality",
      "that refuse to fit", "without easy answers", "worth getting lost in", "we haven't imagined"
    ];
    function aboutTypos(phrase){
      const result=new Set();
      for(const match of phrase.matchAll(/\S+/g)){
        for(const variant of spellings(match[0])){
          result.add(phrase.slice(0,match.index)+variant+phrase.slice(match.index+match[0].length));
        }
      }
      return [...result];
    }
    function drawVariant(t,phraseOnly=false) {
      if(t.isAtnw){
        const whole=Math.random()<.72;
        const pool=whole?t.phrases:t.variants;
        const fitting=pool.filter(v=>v!==t.correct&&t.fits(v));
        const fresh=fitting.filter(v=>!t.recent.includes(v));
        const value=pick(fresh.length?fresh:fitting)||t.correct;
        t.lastWhole=whole;t.recent.push(value);if(t.recent.length>16)t.recent.shift();
        return value;
      }
      const whole=t.isAbout ? t.fittingPhrases.length>0&&(phraseOnly||!t.fittingTypos.length||Math.random()<.72) : !t.lastWhole && Math.random()<0.22;
      const pool=whole?(t.isAbout?t.fittingPhrases:t.correct==="Reset"?["Repeat","Restart","Return","Restore","Rewind","Reform","Rewrite","Renew","Recall","Rebuild","Reboot","Reorder","Reframe","Rerun"]:otherWords):(t.isAbout?t.fittingTypos:t.variants);
      const candidates=pool.filter(v=>v!==t.correct&&!t.recent.includes(v));
      const value=pick(candidates.length?candidates:pool.filter(v=>v!==t.correct))||t.correct;
      t.lastWhole=whole;
      t.recent.push(value);
      if(t.recent.length>24)t.recent.shift();
      return value;
    }
    const titles=[];
    const aboutMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
    
    function resetTitle(t){
      clearTimeout(t.timer);t.timer=null;t.running=false;t.word.classList.remove("typing-active","typing-editing");
      writeTitle(t,t.correct);
      if(t.isAbout)t.chain=0;
    }
    function writeTitle(t,value){
      t.text.textContent=t.isAbout?value.replace(/exist yet$/,"exist\u00a0yet"):value;
      if(t.isAtnw){
        t.text.style.transform="";
        const width=t.text.getBoundingClientRect().width;
        const available=t.word.clientWidth-4;
        if(available>0&&width>available)t.text.style.transform="scaleX("+available/width+")";
      }
    }
    const betweenMs=(min,max)=>min+Math.random()*(max-min);
    function startTitle(t){
      if(!t.visible||t.owner.hidden||document.hidden||(t.isAbout&&document.documentElement.classList.contains("site-loading"))){resetTitle(t);return;}
      if(t.running)return;
      t.running=true;
      let current=t.correct;
      t.word.classList.add("typing-active");
      function wait(fn,ms){t.timer=setTimeout(fn,ms);}
      function edit(target){
        t.word.classList.add("typing-editing");
        let common=0;
        while(common<Math.min(current.length,target.length)&&current[common]===target[common])common++;
        const swap=t.isAbout?t.lastWhole:otherWords.includes(current)||otherWords.includes(target)||t.lastWhole;
        const keep=swap?0:Math.max(0,common-(Math.random()<.08?1:0));
        const pace=betweenMs(.82,1.18);
        // Sometimes the typist notices the slip a keystroke or two later.
        const catchEarly=!(t.isAbout&&aboutMotion.matches)&&!swap&&target!==t.correct&&Math.random()<.42;
        const stopAt=catchEarly?Math.min(target.length,common+1+Math.floor(Math.random()*3)):target.length;
        // One nearby-key slip at most per correction, after the first error is fixed.
        const slipAt=!(t.isAbout&&aboutMotion.matches)&&(target===t.correct||(t.isAbout&&swap)) && keep+1<target.length && Math.random()<(t.isAbout?.28:.18)
          ? Math.floor(betweenMs(keep+1,target.length)) : -1;
        let slipped=false;
        function finish(){
          t.word.classList.remove("typing-editing");
          if(t.isAbout){
            if(target===t.correct){
              t.chain=0;
              wait(()=>edit(drawVariant(t)),betweenMs(3200,6000));
            }else if(swap){
              // Sometimes the system changes its mind twice before returning to its own name.
              t.chain++;
              wait(()=>{
                if(t.chain<2&&t.fittingPhrases.some(p=>p!==current)&&Math.random()<.30){
                  const candidates=t.fittingPhrases.filter(p=>p!==current&&!t.recent.includes(p));
                  const next=pick(candidates.length?candidates:t.fittingPhrases.filter(p=>p!==current));
                  t.recent.push(next);
                  if(t.recent.length>24)t.recent.shift();
                  t.lastWhole=true;
                  edit(next);
                }else edit(t.correct);
              },betweenMs(3200,5600));
            }else wait(()=>edit(t.correct),betweenMs(280,880));
          }else if(target===t.correct)wait(()=>edit(drawVariant(t)),betweenMs(2800,5700));
          else wait(()=>edit(t.correct),swap?betweenMs(1100,2300):betweenMs(300,1050));
        }
        function type(){
          if(current.length>=stopAt){finish();return;}
          if(!slipped && current.length===slipAt){
            slipped=true;
            const nearby={e:"wr",r:"et",s:"ad",p:"ol",c:"xv",t:"ry",i:"uo",v:"cb"};
            const prefix=current;
            const choices=Array.from(nearby[target[slipAt].toLowerCase()] || "etaoin").filter(c=>c!==target[slipAt]&&(!(t.isAbout||t.isAtnw)||t.fits(prefix+c)));
            if(!choices.length){type();return;}
            current+=pick(choices);
            writeTitle(t,current);
            wait(()=>{
              current=prefix;
              writeTitle(t,current);
              wait(type,betweenMs(115,290));
            },betweenMs(220,640));
            return;
          }
          current=target.slice(0,current.length+1);
          writeTitle(t,current);
          if(current.length===stopAt){finish();return;}
          wait(type,pace*(t.isAbout?betweenMs(36,96):betweenMs(48,135)));
        }
        function erase(){
          if(current.length<=keep){type();return;}
          current=current.slice(0,-1);
          writeTitle(t,current);
          if(current.length===keep)wait(type,betweenMs(140,380));
          else wait(erase,pace*(current.length===startLength-1?betweenMs(100,190):t.isAbout?betweenMs(22,58):betweenMs(35,78)));
        }
        const startLength=current.length;
        erase();
      }
      const delay = t.isAbout && matchMedia("(pointer:coarse)").matches ? betweenMs(700,1000)
        : t.isAbout ? betweenMs(2400,3900) : betweenMs(1800,3500);
      wait(()=>edit(drawVariant(t,t.isAbout && t.recent.length===0)),delay);
    }
    function mountAbout(heading){
      // The public routes render the headline and cursor in HTML. Older pages
      // can still initialise the same layout from their text-only heading.
      let word=heading.querySelector(".about-typing-live");
      if(!word){
        const original=heading.textContent.trim().replace(/\u00a0/g," ");
        if(original!=="A creative studio for things that don't exist yet")return;
        const span=(name,value="")=>{
          const node=document.createElement("span");
          node.className=name;
          node.textContent=value;
          return node;
        };
        const fixed=span("about-typing-fixed","A creative studio for");
        word=span("about-typing-live");
        const tail=span("about-typing-tail");
        tail.append(span("about-typing-text","that don't exist yet"),span("about-touch-caret"));
        word.append(span("about-typing-anchor","things "),tail);
        fixed.setAttribute("aria-hidden","true");
        word.setAttribute("aria-hidden","true");
        heading.setAttribute("aria-label",original);
        heading.replaceChildren(fixed,word);
      }
      const anchor=word.querySelector(".about-typing-anchor");
      const text=word.querySelector(".about-typing-text");
      const firstLine=heading.querySelector(".about-typing-fixed").textContent;
      const correct=text.textContent.replace(/\u00a0/g," ");
      const probe=document.createElement("span");
      probe.className="about-typing-probe";
      word.append(probe);
      heading.dataset.typingMounted="1";
      heading.classList.add("about-typing-mounted");
      const variants=aboutTypos(correct);
      const t={heading,owner:heading.closest("section"),word,text,correct,variants,isAbout:true,chain:0,recent:[],lastWhole:false,visible:false,running:false,timer:null,fittingPhrases:[],fittingTypos:[]};
      const measure=value=>{
        probe.textContent=value;
        return probe.getBoundingClientRect().width;
      };
      let available=0,margin=0,previousWidth=-1,previousFont=-1,anchorWidth=0;
      t.fits=value=>anchorWidth+measure(value)+margin<=available;
      // Check each intermediate prefix, not just the final spelling:
      // proportional glyph widths and kerning can vary while typing.
      const prefixFits=new Map();
      const fitsAll=value=>{
        for(let end=value.length;end>0;end--){
          const prefix=value.slice(0,end);
          if(!prefixFits.has(prefix))prefixFits.set(prefix,t.fits(prefix));
          if(!prefixFits.get(prefix))return false;
        }
        return true;
      };
      t.layout=()=>{
        const width=word.getBoundingClientRect().width;
        const baseFont=parseFloat(getComputedStyle(heading).fontSize);
        if(!width||!baseFont)return;
        const measuredAnchor=anchor.getBoundingClientRect().width;
        if(Math.abs(previousWidth-width)<.2 && Math.abs(previousFont-baseFont)<.1 &&
           Math.abs(anchorWidth-measuredAnchor)<.2 && !t.fontDirty)return;
        previousWidth=width;previousFont=baseFont;t.fontDirty=false;
        resetTitle(t);
        heading.style.removeProperty("--about-type-size");
        available=width;
        margin=baseFont*.18+2;
        anchorWidth=anchor.getBoundingClientRect().width;
        // Preserve the original scale whenever possible; otherwise scale
        // BOTH rows together, once per viewport/font change, never per phrase.
        const originalWidth=Math.max(measure(firstLine),anchorWidth+measure(correct));
        if(originalWidth+margin>available){
          const ratio=Math.min(1,(available-margin)/originalWidth);
          heading.style.setProperty("--about-type-size",Math.max(1,parseFloat(getComputedStyle(word).fontSize)*ratio*.99)+"px");
          margin=parseFloat(getComputedStyle(word).fontSize)*.18+2;
          anchorWidth=anchor.getBoundingClientRect().width;
        }
        // Extra check for pixel rounding and differences in inherited spacing.
        if(Math.max(measure(firstLine),anchorWidth+measure(correct))+margin>available){
          const size=parseFloat(getComputedStyle(word).fontSize);
          const ratio=(available-margin)/Math.max(measure(firstLine),anchorWidth+measure(correct));
          heading.style.setProperty("--about-type-size",Math.max(1,size*ratio*.99)+"px");
          anchorWidth=anchor.getBoundingClientRect().width;
        }
        prefixFits.clear();
        t.fittingPhrases=aboutPhrases.filter(fitsAll);
        t.fittingTypos=variants.filter(fitsAll);
        probe.textContent="";
      };
      if ("ResizeObserver" in window) {
        const observer=new ResizeObserver(syncTitles);
        observer.observe(word);
        observer.observe(anchor);
      }
      titles.push(t);
    }
    function mountAtnw(heading){
      const correct="Never Was";
      const fixed=document.createElement("span");fixed.className="atnw-fixed";fixed.textContent="All That";
      const word=document.createElement("span");word.className="atnw-animated typing-word";
      const text=document.createElement("span");text.className="typing-text";text.textContent=correct;
      const probe=document.createElement("span");probe.className="typing-probe";
      word.append(text,probe);heading.replaceChildren(fixed,word);
      heading.dataset.typingMounted="1";heading.setAttribute("aria-label","All That Never Was");
      fixed.setAttribute("aria-hidden","true");word.setAttribute("aria-hidden","true");
      const phrases=["Ever Was","Once Was","Could Be","Could Have","Might Be","Was Lost","Was Left","Was Known","Was Seen","Was Real","Will Be","Never Is","Never Ends","Never Lived","Never Knew","Never Came","Never Will","Never Were","Still Is","Still Remains","Fades Away","Came Before","Could Exist","Was Imagined","Was Forgotten","Was Remembered"];
      const variants=aboutTypos(correct);
      const t={heading,owner:heading.closest("section"),word,text,correct,phrases,variants,isAtnw:true,isAbout:false,recent:[],lastWhole:false,visible:false,running:false,timer:null};
      function measure(value){probe.textContent=value;return probe.getBoundingClientRect().width;}
      t.fits=value=>{const w=measure(value);probe.textContent="";return w<=word.clientWidth*1.06-4;};
      let previousWidth=0;
      t.layout=()=>{
        const width=heading.clientWidth;if(!width||width===previousWidth&&!t.fontDirty)return;
        previousWidth=width;t.fontDirty=false;
        resetTitle(t);heading.style.fontSize="";
        const font=parseFloat(getComputedStyle(heading).fontSize);
        const required=Math.max(measure("All That"),measure(correct));
        if(required>width-6)heading.style.fontSize=(font*(width-6)/required*.99)+"px";
        probe.textContent="";
      };
      titles.push(t);
      if("ResizeObserver" in window)new ResizeObserver(syncTitles).observe(heading);
    }
    for(const heading of document.querySelectorAll(".study-heading h1, #about-heading")){
      if(heading.id==="atnw-heading"){if(!heading.dataset.typingMounted)mountAtnw(heading);continue;}
      if(heading.id==="about-heading"){
        if(!heading.dataset.typingMounted)mountAbout(heading);
        continue;
      }
      const tail=heading.lastChild;
      if(tail?.nodeType!==Node.TEXT_NODE||heading.dataset.typingMounted)continue;
      const correct=tail.textContent.trimEnd().match(/\S+$/)?.[0];
      if(!correct || correct.length<2)continue;
      heading.dataset.typingMounted='1';
      const isAbout=false;
      const variants=spellings(correct);
      heading.setAttribute("aria-label",Array.from(heading.childNodes,n=>n.nodeName==="BR"?" ":n.textContent).join("").trim());
      const word=document.createElement("span");word.className="typing-word";word.setAttribute("aria-hidden","true");
      for(const spelling of [correct]){
        const measure=document.createElement("span");measure.className="typing-measure";measure.textContent=spelling;word.append(measure);
      }
      const text=document.createElement("span");text.className="typing-text";text.textContent=correct;word.append(text);
      tail.textContent=tail.textContent.trimEnd().slice(0,-correct.length);heading.append(word);
      titles.push({heading,owner:heading.closest("section"),word,text,correct,variants,isAbout,recent:[],lastWhole:false,visible:false,running:false,timer:null});
    }
    // One clock for visible titles. The caret stays lit through keystrokes,
    // then alternates half a second on and off while the words are at rest.
    let blinkTimer=0;
    function syncCaretClock(){
      const root=document.documentElement;
      if(document.hidden || !titles.some(t=>t.running && t.visible)){
        clearInterval(blinkTimer);
        blinkTimer=0;
        root.removeAttribute("data-title-caret-off");
      }else if(!blinkTimer){
        blinkTimer=window.setInterval(()=>root.toggleAttribute("data-title-caret-off"),500);
      }
    }
    function syncTitles(){
      for(const t of titles){
        const r=t.heading.getBoundingClientRect();
        t.visible=!t.owner.hidden&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
        if((t.isAbout||t.isAtnw)&&t.visible)t.layout();
        startTitle(t);
      }
      syncCaretClock();
    }
    if("IntersectionObserver" in window){
      const observer=new IntersectionObserver(syncTitles);
      titles.forEach(t=>observer.observe(t.heading));
    }else window.addEventListener("scroll",syncTitles,{passive:true});
    document.addEventListener("visibilitychange",syncTitles);
    window.addEventListener("pageshow",syncTitles);
    window.addEventListener("lifeafterlogic:route-change",()=>requestAnimationFrame(syncTitles));
    window.addEventListener("resize",syncTitles,{passive:true});
    if(titles.some(t=>t.isAbout)){
      if("MutationObserver" in window){
        const loaderObserver=new MutationObserver(syncTitles);
        loaderObserver.observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
      }
      if(document.fonts?.addEventListener)document.fonts.addEventListener("loadingdone",()=>{
        for(const t of titles)if(t.isAbout||t.isAtnw)t.fontDirty=true;
        syncTitles();
      });
      document.fonts?.ready.then(()=>{
        for(const t of titles)if(t.isAbout||t.isAtnw)t.fontDirty=true;
        syncTitles();
      });
      if(aboutMotion.addEventListener)aboutMotion.addEventListener("change",syncTitles);
      else if(aboutMotion.addListener)aboutMotion.addListener(syncTitles);
    }
    syncTitles();
})();
