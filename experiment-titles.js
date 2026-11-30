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
      .typing-word.typing-active .typing-text::after{content:"";position:absolute;left:calc(100% + .045em);bottom:.06em;width:.035em;min-width:1px;height:.78em;background:currentColor;animation:experiment-caret 1s step-end infinite}
      @keyframes experiment-caret{50%{opacity:0}}
      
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
    
    function resetTitle(t){
      clearTimeout(t.timer);t.timer=null;t.running=false;t.word.classList.remove("typing-active");
      t.text.textContent=t.correct;
    }
    const betweenMs=(min,max)=>min+Math.random()*(max-min);
    function startTitle(t){
      if(!t.visible||t.owner.hidden||document.hidden){resetTitle(t);return;}
      if(t.running)return;
      t.running=true;
      let current=t.correct;
      t.word.classList.add("typing-active");
      function wait(fn,ms){t.timer=setTimeout(fn,ms);}
      function edit(target){
        let common=0;
        while(common<Math.min(current.length,target.length)&&current[common]===target[common])common++;
        const swap=otherWords.includes(current)||otherWords.includes(target)||t.lastWhole;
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
            current+=pick(Array.from(nearby[target[slipAt].toLowerCase()] || "etaoin").filter(c=>c!==target[slipAt]));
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
      if(tail?.nodeType!==Node.TEXT_NODE||heading.dataset.typingMounted)continue;
      const correct=tail.textContent.trimEnd().match(/\S+$/)?.[0];
      if(!correct || correct.length<2)continue;
      heading.dataset.typingMounted='1';
      const variants=spellings(correct);
      heading.setAttribute("aria-label",Array.from(heading.childNodes,n=>n.nodeName==="BR"?" ":n.textContent).join("").trim());
      const word=document.createElement("span");word.className="typing-word";word.setAttribute("aria-hidden","true");
      for(const spelling of [correct]){
        const measure=document.createElement("span");measure.className="typing-measure";measure.textContent=spelling;word.append(measure);
      }
      const text=document.createElement("span");text.className="typing-text";text.textContent=correct;word.append(text);
      tail.textContent=tail.textContent.trimEnd().slice(0,-correct.length);heading.append(word);
      titles.push({heading,owner:heading.closest("section"),word,text,correct,variants,recent:[],lastWhole:false,visible:false,running:false,timer:null});
    }
    function syncTitles(){
      for(const t of titles){
        const r=t.heading.getBoundingClientRect();
        t.visible=!t.owner.hidden&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
        startTitle(t);
      }
    }
    if("IntersectionObserver" in window){
      const observer=new IntersectionObserver(syncTitles);
      titles.forEach(t=>observer.observe(t.heading));
    }else window.addEventListener("scroll",syncTitles,{passive:true});
    document.addEventListener("visibilitychange",syncTitles);
    window.addEventListener("lifeafterlogic:route-change",()=>requestAnimationFrame(syncTitles));
    window.addEventListener("resize",syncTitles,{passive:true});
    syncTitles();
})();
