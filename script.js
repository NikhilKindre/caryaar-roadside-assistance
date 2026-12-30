// Demo data only. All names, numbers and plates are invented.
const job={id:"CY-DEMO-01",eta:12,lateEta:25,updated:2,driver:{en:"Pritam",hi:"प्रीतम"},plate:"MH 00 XX 4812",total:1450,paid:false};

const T={
en:{job:"Job",steps:["Partner assigned","On the way","Reached you","Job done"],info:["A driver has accepted your job","Your truck is travelling to you","The driver is at your location","Roadside help is complete"],progress:"Job progress",done:"Done",now:"Now",next:"Next",
partner:"Your roadside partner",truck:"Flatbed tow truck",plate:"Vehicle number",total:"Total cost",paid:"Paid",due:"To be paid",
updated:n=>`Updated ${n} min ago`,mins:n=>`${n} min`,arrive:"Arrives in about",
call:"Call driver",view:"View driver details",support:"Call CarYaar support",payNow:"Pay now",retry:"Try again",help:"Need help? Call support",
late:"Running late",was:n=>`First estimate was ${n} min`,newEta:"New estimate",
off:"No connection. This may be outdated.",last:"Last known estimate",
demoCall:"Demo only. No call was made.",demoPay:"Demo only. No money was taken.",back:"Demo: connection restored.",
fees:"Fees paid",thanks:"Thank you!",close:"Close",fresh:"Updated just now",checking:"Checking…",searching:"Still looking for a partner",receipt:"View receipt",receiptMsg:"Demo receipt: no real payment was made.",
review:"Reviewer controls (demo)",
h:{assigned:"Partner assigned",way:"Help is on the way",reached:"Your driver has reached",done:"Job done",search:"Finding a partner for you",late:"Your truck is late"},
sub:{assigned:"Your driver is getting ready.",reached:"Look for the truck with this number.",done:"Your roadside job is complete.",search:"Please stay somewhere safe. No driver assigned yet."},
s:{assigned:"Assigned",way:"On the way",reached:"Reached",done:"Done",search:"Searching",late:"Truck late",offline:"Connection lost"}},
hi:{job:"बुकिंग",steps:["पार्टनर तय हुआ","रास्ते में","आपके पास पहुँचा","काम पूरा"],info:["ड्राइवर ने आपका काम ले लिया है","ट्रक आपकी तरफ़ आ रहा है","ड्राइवर आपके पास है","रोडसाइड मदद पूरी हो गई"],progress:"काम की स्थिति",done:"हो गया",now:"अभी",next:"आगे",
partner:"आपका रोडसाइड पार्टनर",truck:"फ्लैटबेड टो ट्रक",plate:"गाड़ी नंबर",total:"कुल खर्च",paid:"भुगतान हो गया",due:"भुगतान बाकी",
updated:n=>`${n} मिनट पहले अपडेट`,mins:n=>`${n} मिनट`,arrive:"लगभग इतने समय में पहुँचेगा",
call:"ड्राइवर को कॉल करें",view:"ड्राइवर की जानकारी देखें",support:"CarYaar सहायता को कॉल करें",payNow:"अभी भुगतान करें",retry:"फिर कोशिश करें",help:"मदद चाहिए? सहायता को कॉल करें",
late:"देरी हो रही है",was:n=>`पहला अनुमान ${n} मिनट था`,newEta:"नया अनुमान",
off:"इंटरनेट नहीं है। जानकारी पुरानी हो सकती है।",last:"आख़िरी उपलब्ध अनुमान",
demoCall:"सिर्फ़ डेमो। कोई कॉल नहीं हुई।",demoPay:"सिर्फ़ डेमो। कोई पैसा नहीं कटा।",back:"डेमो: इंटरनेट वापस आ गया।",
fees:"फीस जमा हो गई",thanks:"धन्यवाद!",close:"बंद करें",fresh:"अभी अपडेट हुआ",checking:"जाँच हो रही है…",searching:"पार्टनर की खोज जारी है",receipt:"रसीद देखें",receiptMsg:"डेमो रसीद: कोई असली भुगतान नहीं हुआ।",
review:"रिव्यूअर कंट्रोल (डेमो)",
h:{assigned:"पार्टनर तय हो गया",way:"मदद रास्ते में है",reached:"ड्राइवर पहुँच गया है",done:"काम पूरा हुआ",search:"आपके लिए पार्टनर खोज रहे हैं",late:"ट्रक को देरी हो रही है"},
sub:{assigned:"ड्राइवर निकलने की तैयारी में है।",reached:"इस नंबर वाला ट्रक देखें।",done:"आपका रोडसाइड काम पूरा हो गया।",search:"सुरक्षित जगह पर रहें। अभी ड्राइवर तय नहीं हुआ।"},
s:{assigned:"तय हुआ",way:"रास्ते में",reached:"पहुँचा",done:"पूरा",search:"खोज जारी",late:"ट्रक लेट",offline:"कनेक्शन नहीं"}}};

const STEP={search:-1,assigned:0,way:1,reached:2,done:3,late:1};
let state="way",last="way",lang="en",shown=null,thanked=false;
const $=id=>document.getElementById(id);

