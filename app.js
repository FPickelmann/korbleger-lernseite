'use strict';

const feature = [
  ['Schrittrhythmus in der Grundübung', 'grund-1.jpg', 'grund-5.jpg', 'Wie oft haben deine Schritte nach einem einzelnen Dribbling heute geklappt?', 'Letztes Dribbling bei links. Dann rechts – links. Links spiegelverkehrt.'],
  ['Schwungbein hochziehen', 'grund-2.jpg', 'grund-6.jpg', 'Wie oft hast du das Schwungknie beim Absprung hochgezogen?', 'Beim Absprung das angewinkelte Schwungbein hochziehen.'],
  ['Einhändig werfen', 'grund-3.jpg', 'grund-7.jpg', 'Wie oft hast du den Ball beim Korbleger einhändig abgeworfen?', 'Mit einer Hand abwerfen. Die andere Hand hilft beim Hochführen.'],
  ['Handgelenk abklappen', 'grund-3.jpg', 'grund-7.jpg', 'Wie oft hast du das Handgelenk beim Abwurf abgeklappt?', 'Den Wurfarm strecken und das Handgelenk bei der Ballabgabe abklappen.'],
  ['Über das Brett werfen', 'grund-4.jpg', 'grund-8.jpg', 'Wie oft hast du beim Korbleger das Brett genutzt?', 'Die obere Ecke des Zielrechtecks auf deiner Anlaufseite anvisieren.'],
  ['Ball abschirmen', 'dribbling-1.jpg', 'dribbling-4.jpg', 'Wie oft hast du den Ball beim Vorbeidribbeln mit deinem Körper geschützt?', 'Den Körper zwischen Gegenspieler und Ball bringen.'],
  ['Tempo wechseln', 'dribbling-3.jpg', 'dribbling-6.jpg', 'Wie oft hast du beim Vorbeidribbeln dein Tempo verändert?', 'Vor dem Gegenspieler langsamer werden und beim Vorbeiziehen beschleunigen.'],
  ['Schrittrhythmus aus dem Dribbling beibehalten', 'dribbling-2.jpg', 'dribbling-5.jpg', 'Wie oft hast du nach mehreren Dribblings die richtige Schrittfolge für den Korbleger beibehalten?', 'Nach dem letzten Dribbling den Ball aufnehmen und im geübten Rhythmus abschließen.']
];
const worked = ['Das hat heute noch nicht geklappt.','Das hat nur vereinzelt geklappt.','Das hat manchmal geklappt.','Das hat meistens geklappt.','Das hat fast jedes Mal geklappt.'];
const practice = ['Das möchte ich gerade gar nicht üben.','Das möchte ich nur kurz wiederholen.','Das möchte ich noch ein paarmal ausprobieren.','Dafür möchte ich mir noch Zeit zum Üben nehmen.','Das möchte ich nächste Stunde besonders gerne üben.'];
const materials = [
  ['Technikkarten','Korbleger aus dem Dribbling','▤', () => gallery([5,6,7])],
  ['Video','Korbleger aus dem Dribbling','▶', () => video('korbleger-aus-dem-dribbling.mp4')],
  ['Technikkarten und Bildreihe','Druckwurfkorbleger','▤', () => gallery([0,1,2,3,4],true)],
  ['Video','NBA mit Technikmerkmalen','▶', () => video('nba-korbleger.mp4')],
  ['Vorteile','Warum lohnt sich der Korbleger?','◉', () => '<figure class="overview"><img src="assets/vorteile.jpg" alt="Vorteile des Korblegers aus dem Unterricht"></figure>']
];
const storageKey='korbleger-self-check-v1';
const empty=()=>feature.map(()=>({worked:null,practice:null}));
function valid(n){return Number.isInteger(n)&&n>=1&&n<=5;}
function restore(){
  try{
    const parsed=JSON.parse(localStorage.getItem(storageKey));
    if(parsed && Array.isArray(parsed.ratings) && parsed.ratings.length===feature.length){
      return {hand:parsed.hand==='links'?'links':'rechts',ratings:parsed.ratings.map(item=>({worked:valid(item?.worked)?item.worked:null,practice:valid(item?.practice)?item.practice:null}))};
    }
  }catch{}
  return {hand:'rechts',ratings:empty()};
}
const state=restore();
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{}}
let current=state.ratings.findIndex(item=>!valid(item.worked)||!valid(item.practice));
if(current<0) current=feature.length;
const form=document.querySelector('#rating'), status=document.querySelector('#status'), viewer=document.querySelector('#viewer');
const body=document.querySelector('#viewer-body');
function imageFor(item){return state.hand==='links'?item[2]:item[1];}
function gallery(indices,overview=false){
  return (overview?'<figure class="overview"><img src="assets/bewegungsreihe.jpg" alt="Fünf Phasen des Druckwurfkorblegers von rechts"><figcaption>Bewegungsreihe von rechts. Von links führst du die Bewegung spiegelverkehrt aus.</figcaption></figure>':'')+
    `<div class="gallery">${indices.map(i=>{const f=feature[i];return `<figure><img src="assets/${imageFor(f)}" alt="${f[0]}"><figcaption><strong>${f[0]}</strong>${f[4]}</figcaption></figure>`;}).join('')}</div>`;
}
function video(name){return `<video controls playsinline preload="metadata" src="assets/${name}">Dein Browser kann das Video nicht anzeigen.</video><p class="video-status" aria-live="polite"></p>`;}
let nbaDownload;
function loadNbaParts(player){
  const feedback=player.nextElementSibling;
  player.addEventListener('error',async()=>{
    feedback.textContent='Der markierte NBA-Clip wird geladen …';
    try{
      nbaDownload ??= Promise.all(['a','b','c'].map(async part=>{
        const response=await fetch(`assets/nba-teil-${part}.bin`);
        if(!response.ok)throw new Error('Clip-Datei fehlt');
        return response.arrayBuffer();
      })).then(parts=>URL.createObjectURL(new Blob(parts,{type:'video/mp4'})));
      const url=await nbaDownload;
      if(player.isConnected){
        player.src=url;
        feedback.textContent='';
      }
    }catch{
      nbaDownload=undefined;
      feedback.textContent='Der Clip konnte nicht geladen werden. Öffne das Video erneut, um es noch einmal zu probieren.';
    }
  },{once:true});
}
document.querySelector('#tiles').innerHTML=materials.map(([kind,title,icon],i)=>`<button type="button" class="tile" data-material="${i}"><span aria-hidden="true">${icon}</span><div><small>${kind}</small>${title}</div></button>`).join('');
document.querySelector('#tiles').addEventListener('click',event=>{
  const button=event.target.closest('button[data-material]');
  if(!button)return;
  const item=materials[Number(button.dataset.material)];
  document.querySelector('#viewer-title').textContent=item[1];
  body.innerHTML=item[3]();
  const nba=body.querySelector('video[src$="nba-korbleger.mp4"]');
  if(nba)loadNbaParts(nba);
  viewer.showModal();
});
viewer.addEventListener('close',()=>{body.querySelector('video')?.pause();body.replaceChildren();});
for(const input of document.querySelectorAll('#hand input')){
  input.checked=input.value===state.hand;
  input.addEventListener('change',()=>{state.hand=input.value;persist();render();});
}
function scale(key,legend,labels){
 return `<fieldset class="scale"><legend>${legend}</legend>${labels.map((label,i)=>`<label><input type="radio" name="${key}" value="${i+1}" ${state.ratings[current][key]===i+1?'checked':''} required><b>${i+1}</b><span>${label}</span></label>`).join('')}</fieldset>`;
}
function render(focus=false){
  if(current>=feature.length){
    const max=Math.max(...state.ratings.map(item=>item.practice));
    const priorities=feature.filter((_,i)=>state.ratings[i].practice===max).map(item=>item[0]);
    form.innerHTML=`<h3 tabindex="-1">Deine Übersicht</h3><div class="results"><table><thead><tr><th scope="col">Merkmal</th><th scope="col">Geklappt</th><th scope="col">Weiter üben</th></tr></thead><tbody>${feature.map((item,i)=>`<tr><th scope="row">${item[0]}</th><td>${state.ratings[i].worked}</td><td>${state.ratings[i].practice}</td></tr>`).join('')}</tbody></table></div><p><strong>Dein Übungswunsch</strong></p><p>${max>=3?priorities.join(' · '):'Für die nächste Stunde hast du gerade keinen konkreten Übungswunsch ausgewählt.'}</p><p>Deine Einschätzung bleibt vorerst in diesem Browser. Zeige die Übersicht bei Bedarf in der nächsten Sportstunde.</p><button class="secondary" type="button" data-go="0">Antworten bearbeiten</button>`;
  }else{
    const item=feature[current];
    form.innerHTML=`<p class="step"><progress aria-label="Fortschritt" value="${current+1}" max="${feature.length}"></progress> Merkmal ${current+1} von ${feature.length}</p><h3 tabindex="-1">${item[0]}</h3><div class="exercise"><img src="assets/${imageFor(item)}" alt="${item[0]}"><div>${scale('worked',item[3],worked)}${scale('practice','Wie sehr möchtest du das noch üben?',practice)}</div></div><div class="actions"><button type="button" class="secondary" data-go="${current-1}" ${current===0?'disabled':''}>Zurück</button><button type="submit" class="button">${current===feature.length-1?'Zur Übersicht':'Weiter'}</button></div>`;
  }
  if(focus) form.querySelector('h3')?.focus();
}
form.addEventListener('change',event=>{
  const field=event.target;
  if(current<feature.length && ['worked','practice'].includes(field.name)&&valid(Number(field.value))){
    state.ratings[current][field.name]=Number(field.value);persist();status.textContent='';
  }
});
form.addEventListener('submit',event=>{
  event.preventDefault();
  if(current<feature.length && valid(state.ratings[current].worked)&&valid(state.ratings[current].practice)){ current++;render(true);}
});
form.addEventListener('click',event=>{
  const button=event.target.closest('button[data-go]');
  if(button && !button.disabled){current=Number(button.dataset.go);render(true);}
});
render();
