// Переходы между главами
const screens=[...document.querySelectorAll(".screen")];
const dots=[...document.querySelectorAll(".nav-dot")];
function goTo(id){
  screens.forEach(s=>s.classList.toggle("active",s.id===id));
  dots.forEach(d=>d.classList.toggle("current",d.dataset.go===id));
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>goTo(b.dataset.go)));
document.getElementById("restart").addEventListener("click",()=>goTo("home"));

// Дождь на canvas
const canvas=document.getElementById("rain"),ctx=canvas.getContext("2d");
let drops=[];
function resizeRain(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);drops=Array.from({length:Math.min(230,Math.floor(innerWidth/5))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,l:10+Math.random()*20,s:5+Math.random()*8,o:.12+Math.random()*.28}));}
function rainFrame(){ctx.clearRect(0,0,innerWidth,innerHeight);ctx.lineWidth=1;for(const d of drops){ctx.strokeStyle=`rgba(190,205,230,${d.o})`;ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-3,d.y+d.l);ctx.stroke();d.y+=d.s;d.x-=1.2;if(d.y>innerHeight){d.y=-d.l;d.x=Math.random()*innerWidth;}}requestAnimationFrame(rainFrame)}
addEventListener("resize",resizeRain);resizeRain();rainFrame();

// Молнии и редкий гром. Звук создаётся локально, отдельный файл не нужен.
const lightning=document.getElementById("lightning");
let audioCtx;
function thunder(){try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();const duration=1.5;const buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*duration,audioCtx.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,2);const source=audioCtx.createBufferSource();source.buffer=buffer;const filter=audioCtx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=180;const gain=audioCtx.createGain();gain.gain.setValueAtTime(.0001,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.24,audioCtx.currentTime+.08);gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+duration);source.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);source.start();}catch(e){}}
function flash(withThunder=false){lightning.classList.remove("flash");void lightning.offsetWidth;lightning.classList.add("flash");if(withThunder&&Math.random()>.25)setTimeout(thunder,250+Math.random()*700);}
function randomStorm(){setTimeout(()=>{flash(true);if(Math.random()>.65)setTimeout(()=>flash(false),180);randomStorm()},7000+Math.random()*13000)}randomStorm();

// Музыка: браузеры разрешают запуск после нажатия пользователя
const music=document.getElementById("music"),musicToggle=document.getElementById("musicToggle");
musicToggle.addEventListener("click",async()=>{if(music.paused){try{await music.play();musicToggle.innerHTML="♫ <span>Выключить</span>"}catch(e){musicToggle.innerHTML="♫ <span>Добавь music.mp3</span>"}}else{music.pause();musicToggle.innerHTML="♫ <span>Музыка</span>"}});

// Письмо
const envelope=document.getElementById("openLetter"),letter=document.getElementById("letterContent");
envelope.addEventListener("click",()=>{envelope.classList.add("open");letter.classList.add("open");letter.setAttribute("aria-hidden","false");document.getElementById("letterHint").textContent="Письмо открыто";});
document.getElementById("closeLetter").addEventListener("click",()=>{letter.classList.remove("open");letter.setAttribute("aria-hidden","true");envelope.classList.remove("open")});

// Букет. Заменяй подписи и фото в этом массиве.
const reasons=[
 {title:"За твою доброту",text:"Напиши здесь свою первую причину. Добавь конкретное воспоминание или качество.",image:"images/bouquet/reason-1.jpg"},
 {title:"За твою красоту",text:"Напиши здесь вторую причину, которая будет только вашей.",image:"images/bouquet/reason-2.jpg"},
 {title:"За твою поддержку",text:"Напиши здесь, за что ты особенно ценишь его.",image:"images/bouquet/reason-3.jpg"},
 {title:"За твой смех",text:"Добавь тёплую историю, которая вызывает улыбку.",image:"images/bouquet/reason-4.jpg"},
 {title:"Просто за то, что ты есть",text:"Оставь здесь что-то особенно личное.",image:"images/bouquet/reason-5.jpg"}
];
const flowerButtons=[...document.querySelectorAll(".flower")];
function selectReason(i){const r=reasons[i];document.getElementById("reasonImage").src=r.image;document.getElementById("reasonImage").alt=r.title;document.getElementById("reasonIndex").textContent=`ПРИЧИНА № 0${i+1}`;document.getElementById("reasonTitle").textContent=r.title;document.getElementById("reasonText").textContent=r.text;flowerButtons.forEach((f,n)=>f.classList.toggle("selected",n===i));}
flowerButtons.forEach(f=>f.addEventListener("click",()=>selectReason(Number(f.dataset.flower))));selectReason(0);

// Фото в полноэкранном просмотре
const lightbox=document.getElementById("lightbox"),lightboxImage=document.getElementById("lightboxImage");
document.querySelectorAll(".photo-card img").forEach(img=>img.addEventListener("click",()=>{lightboxImage.src=img.src;lightbox.classList.add("open")}));
document.getElementById("lightboxClose").addEventListener("click",()=>lightbox.classList.remove("open"));
lightbox.addEventListener("click",e=>{if(e.target===lightbox)lightbox.classList.remove("open")});

// Звёзды-секреты
document.querySelectorAll(".star").forEach(star=>star.addEventListener("click",()=>{document.getElementById("secretMessage").textContent=star.dataset.secret}));

// Финальное желание: вспышка, гром, осенние листья
document.getElementById("wishButton").addEventListener("click",()=>{
  flash(false);setTimeout(()=>flash(false),170);setTimeout(thunder,350);
  const layer=document.getElementById("leafLayer");layer.innerHTML="";
  const symbols=["🍂","🍁","✦","🍂","🍁"];
  for(let i=0;i<34;i++){const leaf=document.createElement("span");leaf.className="leaf";leaf.textContent=symbols[Math.floor(Math.random()*symbols.length)];leaf.style.left=(35+Math.random()*30)+"%";leaf.style.setProperty("--x",((Math.random()-.5)*innerWidth*.9)+"px");leaf.style.setProperty("--r",(Math.random()*900-450)+"deg");leaf.style.animationDelay=(Math.random()*.5)+"s";layer.appendChild(leaf);setTimeout(()=>leaf.remove(),3500)}
  document.getElementById("wishResult").classList.add("show");
  document.getElementById("wishButton").textContent="✦ Желание отправлено";
});
