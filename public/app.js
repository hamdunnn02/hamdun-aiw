const $ = (id) => document.getElementById(id);
const promptBox = $("prompt");
const messagesEl = $("messages");
const welcome = $("welcome");
const historyEl = $("history");
let chats = JSON.parse(localStorage.getItem("hamdun-chats") || "[]");
let currentId = null;
let busy = false;

function save(){ localStorage.setItem("hamdun-chats", JSON.stringify(chats)); renderHistory(); }
function currentChat(){ return chats.find(c => c.id === currentId); }
function newChat(){
  currentId = null; messagesEl.innerHTML = ""; welcome.hidden = false;
  document.querySelectorAll(".history-item").forEach(x=>x.classList.remove("active"));
  promptBox.focus(); closeMenu();
}
function renderHistory(){
  historyEl.innerHTML = "";
  [...chats].reverse().forEach(chat=>{
    const b = document.createElement("button");
    b.className = "history-item" + (chat.id===currentId ? " active":"");
    b.textContent = chat.title || "Percakapan baru";
    b.onclick = ()=>loadChat(chat.id);
    historyEl.appendChild(b);
  });
}
function loadChat(id){
  currentId=id; const chat=currentChat(); if(!chat)return;
  welcome.hidden=true; messagesEl.innerHTML="";
  chat.messages.forEach(m=>addMessage(m.role,m.content));
  renderHistory(); closeMenu();
}
function addMessage(role,content,extraClass=""){
  const wrap=document.createElement("div"); wrap.className="message "+(role==="user"?"user":"");
  const avatar=document.createElement("div"); avatar.className="avatar"; avatar.textContent=role==="user"?"U":"✳";
  const bubble=document.createElement("div"); bubble.className="bubble "+extraClass; bubble.textContent=content;
  wrap.append(avatar,bubble); messagesEl.appendChild(wrap);
  messagesEl.scrollIntoView({behavior:"smooth",block:"end"});
  return bubble;
}
function setBusy(value){
  busy=value; $("sendBtn").disabled=value;
  $("sendBtn").textContent=value?"…":"↑";
}
async function sendMessage(text){
  text=text.trim(); if(!text||busy)return;
  welcome.hidden=true;
  if(!currentId){ currentId=crypto.randomUUID(); chats.push({id:currentId,title:text.slice(0,42),messages:[]}); }
  const chat=currentChat(); chat.messages.push({role:"user",content:text});
  addMessage("user",text); promptBox.value=""; promptBox.style.height="auto";
  const typing=addMessage("assistant","HAMDUN sedang berpikir...","typing");
  setBusy(true); save();
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:chat.messages})});
    const data=await response.json();
    if(!response.ok) throw new Error(data.error||"Permintaan gagal.");
    typing.textContent=data.reply; typing.className="bubble";
    chat.messages.push({role:"assistant",content:data.reply}); save();
  }catch(err){
    typing.textContent=err.message; typing.className="bubble error";
  }finally{setBusy(false);promptBox.focus();}
}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();sendMessage(promptBox.value);});
promptBox.addEventListener("input",()=>{promptBox.style.height="auto";promptBox.style.height=Math.min(promptBox.scrollHeight,150)+"px";});
promptBox.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("chatForm").requestSubmit();}});
$("newChat").onclick=newChat;
$("clearAll").onclick=()=>{if(confirm("Hapus semua riwayat percakapan di browser ini?")){chats=[];localStorage.removeItem("hamdun-chats");newChat();renderHistory();}};
$("themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("hamdun-dark",document.body.classList.contains("dark"));};
if(localStorage.getItem("hamdun-dark")==="true")document.body.classList.add("dark");
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>sendMessage(b.dataset.prompt)));
function closeMenu(){$("sidebar").classList.remove("open");$("scrim").classList.remove("show");}
$("menuBtn").onclick=()=>{$("sidebar").classList.add("open");$("scrim").classList.add("show");};
$("scrim").onclick=closeMenu;
renderHistory();