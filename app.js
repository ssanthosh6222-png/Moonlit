/* ============ STARFIELD ============ */
(function stars(){
  const field = document.getElementById('stars');
  const n = window.innerWidth < 600 ? 60 : 110;
  for(let i=0;i<n;i++){
    const s = document.createElement('span');
    s.style.left = Math.random()*100 + 'vw';
    s.style.top = Math.random()*100 + 'vh';
    s.style.animationDelay = (Math.random()*4) + 's';
    field.appendChild(s);
  }
})();

/* ============ STATE ============ */
const state = {
  occasion: 'Love Proposal 💖',
  partner: '',
  sender: '',
  question: 'Do you love me? 💖',
  climax: 'So… can we go out tonight? 🌙',
  messages: [
    "I don't say this enough… but you make my life complete ❤️",
    "You make the normal days feel special… just by being there ✨",
    "I know I mess up sometimes… and I'm really sorry for that 🥺",
    "But no matter what… I always choose you ❤️",
    "And today… I just want to see you smile 😊"
  ],
  finalMessage: "I love you. More than any butterfly could carry."
};

/* ============ BUILDER: NAVIGATION ============ */
function goToStep(step){
  document.querySelectorAll('#builder .step').forEach(el=>{
    el.classList.toggle('hidden', el.dataset.step !== String(step));
  });
  document.querySelectorAll('.step-dot').forEach(dot=>{
    const d = dot.dataset.step;
    dot.classList.remove('active','done');
    if(d === String(step)) dot.classList.add('active');
    else if(!isNaN(d) && Number(d) < Number(step)) dot.classList.add('done');
  });
}
document.getElementById('toStep2').onclick = ()=> goToStep(2);
document.getElementById('toStep3').onclick = ()=>{
  state.partner = document.getElementById('partnerName').value.trim() || 'you';
  state.sender = document.getElementById('senderName').value.trim() || 'someone who adores you';
  state.question = document.getElementById('question').value.trim() || state.question;
  state.climax = document.getElementById('climax').value.trim() || state.climax;
  buildMessageInputs();
  goToStep(3);
};
document.querySelectorAll('[data-back]').forEach(btn=>{
  btn.onclick = ()=> goToStep(btn.dataset.back);
});

/* Occasion chips */
document.querySelectorAll('#occasionGrid .chip').forEach(chip=>{
  if(chip.dataset.value === state.occasion) chip.classList.add('selected');
  chip.onclick = ()=>{
    document.querySelectorAll('#occasionGrid .chip').forEach(c=>c.classList.remove('selected'));
    chip.classList.add('selected');
    state.occasion = chip.dataset.value;
  };
});

/* Step 3: message inputs */
function buildMessageInputs(){
  const list = document.getElementById('messageList');
  list.innerHTML = '';
  state.messages.forEach((msg, i)=>{
    const item = document.createElement('div');
    item.className = 'message-item';
    item.innerHTML = `
      <label class="field-label"><span class="msg-num">${i+1}</span> Butterfly secret ${i+1}</label>
      <textarea class="field textarea" rows="2" data-idx="${i}">${msg}</textarea>
    `;
    list.appendChild(item);
  });
}
buildMessageInputs();

/* ============ GENERATE LINK ============ */
document.getElementById('generateBtn').onclick = ()=>{
  document.querySelectorAll('#messageList textarea').forEach(t=>{
    state.messages[Number(t.dataset.idx)] = t.value.trim() || state.messages[Number(t.dataset.idx)];
  });
  state.finalMessage = document.getElementById('finalMessage').value.trim() || state.finalMessage;

  const payload = encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(state)))));
  const url = `${location.origin}${location.pathname}#play=${payload}`;
  document.getElementById('linkOutput').value = url;
  goToStep('result');
};

document.getElementById('copyBtn').onclick = ()=>{
  const field = document.getElementById('linkOutput');
  field.select();
  navigator.clipboard?.writeText(field.value);
  const btn = document.getElementById('copyBtn');
  const old = btn.textContent;
  btn.textContent = 'Copied ✓';
  setTimeout(()=> btn.textContent = old, 1500);
};

document.getElementById('previewBtn').onclick = ()=>{
  location.hash = `play=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(state)))))}`;
  location.reload();
};

/* ============ PLAY MODE BOOTSTRAP ============ */
function tryLoadPlayMode(){
  const hash = location.hash;
  if(!hash.startsWith('#play=')) return false;
  try{
    const json = decodeURIComponent(escape(atob(decodeURIComponent(hash.slice(6)))));
    Object.assign(state, JSON.parse(json));
  }catch(e){
    console.error('Could not read this surprise link.', e);
    return false;
  }
  document.getElementById('builder').classList.add('hidden');
  document.getElementById('play').classList.remove('hidden');
  initPlay();
  return true;
}

