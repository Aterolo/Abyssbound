(()=> {
'use strict';
const KEY='abyssbound-cosmetics-v1';
const defaults={hairStyle:'Long',hair:'#9c73c7',skin:'#d49b76',eyes:'#d9e9ff',outfit:'Abyss Tunic',outfitColor:'#60406f',accessory:'None',title:'The Hollowbound'};
let state={...defaults};
try{state={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const styles=['Short','Long','Spiked','Hooded'];
const outfits=['Abyss Tunic','Rogue Leather','Royal Guard','Wanderer'];
const accessories=['None','Moon Pendant','Crown','Horns','Halo'];
const titleRewards=['The Gravebreaker','Wraithbane','Abyss Conqueror'];\nconst unlockedTitles=()=>{try{return JSON.parse(localStorage.getItem('abyssbound-titles-v1')||'[]')}catch{return []}};\nconst titles=['The Hollowbound','Dungeoneer','Wraith Hunter','Abyss Walker',...unlockedTitles()];\nwindow.AbyssCosmetics={unlockBossReward:(floor)=>{const title=floor>=10?'Abyss Conqueror':floor>=5?'The Gravebreaker':null;if(!title)return;const unlocked=unlockedTitles();if(!unlocked.includes(title)){unlocked.push(title);localStorage.setItem('abyssbound-titles-v1',JSON.stringify(unlocked));setTimeout(()=>alert('TITLE UNLOCKED: '+title+' — equip it in Character Forge!'),80)}}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){localStorage.setItem(KEY,JSON.stringify(state));const old=JSON.parse(localStorage.getItem('abyssbound-save')||'{}');if(old.player){old.player.hair=state.hair;old.player.skin=state.skin;localStorage.setItem('abyssbound-save',JSON.stringify(old))}}
function select(label,id,values,value){return '<label style="display:block;color:#b9a9c7;margin:8px 0">'+label+'<select id="'+id+'" style="display:block;width:100%;margin-top:4px;padding:8px;background:#100d18;color:#eee;border:1px solid #49365d">'+values.map(v=>'<option '+(v===value?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}
function preview(){
const c=$('heroPreview');if(!c)return;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,c.width,c.height);
x.fillStyle='#100d18';x.fillRect(0,0,c.width,c.height);
for(let i=0;i<7;i++){x.fillStyle='#21172c';x.fillRect(15+i*28,20,2,150)}
x.fillStyle='#39264b';x.fillRect(65,145,110,12);
x.fillStyle=state.outfitColor;x.fillRect(83,83,74,72);x.fillRect(70,92,20,56);x.fillRect(150,92,20,56);
x.fillStyle='#282033';x.fillRect(90,150,24,35);x.fillRect(128,150,24,35);
x.fillStyle=state.skin;x.fillRect(92,37,56,51);x.fillRect(103,77,34,13);
x.fillStyle=state.hair;
if(state.hairStyle==='Hooded'){x.fillRect(84,27,72,56);x.fillRect(91,25,58,18)}
else if(state.hairStyle==='Spiked'){x.fillRect(91,18,12,22);x.fillRect(107,10,12,30);x.fillRect(123,16,12,24);x.fillRect(139,23,12,18)}
else if(state.hairStyle==='Short'){x.fillRect(89,25,62,18);x.fillRect(89,34,10,20)}
else{x.fillRect(88,23,64,28);x.fillRect(85,40,13,62);x.fillRect(143,40,13,62)}
x.fillStyle=state.eyes;x.fillRect(103,56,9,5);x.fillRect(130,56,9,5);
x.fillStyle='#30243d';x.fillRect(114,72,12,3);
if(state.accessory==='Moon Pendant'){x.fillStyle='#e4bd72';x.fillRect(115,104,10,15);x.fillRect(119,100,3,4)}
if(state.accessory==='Crown'){x.fillStyle='#e4bd72';x.fillRect(95,16,50,8);x.fillRect(98,7,8,12);x.fillRect(115,3,8,16);x.fillRect(133,7,8,12)}
if(state.accessory==='Horns'){x.fillStyle='#d8c3e8';x.fillRect(83,12,8,24);x.fillRect(151,12,8,24)}
if(state.accessory==='Halo'){x.strokeStyle='#e4bd72';x.lineWidth=4;x.beginPath();x.ellipse(120,18,38,9,0,0,Math.PI*2);x.stroke()}
x.fillStyle='#e4bd72';x.font='13px monospace';x.textAlign='center';x.fillText(state.title,120,207);
}
function render(){
const p=$('contentPage');if(!p||!p.querySelector('#saveChar'))return;
p.innerHTML='<h2>CHARACTER FORGE</h2><p class="notice">Build your wanderer. Changes are saved in this browser on this computer.</p><div style="display:grid;grid-template-columns:250px 1fr;gap:22px;align-items:start"><div class="item" style="text-align:center"><canvas id="heroPreview" width="240" height="220" style="width:100%;image-rendering:pixelated;border:1px solid #49365d"></canvas><strong id="previewName">'+esc((JSON.parse(localStorage.getItem('abyssbound-save')||'{}').player||{}).name||'Nameless')+'</strong><div class="tiny">CHARACTER PREVIEW</div></div><div class="gridcards" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="item"><strong>HAIR STYLE</strong>'+select('Style','hairStyle',styles,state.hairStyle)+'</div><div class="item"><strong>HAIR COLOR</strong><input id="hair" type="color" value="'+state.hair+'" style="width:100%;height:42px"></div><div class="item"><strong>SKIN TONE</strong><input id="skin" type="color" value="'+state.skin+'" style="width:100%;height:42px"></div><div class="item"><strong>EYE COLOR</strong><input id="eyes" type="color" value="'+state.eyes+'" style="width:100%;height:42px"></div><div class="item"><strong>OUTFIT</strong>'+select('Armor / clothing','outfit',outfits,state.outfit)+'</div><div class="item"><strong>OUTFIT COLOR</strong><input id="outfitColor" type="color" value="'+state.outfitColor+'" style="width:100%;height:42px"></div><div class="item"><strong>ACCESSORY</strong>'+select('Accessory','accessory',accessories,state.accessory)+'</div><div class="item"><strong>TITLE</strong>'+select('Display title','title',titles,state.title)+'</div></div></div><p style="margin-top:18px"><button id="saveForge">SAVE CHARACTER</button> <button id="resetForge">RESET LOOK</button></p><p class="notice">Your chosen look is saved locally. This is a visual customization layer; armor stats, unlock drops, and syncing the look to other players will be added with equipment and online services.</p>';
['hairStyle','outfit','accessory','title'].forEach(id=>$(id).addEventListener('change',e=>{state[id]=e.target.value;if(id==='outfit'){const palettes={'Abyss Tunic':'#60406f','Rogue Leather':'#76503d','Royal Guard':'#a18b45','Wanderer':'#536b65'};state.outfitColor=palettes[state.outfit];$('outfitColor').value=state.outfitColor}preview()}));
['hair','skin','eyes','outfitColor'].forEach(id=>$(id).addEventListener('input',e=>{state[id]=e.target.value;preview()}));
$('saveForge').onclick=()=>{save();const old=JSON.parse(localStorage.getItem('abyssbound-save')||'{}');if(old.player){old.player.hair=state.hair;old.player.skin=state.skin;localStorage.setItem('abyssbound-save',JSON.stringify(old))}preview();alert('Character appearance saved on this computer.')};
$('resetForge').onclick=()=>{state={...defaults};render()};
preview();
}
document.addEventListener('click',e=>{const b=e.target.closest('.nav[data-page="character"]');if(b)setTimeout(render,0)});
})();