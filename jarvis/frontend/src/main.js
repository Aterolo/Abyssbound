import * as THREE from 'three';
import './style.css';

const $ = (s) => document.querySelector(s);
const api = async (path, options={}) => {
  const r = await fetch('/api'+path, {headers:{'Content-Type':'application/json'}, ...options});
  if (!r.ok) { const body=await r.json().catch(()=>({})); throw new Error(body.detail || 'Request failed'); }
  return r.json();
};
const state = {view:'assistant', listening:false, speaking:false, started:Date.now(), recognition:null, reminders:new Set()};
const toast = (msg) => { const el=$('#toast'); el.textContent=msg; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),2600); };
const escapeHTML = (s) => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function initOrb(){
  const canvas=$('#orb'), scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(45,1,.1,100);
  camera.position.z=5;
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  const group=new THREE.Group(); scene.add(group);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.9,2),new THREE.MeshBasicMaterial({color:0x55dfff,wireframe:true,transparent:true,opacity:.72}));
  group.add(core);
  const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,1),new THREE.MeshBasicMaterial({color:0x168cba,wireframe:true,transparent:true,opacity:.2})); group.add(shell);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.55,.008,8,180),new THREE.MeshBasicMaterial({color:0x5ce6ff,transparent:true,opacity:.7})); ring.rotation.x=1.12; group.add(ring);
  const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0x4ccfff,size:.018}));
  const pts=Array.from({length:500},()=>[(Math.random()-.5)*8,(Math.random()-.5)*5,(Math.random()-.5)*3]);
  stars.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3)); scene.add(stars);
  function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  new ResizeObserver(resize).observe(canvas); resize();
  function animate(t){requestAnimationFrame(animate);group.rotation.y=t*.00018;group.rotation.x=Math.sin(t*.00025)*.13;core.rotation.z=t*.00015;ring.rotation.z=t*.0002;renderer.render(scene,camera);}
  animate(0);
}
function setStatus(label, active=false){$('#status-label').textContent=label;$('#status-dot').classList.toggle('active',active);$('#orb-state').textContent=label;}
function renderAssistant(){
  $('#view-title').textContent='ASSISTANT INTERFACE';
  $('#view-content').innerHTML=`
    <div class="chat-log" id="chat-log"><div class="message jarvis"><span class="speaker">JARVIS</span><p>Good day. Systems are standing by. How may I assist?</p></div></div>
    <div class="quick-actions"><button data-prompt="Give me a concise briefing for today.">DAILY BRIEFING</button><button data-prompt="Help me organise my current priorities.">ORGANISE</button><button data-prompt="Search the web for the latest technology news.">RESEARCH</button></div>
    <form id="chat-form" class="composer"><textarea id="chat-input" rows="1" placeholder="Speak or enter a request…"></textarea><button type="button" id="mic" title="Voice input">🎙</button><button class="send" type="submit">SEND ↗</button></form>
    <div class="hint">ENTER TO SEND · SHIFT+ENTER FOR NEW LINE · LOCAL MODEL REQUIRED FOR AI</div>`;
  const log=$('#chat-log');
  api('/history').then(rows=>{if(rows.length){log.innerHTML=rows.map(m=>messageHTML(m.role,m.content)).join('');log.scrollTop=log.scrollHeight;}}).catch(()=>{});
  $('#chat-form').addEventListener('submit',sendChat);
  $('#chat-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#chat-form').requestSubmit();}});
  $('#mic').addEventListener('click',toggleListening);
  document.querySelectorAll('[data-prompt]').forEach(b=>b.onclick=()=>{$('#chat-input').value=b.dataset.prompt;$('#chat-input').focus();});
}
function messageHTML(role,text){return `<div class="message ${role==='assistant'?'jarvis':'user'}"><span class="speaker">${role==='assistant'?'JARVIS':'YOU'}</span><p>${escapeHTML(text).replace(/\n/g,'<br>')}</p></div>`;}
async function sendChat(e){
  e.preventDefault();const input=$('#chat-input'),msg=input.value.trim();if(!msg)return;
  const log=$('#chat-log');log.insertAdjacentHTML('beforeend',messageHTML('user',msg));input.value='';log.scrollTop=log.scrollHeight;
  if(/^(search|look up|research)\b/i.test(msg)){const q=msg.replace(/^(search|look up|research)( the web)?( for)?/i,'').trim();window.open('https://duckduckgo.com/?q='+encodeURIComponent(q||msg),'_blank','noopener');}
  const pending=document.createElement('div');pending.className='message jarvis';pending.innerHTML='<span class="speaker">JARVIS</span><p class="typing">Processing request…</p>';log.append(pending);log.scrollTop=log.scrollHeight;
  setStatus('PROCESSING',true);
  try{const result=await api('/chat',{method:'POST',body:JSON.stringify({message:msg})});pending.outerHTML=messageHTML('assistant',result.reply);speak(result.reply);}
  catch(err){pending.outerHTML=messageHTML('assistant',err.message+' Please check that the local model service is running.');}
  setStatus('STANDBY');log.scrollTop=log.scrollHeight;
}
function toggleListening(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast('Speech recognition is not supported by this browser.');return;}
  if(state.listening){state.recognition.stop();return;}
  const rec=new SR();state.recognition=rec;rec.lang='en-GB';rec.interimResults=false;rec.continuous=false;
  rec.onstart=()=>{state.listening=true;$('#mic').classList.add('recording');setStatus('LISTENING',true);};
  rec.onresult=e=>{$('#chat-input').value=e.results[0][0].transcript;$('#chat-form').requestSubmit();};
  rec.onerror=e=>toast('Microphone: '+e.error);
  rec.onend=()=>{state.listening=false;$('#mic')?.classList.remove('recording');if(state.view==='assistant')setStatus('STANDBY');};
  rec.start();
}
function speak(text){
  if(!('speechSynthesis'in window))return;
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=.91;u.pitch=.82;
  const voices=speechSynthesis.getVoices();const british=voices.find(v=>/^en-GB/i.test(v.lang)&&/male|daniel|george|oliver/i.test(v.name))||voices.find(v=>/^en-GB/i.test(v.lang));if(british)u.voice=british;
  state.speaking=true;u.onend=()=>state.speaking=false;speechSynthesis.speak(u);
}
async function renderTasks(){
  $('#view-title').textContent='TASK MANAGEMENT';
  $('#view-content').innerHTML='<form class="inline-form" id="task-form"><input id="task-title" placeholder="Add a task…" required maxlength="300"><button class="send">ADD TASK</button></form><div id="task-list" class="item-list"></div><h3 class="subhead">REMINDERS</h3><form class="inline-form" id="reminder-form"><input id="reminder-title" placeholder="Reminder…" required><input id="reminder-time" type="datetime-local" required><button class="send">SET</button></form><div id="reminder-list" class="item-list"></div>';
  const load=async()=>{const [tasks,reminders]=await Promise.all([api('/tasks'),api('/reminders')]);$('#task-list').innerHTML=tasks.map(t=>`<div class="item"><label><input type="checkbox" data-task="${t.id}" ${t.done?'checked':''}><span class="${t.done?'done':''}">${escapeHTML(t.title)}</span></label><button data-delete-task="${t.id}">×</button></div>`).join('')||'<p class="muted">No tasks yet.</p>';$('#reminder-list').innerHTML=reminders.map(r=>`<div class="item"><span>${escapeHTML(r.title)} · ${new Date(r.due_at*1000).toLocaleString()}</span><small>${r.fired?'DONE':'SCHEDULED'}</small></div>`).join('')||'<p class="muted">No reminders scheduled.</p>';};
  $('#task-form').onsubmit=async e=>{e.preventDefault();await api('/tasks',{method:'POST',body:JSON.stringify({title:$('#task-title').value})});await load();};
  $('#reminder-form').onsubmit=async e=>{e.preventDefault();const due=Math.floor(new Date($('#reminder-time').value).getTime()/1000);await api('/reminders',{method:'POST',body:JSON.stringify({title:$('#reminder-title').value,due_at:due})});await load();};
  $('#task-list').onclick=async e=>{const id=e.target.dataset.task;if(id)await api('/tasks/'+id,{method:'PATCH'});const del=e.target.dataset.deleteTask;if(del)await api('/tasks/'+del,{method:'DELETE'});await load();};
  await load();
}
async function renderMemory(){
  $('#view-title').textContent='LONG-TERM MEMORY';
  $('#view-content').innerHTML='<p class="muted intro">Information saved here is available to JARVIS during future conversations. Review and remove anything at any time.</p><form class="inline-form" id="memory-form"><input id="memory-input" placeholder="Remember that…" required maxlength="4000"><button class="send">SAVE MEMORY</button></form><div id="memory-list" class="item-list"></div><button class="subtle" id="clear-chat">CLEAR CONVERSATION HISTORY</button>';
  const load=async()=>{const rows=await api('/memories');$('#memory-list').innerHTML=rows.map(m=>`<div class="item"><span>${escapeHTML(m.content)}</span><button data-memory="${m.id}">REMOVE</button></div>`).join('')||'<p class="muted">No saved memories.</p>';$('#memory-count').textContent=rows.length+' RECORDS';};
  $('#memory-form').onsubmit=async e=>{e.preventDefault();await api('/memories',{method:'POST',body:JSON.stringify({content:$('#memory-input').value})});$('#memory-input').value='';await load();};
  $('#memory-list').onclick=async e=>{if(e.target.dataset.memory){await api('/memories/'+e.target.dataset.memory,{method:'DELETE'});await load();}};
  $('#clear-chat').onclick=async()=>{if(confirm('Permanently clear conversation history?')){await api('/history',{method:'DELETE'});toast('Conversation history cleared.');}};
  await load();
}
function renderStudio(){
  $('#view-title').textContent='HOLOGRAPHIC 3D STUDIO';
  $('#view-content').innerHTML='<p class="muted intro">A manipulable 3D workspace. Drag to orbit, scroll to zoom, and export the current starter mesh as OBJ.</p><div class="studio-stage" id="studio-stage"></div><div class="studio-tools"><button id="rotate">ROTATE MODEL</button><button id="export-obj" class="send">EXPORT OBJ</button></div><p class="hint">Image-to-3D generation is not enabled in this build; this workspace exports the actual mesh shown.</p>';
  const stage=$('#studio-stage'),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(45,1,.1,100);camera.position.set(3,2.4,4);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setSize(stage.clientWidth,stage.clientHeight);stage.append(renderer.domElement);
  scene.add(new THREE.AmbientLight(0xffffff,.8));const light=new THREE.PointLight(0x44ccff,25);light.position.set(3,4,3);scene.add(light);
  const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshStandardMaterial({color:0x1c9dc3,metalness:.7,roughness:.25,wireframe:false}));scene.add(mesh);
  const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.015,2),new THREE.MeshBasicMaterial({color:0x73eaff,wireframe:true}));mesh.add(wire);
  let dragging=false,lastX=0,lastY=0;renderer.domElement.onpointerdown=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);};renderer.domElement.onpointerup=()=>dragging=false;renderer.domElement.onpointermove=e=>{if(dragging){mesh.rotation.y+=(e.clientX-lastX)*.01;mesh.rotation.x+=(e.clientY-lastY)*.01;lastX=e.clientX;lastY=e.clientY;}};renderer.domElement.onwheel=e=>{camera.position.z=Math.max(2,Math.min(9,camera.position.z+e.deltaY*.005));};
  $('#rotate').onclick=()=>mesh.rotation.y+=Math.PI/3;
  $('#export-obj').onclick=()=>{const p=mesh.geometry.attributes.position,idx=mesh.geometry.index;let out='o JARVIS_Mesh\n';for(let i=0;i<p.count;i++)out+=`v ${p.getX(i)} ${p.getY(i)} ${p.getZ(i)}\n`;if(idx){for(let i=0;i<idx.count;i+=3)out+=`f ${idx.getX(i)+1} ${idx.getX(i+1)+1} ${idx.getX(i+2)+1}\n`;}else{for(let i=0;i<p.count;i+=3)out+=`f ${i+1} ${i+2} ${i+3}\n`;}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out],{type:'text/plain'}));a.download='jarvis-model.obj';a.click();URL.revokeObjectURL(a.href);};
  function animate(){requestAnimationFrame(animate);if(!dragging)mesh.rotation.y+=.002;renderer.render(scene,camera);}animate();
  new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}).observe(stage);
}
function renderSettings(){
  $('#view-title').textContent='SYSTEM CONFIGURATION';
  $('#view-content').innerHTML='<div class="setting"><div><b>VOICE OUTPUT</b><p>Browser speech synthesis · English (UK) preferred</p></div><button id="voice-test">TEST VOICE</button></div><div class="setting"><div><b>LOCAL MODEL</b><p>Ollama model configured on the local API server</p></div><span id="model-status" class="muted">CHECKING…</span></div><div class="setting"><div><b>WAKE PHRASE</b><p>Background wake-word detection is not enabled; use the microphone control in the assistant.</p></div><span class="muted">NOT ACTIVE</span></div><div class="setting"><div><b>DATA STORAGE</b><p>SQLite database on this machine</p></div><span class="good">LOCAL</span></div>';
  $('#voice-test').onclick=()=>speak('Good evening. All systems are functioning within normal parameters.');api('/health').then(h=>{$('#model-status').textContent=h.model_available?'ONLINE · '+h.model:'OFFLINE · '+h.model;$('#model-name').textContent=h.model_available?h.model:'MODEL OFFLINE';}).catch(()=>$('#model-status').textContent='API UNAVAILABLE');
}
const views={assistant:renderAssistant,tasks:renderTasks,memory:renderMemory,studio:renderStudio,settings:renderSettings};
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{document.querySelectorAll('.nav').forEach(n=>n.classList.remove('active'));b.classList.add('active');state.view=b.dataset.view;views[state.view]();});
function tick(){const d=new Date();$('#clock').textContent=d.toLocaleTimeString('en-GB');const sec=Math.floor((Date.now()-state.started)/1000);$('#uptime').textContent=[Math.floor(sec/3600),Math.floor(sec%3600/60),sec%60].map(n=>String(n).padStart(2,'0')).join(':');}
async function poll(){try{const h=await api('/health');setStatus(h.model_available?'SYSTEM ONLINE':'MODEL OFFLINE',h.model_available);$('#model-name').textContent=h.model_available?h.model:'MODEL OFFLINE';const reminders=await api('/reminders');for(const r of reminders){if(!r.fired&&r.due_at<=Date.now()/1000&&!state.reminders.has(r.id)){state.reminders.add(r.id);toast('Reminder: '+r.title);speak('A reminder, if I may. '+r.title);await api('/reminders/'+r.id+'/ack',{method:'POST'});}}}catch{setStatus('API UNAVAILABLE');}}
initOrb();renderAssistant();tick();poll();setInterval(tick,1000);setInterval(poll,15000);