function initPlay(){
  document.getElementById('introName').textContent = state.partner || 'you';

  document.getElementById('enterBtn').onclick = ()=>{
    document.getElementById('introScreen').classList.add('hidden');
    document.getElementById('gardenScreen').classList.remove('hidden');
    startGarden();
  };

  document.getElementById('proposalQuestion').textContent = state.question;
  document.getElementById('proposalFrom').textContent = `a question, from ${state.sender}`;
  document.getElementById('celebrationMessage').textContent = state.finalMessage;
  document.getElementById('celebrationClimax').textContent = state.climax;
}

/* ============ BUTTERFLY GARDEN ============ */
let caught = 0;
function startGarden(){
  const field = document.getElementById('gardenField');
  const w = field.clientWidth, h = field.clientHeight;
  const colors = ['#ef7fa8','#d9b475','#a98bd1','#7fc7ef','#f2ecff'];

  for(let i=0;i<5;i++){
    const b = document.createElement('div');
    b.className = 'butterfly';
    b.dataset.index = i;
    b.style.left = (60 + Math.random()*(w-120)) + 'px';
    b.style.top = (80 + Math.random()*(h-200)) + 'px';
    b.innerHTML = butterflySVG(colors[i % colors.length]);
    field.appendChild(b);
    animateButterfly(b, w, h, i);
    b.addEventListener('click', ()=> catchButterfly(b, i));
    b.addEventListener('touchstart', (e)=>{ e.preventDefault(); catchButterfly(b, i); }, {passive:false});
  }
}

function butterflySVG(color){
  return `<svg viewBox="0 0 32 28">
    <g class="wing left" fill="${color}" opacity="0.92">
      <path d="M15 14 C 6 2, -4 4, 2 14 C -4 24, 6 26, 15 14 Z"/>
    </g>
    <g class="wing right" fill="${color}" opacity="0.92">
      <path d="M17 14 C 26 2, 36 4, 30 14 C 36 24, 26 26, 17 14 Z"/>
    </g>
    <rect x="15" y="8" width="2" height="14" rx="1" fill="#2c2650"/>
  </svg>`;
}

function animateButterfly(el, w, h, seed){
  const speed = 0.4 + Math.random()*0.3;
  const ampX = 60 + Math.random()*50;
  const ampY = 30 + Math.random()*30;
  const baseX = parseFloat(el.style.left);
  const baseY = parseFloat(el.style.top);
  const phase = seed * 1.7;
  const start = performance.now();

  function frame(now){
    if(el.classList.contains('caught')) return;
    const t = (now - start) / 1000 * speed + phase;
    let x = baseX + Math.sin(t) * ampX;
    let y = baseY + Math.sin(t * 1.6 + phase) * ampY;
    x = Math.max(10, Math.min(w-60, x));
    y = Math.max(10, Math.min(h-60, y));
    el.style.transform = `translate(${Math.sin(t*0.5)*4}px, ${Math.cos(t*0.7)*4}px)`;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function catchButterfly(el, idx){
  if(el.classList.contains('caught')) return;
  el.classList.add('caught');
  caught++;
  document.getElementById('caughtCount').textContent = caught;
  setTimeout(()=> el.remove(), 500);
  showMessage(idx);
}

function showMessage(idx){
  document.getElementById('messageIndexLabel').textContent = `Secret ${idx+1} of 5`;
  document.getElementById('messageText').textContent = state.messages[idx];
  document.getElementById('messageOverlay').classList.remove('hidden');
}
document.getElementById('closeMessage').onclick = ()=>{
  document.getElementById('messageOverlay').classList.add('hidden');
  if(caught >= 5){
    document.getElementById('gardenScreen').classList.add('hidden');
    document.getElementById('proposalScreen').classList.remove('hidden');
  }
};

/* ============ PROPOSAL: the "No" button dodges ============ */
const noBtn = document.getElementById('noBtn');
function dodge(){
  const maxX = 90, maxY = 40;
  const x = (Math.random()*2-1) * maxX;
  const y = (Math.random()*2-1) * maxY;
  noBtn.style.transform = `translate(${x}px, ${y}px)`;
}
noBtn.addEventListener('mouseenter', dodge);
noBtn.addEventListener('touchstart', (e)=>{ e.preventDefault(); dodge(); }, {passive:false});
noBtn.addEventListener('click', (e)=> e.preventDefault());

document.getElementById('yesBtn').onclick = ()=>{
  document.getElementById('proposalScreen').classList.add('hidden');
  document.getElementById('celebrationScreen').classList.remove('hidden');
  launchConfetti();
};

/* ============ CELEBRATION CONFETTI ============ */
function launchConfetti(){
  const box = document.getElementById('confetti');
  const emojis = ['🦋','✨','💖','🌙','💫'];
  for(let i=0;i<40;i++){
    const s = document.createElement('span');
    s.textContent = emojis[Math.floor(Math.random()*emojis.length)];
    s.style.left = Math.random()*100 + 'vw';
    s.style.animationDuration = (3 + Math.random()*3) + 's';
    s.style.animationDelay = (Math.random()*1.5) + 's';
    box.appendChild(s);
  }
}

/* ============ BOOT ============ */
if(!tryLoadPlayMode()){
  goToStep(1);
}
window.addEventListener('hashchange', ()=> tryLoadPlayMode());
