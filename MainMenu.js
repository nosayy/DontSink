(()=> {
const lobby=document.getElementById("lobby");
const css=document.createElement("style");css.textContent=`
#lobby{background:radial-gradient(ellipse at 75% 15%,#557a8b55,transparent 45%),linear-gradient(155deg,#07141e 15%,#173b4c 65%,#071923)!important;display:flex!important;flex-direction:column;justify-content:center;align-items:center;isolation:isolate;overflow:auto!important}
#lobby[style*="display: none"],#lobby[style*="display:none"]{display:none!important}
#lobby::before{content:"";position:absolute;inset:50% -30% -40%;background:repeating-linear-gradient(175deg,transparent 0 24px,#83c9d322 25px 27px,transparent 29px 48px),linear-gradient(#16475b,#06151f);transform:perspective(350px) rotateX(38deg);animation:menuSea 7s ease-in-out infinite alternate;z-index:-1;pointer-events:none}
@keyframes menuSea{to{transform:perspective(350px) rotateX(42deg) translateY(18px)}}
#lobby .ds-brand{font:900 clamp(38px,9vw,100px)/.95 system-ui;letter-spacing:-.07em!important;color:#e4f4f4!important;transform:perspective(700px) rotateX(12deg) rotateY(-7deg);text-shadow:0 1px #91b5bd,0 2px #789da8,0 3px #567986,0 4px #385764,0 5px #25414e,0 7px #102e3a,0 12px 18px #000; margin:0 0 10px!important}
#lobby .ds-sub{font:700 10px system-ui;letter-spacing:.23em;color:#a6c8d2;margin-bottom:12px}
#lobby .ds-panel{display:grid;gap:7px;width:min(340px,88vw);padding:12px;background:#061722b8;border:1px solid #8cc4d144;border-radius:4px;box-shadow:0 16px 40px #0005;text-align:left}
#lobby .ds-panel[hidden]{display:none!important}
#lobby .ds-panel button{height:42px;text-align:left;padding:0 14px;font:700 14px system-ui;border-radius:3px;background:linear-gradient(100deg,#244957,#112c39);border:1px solid #83b3c044}
#lobby .ds-panel button:disabled{opacity:.42}
#lobby .ds-panel button:active{background:#386b79}
#lobby .ds-panel select,#lobby .ds-panel input{width:100%;min-height:36px;background:#102d39;color:#fff;border:1px solid #557c88;font:14px system-ui}
#lobby .ds-panel label,#lobby .ds-note{font:12px system-ui;color:#b5cdd5}
#lobby #status{font-size:12px;color:#ffcf80;max-width:90vw}
@media(max-height:460px){#lobby{justify-content:flex-start;padding:10px!important}#lobby .ds-brand{font-size:38px!important;margin:0!important}#lobby .ds-sub{margin:0 0 4px}#lobby .ds-panel{gap:4px;padding:7px}#lobby .ds-panel button{height:32px;font-size:12px}}
@media(prefers-reduced-motion:reduce){#lobby::before{animation:none}}
`;document.head.append(css);
const title=lobby.querySelector("h1");title.className="ds-brand";title.textContent="DON’T SINK!";title.nextElementSibling.className="ds-sub";
const by=id=>document.getElementById(id);
const panel=(name)=>{const p=document.createElement("section");p.className="ds-panel";p.dataset.page=name;lobby.append(p);return p};
const home=panel("home"),solo=panel("solo"),multi=panel("multi"),settings=panel("settings");
const show=name=>{for(const p of [home,solo,multi,settings])p.hidden=p.dataset.page!==name};
const button=(p,label,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;p.append(b);return b};
const move=(p,id)=>p.append(by(id));
const label=(p,id)=>{const l=lobby.querySelector('label[for="'+id+'"]');if(l)p.append(l);move(p,id)};
button(home,"01  NOVÁ HRA",()=>show("solo"));
const resume=button(home,"02  POKRAČOVAŤ",()=>window.dispatchEvent(new Event("ds:resume-solo")));resume.disabled=true;import("./storage/solo-save.js?v=rescue73").then(({readSoloSave})=>{resume.disabled=!readSoloSave();resume.title=resume.disabled?"Žiadna uložená plavba":"Obnoviť poslednú sólo plavbu"}).catch(()=>{resume.title="Úložisko nedostupné"});
button(home,"03  HRA PRE VIAC HRÁČOV",()=>show("multi"));
let lastCode="";try{lastCode=localStorage.getItem("ds.lastGuestCode")||""}catch{}
const reconnect=button(home,"04  POKRAČOVAŤ V CO-OP",()=>{show("multi");by("code").value=lastCode;by("join").click()});reconnect.disabled=!/^[A-Z2-9]{6}$/.test(lastCode);button(multi,"Zabudnúť starý svet / odpojiť",()=>{try{localStorage.removeItem("ds.lastGuestCode")}catch{}lastCode="";reconnect.disabled=true;by("code").value="";by("leaveCoop").click();});
button(home,"05  NASTAVENIA",()=>show("settings"));
label(solo,"difficulty");move(solo,"scenario");move(solo,"solo");move(solo,"training");button(solo,"‹ SPÄŤ",()=>show("home"));
button(multi,"Nastaviť scenár a náročnosť",()=>show("solo"));move(multi,"host");const savedWorlds=document.createElement("select");savedWorlds.setAttribute("aria-label","Uložené CO-OP svety");multi.append(savedWorlds);const resumeWorld=button(multi,"Obnoviť uložený svet",()=>window.dispatchEvent(new CustomEvent("ds:resume-coop",{detail:savedWorlds.value})));resumeWorld.disabled=true;import("./storage/coop-save.js?v=coop67").then(({listCoopWorlds})=>{for(const world of listCoopWorlds()){const opt=document.createElement("option");opt.value=world.code;opt.textContent=world.code+" • "+Math.floor(world.state.elapsed/60)+" min • "+new Date(world.savedAt).toLocaleDateString("sk-SK");savedWorlds.append(opt);}resumeWorld.disabled=!savedWorlds.options.length;if(resumeWorld.disabled){const opt=document.createElement("option");opt.textContent="Žiadne uložené svety";savedWorlds.append(opt);}}).catch(()=>{resumeWorld.disabled=true});move(multi,"code");move(multi,"join");move(multi,"leaveCoop");button(multi,"‹ SPÄŤ",()=>show("home"));
by("join").addEventListener("click",()=>{const code=by("code").value.trim().toUpperCase();if(/^[A-Z2-9]{6}$/.test(code)){lastCode=code;try{localStorage.setItem("ds.lastGuestCode",code)}catch{}reconnect.disabled=false}});
label(settings,"controlMode");label(settings,"controlSize");label(settings,"controlHand");label(settings,"controlOpacity");label(settings,"graphics");move(settings,"help");move(settings,"guide");move(settings,"records");button(settings,"‹ SPÄŤ",()=>show("home"));
lobby.append(by("status"));show("home");
})();