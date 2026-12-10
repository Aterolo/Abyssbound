(()=> {
'use strict';
const KEY='abyssbound-gear-v1';
const gearCatalog=[
 {id:'rustblade',name:'Rusted Blade',slot:'Weapon',attack:0,defense:0,cost:0,desc:'The dependable weapon every wanderer begins with.'},
 {id:'gravefang',name:'Gravefang',slot:'Weapon',attack:4,defense:0,cost:35,desc:'A chipped blade that bites into the dark.'},
 {id:'moonsteel',name:'Moonsteel Edge',slot:'Weapon',attack:7,defense:0,cost:90,desc:'A rare blade with a pale, cold shimmer.'},
 {id:'traveler',name:'Traveler Coat',slot:'Armor',attack:0,defense:0,cost:0,desc:'Light clothing. No damage reduction.'},
 {id:'cryptguard',name:'Cryptguard Mail',slot:'Armor',attack:0,defense:2,cost:55,desc:'Old grave-iron plates blunt incoming blows.'},
 {id:'wraithweave',name:'Wraithweave',slot:'Armor',attack:0,defense:3,cost:100,desc:'A spectral mantle that turns aside harm.'},\n {id:'gravekeeper',name:'Gravekeeper Cleaver',slot:'Weapon',attack:11,defense:0,cost:0,desc:'A boss-forged blade, awarded for defeating the Gravekeeper.'},\n {id:'abyssplate',name:'Abyssal Plate',slot:'Armor',attack:0,defense:5,cost:0,desc:'Armor tempered in the heart of the abyss.'}
];
let state={owned:['rustblade','traveler'],equipped:{Weapon:'rustblade',Armor:'traveler'}};
try{state={...state,...JSON.parse(localStorage.getItem(KEY)||'{}')};state.owned=Array.isArray(state.owned)?state.owned:['rustblade','traveler'];state.equipped={...{Weapon:'rustblade',Armor:'traveler'},...(state.equipped||{})}}catch{}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function save(){localStorage.setItem(KEY,JSON.stringify(state));const raw=JSON.parse(localStorage.getItem('abyssbound-save')||'{}');if(raw.player){raw.player.weapon=gearCatalog.find(g=>g.id===state.equipped.Weapon)?.name||'Rusted Blade';localStorage.setItem('abyssbound-save',JSON.stringify(raw))}}
function equipped(slot){return gearCatalog.find(g=>g.id===state.equipped[slot])||gearCatalog[0]}
window.AbyssGear={attackBonus:()=>equipped('Weapon').attack,defenseBonus:()=>equipped('Armor').defense,grantBossDrop:(floor)=>{const id=floor%10===0?'abyssplate':'gravekeeper';if(!state.owned.includes(id)){state.owned.push(id);const g=gearCatalog.find(x=>x.id===id);state.equipped[g.slot]=id;save();setTimeout(()=>alert('RARE BOSS DROP: '+g.name+' has been added and equipped!'),50)}else{const bonus=25+floor*3;if(window.AbyssPlayer)window.AbyssPlayer.gold+=bonus;const raw=JSON.parse(localStorage.getItem('abyssbound-save')||'{}');if(raw.player){raw.player.gold=(raw.player.gold||0)+bonus;localStorage.setItem('abyssbound-save',JSON.stringify(raw))}setTimeout(()=>alert('Duplicate boss relic converted into '+bonus+' shards.'),50)}}};
function wallet(){const raw=JSON.parse(localStorage.getItem('abyssbound-save')||'{}');return raw.player?.gold??25}
function setWallet(value){const raw=JSON.parse(localStorage.getItem('abyssbound-save')||'{}');raw.player=raw.player||{};raw.player.gold=value;if(window.AbyssPlayer)window.AbyssPlayer.gold=value;localStorage.setItem('abyssbound-save',JSON.stringify(raw));const el=$('gold');if(el)el.textContent=value}
function render(){
 const p=$('contentPage');if(!p||!p.closest('main')||$('gamePage').style.display!=='none')return;
 const owned=state.owned.map(id=>gearCatalog.find(g=>g.id===id)).filter(Boolean);
 p.innerHTML='<h2>ARMORY & INVENTORY</h2><p class="notice">Buy gear with shards, then equip it to change your combat stats. Gear and purchases save locally on this computer.</p>'+
 '<div class="gridcards" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:18px">'+
 ['Weapon','Armor'].map(slot=>{const g=equipped(slot);return '<div class="item"><strong>'+slot.toUpperCase()+' SLOT</strong><div style="color:#e7d4f8;font-size:24px;margin:8px 0">'+esc(g.name)+'</div><div class="gold">+'+g.attack+' ATK · '+g.defense+' DEF</div><p>'+esc(g.desc)+'</p></div>'}).join('')+
 '</div><div class="item" style="margin-bottom:16px"><strong>COMBAT ATTRIBUTES</strong><div class="statrow"><span>Base attack</span><span>12 + 3 per level</span></div><div class="statrow"><span>Weapon bonus</span><span class="gold">+'+equipped('Weapon').attack+'</span></div><div class="statrow"><span>Armor reduction</span><span class="gold">'+equipped('Armor').defense+' damage</span></div><div class="statrow"><span>Available shards</span><span class="gold">'+wallet()+'</span></div></div>'+
 '<h2>OWNED EQUIPMENT</h2><div class="gridcards">'+owned.map(g=>'<div class="item"><strong>'+esc(g.name)+'</strong><div class="tiny">'+g.slot+' · +'+g.attack+' ATK · '+g.defense+' DEF</div><p>'+esc(g.desc)+'</p><button data-equip="'+g.id+'" '+(state.equipped[g.slot]===g.id?'disabled':'')+'>'+(state.equipped[g.slot]===g.id?'EQUIPPED':'EQUIP')+'</button></div>').join('')+'</div>'+
 '<h2 style="margin-top:22px">ARMORY SHOP</h2><div class="gridcards">'+gearCatalog.filter(g=>!state.owned.includes(g.id)).map(g=>'<div class="item"><strong>'+esc(g.name)+'</strong><div class="tiny">'+g.slot+' · +'+g.attack+' ATK · '+g.defense+' DEF</div><p>'+esc(g.desc)+'</p><div class="gold">'+g.cost+' SHARDS</div><button data-buy="'+g.id+'" '+(wallet()<g.cost?'disabled':'')+'>PURCHASE</button></div>').join('')+'</div>'+
 '<p class="notice" style="margin-top:16px">Defeated creatures drop shards. Spend them here to improve your weapon and armor. Rare boss equipment and randomized gear drops are planned for a later update.</p>';
 p.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{const g=gearCatalog.find(x=>x.id===b.dataset.equip);if(!g)return;state.equipped[g.slot]=g.id;save();render()});
 p.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const g=gearCatalog.find(x=>x.id===b.dataset.buy);if(!g||state.owned.includes(g.id))return;const gold=wallet();if(gold<g.cost)return;setWallet(gold-g.cost);state.owned.push(g.id);state.equipped[g.slot]=g.id;save();render();});
}
document.addEventListener('click',e=>{const b=e.target.closest('.nav[data-page="inventory"]');if(b)setTimeout(render,0)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('overlay')?.style.display==='flex')return});
})();