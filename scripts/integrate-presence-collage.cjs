const fs=require('node:fs');
const names=JSON.parse(fs.readFileSync('/tmp/presence-stills/selected.json','utf8'));
const titles={'flock':'Flock','critical-mass':'Critical Mass','unbound':'Unbound','nobody-lives-forever':'Nobody Lives Forever','soft-contact':'Soft Contact','chromatic-reef':'Chromatic Reef','pressure-field':'Pressure Field'};
const markup=names.map(n=>'<figure><button type="button" data-still aria-label="View '+titles[n]+' in fullscreen"><img src="/test/media/aiming-to-present/'+n+'.webp" width="1600" height="800" loading="lazy" decoding="async" alt="'+titles[n]+' — captured artwork"></button></figure>').join('\n');
for(const f of ['scripts/site-template.html','experiments/aiming-to-be-present.html','experiments/aiming-to-be-present/index.html']){
 let s=fs.readFileSync(f,'utf8');if(!s.includes('<!-- PRESENCE_COLLAGE -->'))throw Error('Missing gallery marker '+f);
 fs.writeFileSync(f,s.replace('<!-- PRESENCE_COLLAGE -->',markup));
}
