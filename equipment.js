(()=> {
'use strict';
const KEY='abyssbound-gear-v2';
const catalog=[
{id:'rustblade',name:'Rusted Blade',slot:'Weapon',attack:0,defense:0,cost:0,rarity:'Common',desc:'The dependable weapon every wanderer begins with.'},
{id:'gravefang',name:'Gravefang',slot:'Weapon',attack:4,defense:0,cost:35,rarity:'Uncommon',desc:'A chipped blade that bites into the dark.'},
{id:'moonsteel',name:'Moonsteel Edge',slot:'Weapon',attack:7,defense:0,cost:90,rarity:'Rare',desc:'A rare blade with a pale, cold shimmer.'},
{id:'traveler',name:'Traveler Coat',slot:'Armor',attack:0,defense:0,cost:0,rarity:'Common',desc:'Light clothing. No damage reduction.'},
{id:'cryptguard',name:'Cryptguard Mail',slot:'Armor',attack:0,defense:2,cost:55,rarity:'Uncommon',desc:'Old grave-iron plates blunt incoming blows.'},
{id:'wraithweave',name:'Wraithweave',slot:'Armor',attack:0,defense:3,cost:100,rarity:'Rare',desc:'A spectral mantle that turns aside harm.'},
{id:'gravekeeper',name:'Gravekeeper Cleaver',slot:'Weapon',attack:11,defense:0,cost:0,rarity:'Epic',desc:'A boss-forged blade, awarded for defeating the Gravekeeper.'},
{id:'abyssplate',name:'Abyssal Plate',slot:'Armor',attack:0,defense:5,cost:0,rarity:'Epic',desc:'Armor tempered in the heart of the abyss.'}
];
const pools=[
{name:'Cryptbite',slot:'Weapon',rarity:'Common',min:1,max:3},
{name:'Gravefang',slot:'Weapon',rarity:'Uncommon',min:3,max:5},
{name:'Moonshard',slot:'Weapon',rarity:'Rare',min:6,max:8},
{name:'Dreadcleaver',slot:'Weapon',rarity:'Epic',min:9,max:12},
{name:'Boneweave',slot:'Armor',rarity:'Common',min:1,max:1},
{name:'Cryptguard',slot:'Armor',rarity:'Uncommon',min:2,max:3},
{name:'Wraithweave',slot:'Armor',rarity:'Rare',min:3,max:4},
{name:'Abyssplate',slot:'Armor',rarity:'Epic',min:4,max:6}
];
let state={owned:['rustblade','traveler'],equipped:{Weapon:'rustblade',Armor:'traveler'},drops:[]};
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');state={...state,...s};state.owned=Array.isArray(state.owned)?state.owned:['rustblade','traveler'];state.drops=Array.isArray(state.drops)?state.drops:[];state.equipped={Weapon:'rustblade',Armor:'traveler',...(state.equipped||{})}}catch{}
const $=id=>document.getElementById(id), rarityColor={Common:'#b9b2c4',Uncommon:'#79c99a',Rare:'#72a9ed',Epic:'#c58aff',Legendary:'#f0bd65'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function find(id){return state.drops.find(x=>x.uid===id)||catalog.find(x=>x.id===id)}
function equipped(slot){return find(state.equipped[slot])||catalog[slot==='Weapon'?0:3]}
function save(){localStorage.setItem(KEY,JSON.stringify(state));const raw=JSON.parse(localStorage.getItem('abyssbound-save')||'{}');if(raw.player){raw.player.weapon=equipped('Weapon').name;localStorage.setItem('abyssbound-save',JSON.stringify(raw))}}
function rollDrop(floor,boss=false){
 let chance=Math.random();if(!boss&&chance>(floor>=8?.30:.20))return null;
 let rarityRoll=Math.random(),rarity= boss?'Epic':rarityRoll<.58?'Common':rarityRoll<.86?'Uncommon':rarityRoll<.97?'Rare':'Epic';
 if(floor>=5&&Math.random()<Math.min(.28,floor*.012))rarity='Rare';
 if(floor>=10&&Math.random()<.10)rarity='Epic';
 const candidates=pools.filter(p=>p.rarity===rarity),p=candidates[Math.floor(Math.random()*candidates.length)];
 const stat=p.min+Math.floor(Math.random()*(p.max-p.min+1))+Math.floor(Math.max(0,floor-1)/5);
 const suffix=['of the Hollow','of Nightfall','of the Deep','of Ash'][Math.floor(Math.random()*4)];
 const item={uid:'drop-'+Date.now()+'-'+Math.floor(Math.random()*1e6),name:p.name+' '+suffix,slot:p.slot,attack:p.slot==='Weapon'?stat:0,defense:p.slot==='Armor'?stat:0,rarity,desc:'A '+rarity.toLowerCase()+' find from the catacombs. Floor-scaled stats.'};
 return item;
}
function collect(item){if(!item)return;state.drops.push(item);save();setTimeout(()=>alert(' '+item.rarity.toUpperCase()+' DROP: '+item.name+'!\nOpen Inventory to equip it.'),20)}
function owned(){return [...catalog.filter(g=>state.owned.includes(g.id)),...state.drops]}
window.AbyssGear={
 attackBonus:()=>equipped('Weapon').attack||0,defenseBonus:()=>equipped('Armor').defense||0,
 rollDrop,collectDrop:collect,
 grantBossDrop:(floor)=>{const id=floor%10===0?'abyssplate':'gravekeeper';if(!state.owned.includes(id)){state.owned.push(id);const g=catalog.find(x=>x.id===id);state.equipped[g.slot]=id;save();setTimeout(()=>alert('EPIC BOSS DROP: '+g.name+' has been equipped!'),50)}else{const bonus=25+floor*3;if(window.AbyssPlayer)window.AbyssPlayer.gold+=bonus;const raw=JSON.parse(localStorage.getItem('abyssbound-save')||'{}');if(raw.player){raw.player.gold=(raw.player.gold||0)+bonus;localStorage.setItem('abyssbound-save',JSON.stringify(raw))}setTimeout(()=>alert('Duplicate boss relic converted into '+bonus+' shards.'),50)}},
};
function wallet(){const raw=JSON.parse(localStorage.getItem('abyssbound-save')||'{}');return raw.player?.gold??25}
function setWallet(value){const raw=JSON.parse(localStorage.getItem('abyssbound-save')||'{}');raw.player=raw.player||{};raw.player.gold=value;if(window.AbyssPlayer)window.AbyssPlayer.gold=value;localStorage.setItem('abyssbound-save',JSON.stringify(raw));if($('gold'))$('gold').textContent=value}
function render(){
 const p=$('contentPage');if(!p||!$('gamePage')||$('gamePage').style.display!=='none')return;
 const all=owned(),weapon=equipped('Weapon'),armor=equipped('Armor');
 p.innerHTML='<h2>ARMORY & INVENTORY</h2><p class="notice">Hunt for randomized gear, collect shards, and build a loadout. Higher floors roll stronger stats and better rarities.</p>'+
 '<div class="gridcards" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:18px">'+
 ['Weapon','Armor'].map(slot=>{const g=equipped(slot);return '<div class="item"><strong>'+slot.toUpperCase()+' SLOT</strong><div style="color:'+ (rarityColor[g.rarity]||'#e7d4f8')+';font-size:24px;margin:8px 0">'+esc(g.name)+'</div><div class="gold">+'+g.attack+' ATK · +'+g.defense+' DEF</div><p>'+esc(g.desc)+'</p></div>'}).join('')+
 '</div><div class="item" style="margin-bottom:16px"><strong>COMBAT ATTRIBUTES</strong><div class="statrow"><span>Weapon bonus</span><span class="gold">+'+weapon.attack+'</span></div><div class="statrow"><span>Armor reduction</span><span class="gold">'+armor.defense+' damage</span></div><div class="statrow"><span>Available shards</span><span class="gold">'+wallet()+'</span></div><div class="statrow"><span>Gear collected</span><span>'+all.length+'</span></div></div>'+
 '<h2>YOUR EQUIPMENT</h2><div class="gridcards">'+all.map(g=>'<div class="item"><strong style="color:'+(rarityColor[g.rarity]||'#e4bd72')+'">'+esc(g.name)+'</strong><div class="tiny">'+g.rarity+' · '+g.slot+' · +'+g.attack+' ATK · +'+g.defense+' DEF</div><p>'+esc(g.desc)+'</p><button data-equip="'+g.uid?.replace(/"/g,'')||g.id+'" '+(state.equipped[g.slot]===(g.uid||g.id)?'disabled':'')+'>'+(state.equipped[g.slot]===(g.uid||g.id)?'EQUIPPED':'EQUIP')+'</button></div>').join('')+'</div>'+
 '<h2 style="margin-top:22px">ARMORY SHOP</h2><div class="gridcards">'+catalog.filter(g=>g.cost>0&&!state.owned.includes(g.id)).map(g=>'<div class="item"><strong>'+esc(g.name)+'</strong><div class="tiny">'+g.rarity+' · '+g.slot+' · +'+g.attack+' ATK · +'+g.defense+' DEF</div><p>'+esc(g.desc)+'</p><div class="gold">'+g.cost+' SHARDS</div><button data-buy="'+g.id+'" '+(wallet()<g.cost?'disabled':'')+'>PURCHASE</button></div>').join('')+'</div>'+
 '<p class="notice" style="margin-top:16px">Drop chance: about 1 in 5 enemies, increasing on deeper floors. Bosses guarantee an Epic relic. Duplicate boss relics become bonus shards.</p>';
 p.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{const id=b.dataset.equip,g=find(id);if(!g)return;state.equipped[g.slot]=id;save();render()});
 p.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const g=catalog.find(x=>x.id===b.dataset.buy);if(!g||state.owned.includes(g.id)||wallet()<g.cost)return;setWallet(wallet()-g.cost);state.owned.push(g.id);state.equipped[g.slot]=g.id;save();render()});
}
document.addEventListener('click',e=>{if(e.target.closest('.nav[data-page="inventory"]'))setTimeout(render,0)});
window.addEventListener('abyssbound:gear-changed',()=>{if($('contentPage')?.style.display!=='none')render()});
})();