function render(){
  const t=T[lang],off=state==="offline",v=off?last:state;
  document.documentElement.lang=lang;
  $("job").textContent=`${t.job} ${job.id}`;

  let h=off?`<div class="banner off">⚠ ${t.off}</div>`:"";
  if(v==="late")h+=`<div class="banner late">⏱ ${t.late}</div>`;
  h+=`<h1>${t.h[v]}</h1>`;
  if(v==="way"||v==="late"){
    const n=v==="late"?job.lateEta:job.eta;
    h+=`<p class="mute">${off?t.last:v==="late"?t.newEta:t.arrive}</p><p class="eta${off?" old":""}" data-n="${n}">${t.mins(n)}</p>`;
    if(v==="late")h+=`<p class="mute">${t.was(job.eta)}</p>`;
  }else if(t.sub[v])h+=`<p>${t.sub[v]}</p>`;
  if(v==="search"&&!off)h+=`<div class="loader" role="img" aria-label="${t.searching}"><i></i></div>`;
  h+=`<p class="mute">${off?t.updated(job.updated+5):job.updated?t.updated(job.updated):t.fresh}</p>`;

  // one primary action per state
  const [act,label]=off?["retry",t.retry]
    :v==="search"?["call",t.support]
    :v==="assigned"?["view",t.view]
    :v==="done"&&!job.paid?["pay",`${t.payNow} ₹${job.total.toLocaleString("en-IN")}`]
    :v==="done"?["receipt",t.receipt]
    :["call",t.call];
  h+=`<button class="main" data-act="${act}">${label}</button>`;
  if(v!=="search")h+=`<button class="link" data-act="call">${t.help}</button>`;
  const oldEta=etaNow;
  put("hero",h);
  countEta(oldEta);

  $("driver").hidden=v==="search";
  put("driver",`<h2>${t.partner}</h2><p><strong>${job.driver[lang]}</strong>, ${t.truck}</p><div class="mute">${t.plate}</div><div class="plate">${job.plate}</div>`,v==="search");

  const cur=STEP[v];
  const list=`<h2>${t.progress}</h2><ol>`+t.steps.map((name,i)=>{
    const done=i<cur||(i===cur&&v==="done"),now=i===cur&&!done;
    const move=cur===shown?"":now?" grow":i===shown?" shrink":"";
    return `<li class="${done?"done":now?"now":""}${move}"${now?' aria-current="step"':""}><b>${done?"✓":i+1}</b><span>${name}<em>${t.info[i]}</em></span>${i===3&&done&&!thanked?`<button data-act="thumb">👍 ${t.done}</button>`:`<small>${done?t.done:now?t.now:t.next}</small>`}</li>`;
  }).join("")+"</ol>";
  put("steps",list,list.replace(/ (grow|shrink)/g,""));
  shown=cur;

  put("pay",`<div class="row"><div><div class="mute">${t.total}</div><h2>₹${job.total.toLocaleString("en-IN")}</h2></div><strong>${job.paid?"✓ "+t.paid:t.due}</strong></div>`,"");

  $("rt").textContent=t.review;
  $("review").innerHTML=Object.entries(t.s).map(([k,n])=>`<button data-state="${k}" aria-pressed="${k===state}">${n}</button>`).join("");
  document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lang===lang));
}

const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

// Updates a card and fades it in only if its content really changed
const seen={};
function put(id,html,key=html){
  const el=$(id),k=id==="steps"?key:html+key;
  if(seen[id]===k)return;
  el.innerHTML=html;
  if(id in seen){el.classList.remove("enter");void el.offsetWidth;el.classList.add("enter")}
  seen[id]=k;
}

// Counts the ETA from the old number to the new one
let etaNow=null;
function countEta(old){
  const el=document.querySelector(".eta");
  etaNow=el?+el.dataset.n:null;
  if(!el||old===null||old===etaNow||calm())return;
  const to=etaNow;let start;
  el.textContent=T[lang].mins(old);
  requestAnimationFrame(function step(now){
    start??=now;
    const p=Math.min((now-start)/350,1);
    el.textContent=T[lang].mins(Math.round(old+(to-old)*p));
    if(p<1)requestAnimationFrame(step);
  });
}

const behavior=()=>calm()?"auto":"smooth";

// Brings a card into view (only if needed) and outlines it briefly
function focusCard(id){
  const el=$(id);
  el.scrollIntoView({block:"nearest",behavior:behavior()});
  el.classList.add("spot");
  setTimeout(()=>el.classList.remove("spot"),1200);
}

let wait;
let timer;
function say(text,type=""){$("msg").className=type;$("msg").textContent=text;clearTimeout(timer);timer=setTimeout(()=>$("msg").textContent="",2500)}

document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  const d=b.dataset;
  if(d.lang){lang=d.lang;render()}
  else if(d.state){
    if(d.state==="offline"){if(state!=="offline")last=state}
    clearTimeout(wait);state=d.state;job.paid=thanked=false;job.updated=2;$("msg").textContent="";render();
    scrollTo({top:0,behavior:behavior()});
  }
  else if(d.act==="retry"){
    b.disabled=true;b.classList.add("busy");b.textContent=T[lang].checking;
    wait=setTimeout(()=>{state=last;job.updated=0;render();say(T[lang].back)},900);
  }
  else if(d.act==="view")focusCard("driver");
  else if(d.act==="thumb"){
    thanked=true;render();
    const t=T[lang];
    $("popup").innerHTML=`<form method="dialog"><div>👍</div><h2>${t.thanks}</h2><p>${t.sub.done}</p><button class="main">${t.close}</button></form>`;
    $("popup").showModal();
  }
  else if(d.act==="pay"){
    job.paid=true;render();
    focusCard("pay");
    say(`✓ ${T[lang].fees}: ₹${job.total.toLocaleString("en-IN")}\n${T[lang].demoPay}`,"ok");
  }
  else say(T[lang][d.act==="receipt"?"receiptMsg":"demoCall"]);
});
render();
