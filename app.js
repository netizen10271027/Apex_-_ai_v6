const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const WORKER="https://apex-ai.1alif02191190.workers.dev";
const DB="apex_ai_next_v1";
let data={chats:[],active:null,provider:"dahl",models:{dahl:[],apmix:[]},model:"",dark:false,save:true};
let busy=false,aborter=null,editingIndex=null;
function syncTheme(){const dark=document.body.classList.contains("dark");$("#darkMode").checked=dark;const icon=$("#themeBtn .theme-icon"),label=$("#themeBtn .theme-text");if(icon)icon.textContent=dark?"☀":"☾";if(label)label.textContent=dark?"روز":"شب";$("#themeBtn").title=dark?"رفتن به حالت روز":"رفتن به حالت شب";$("#themeBtn").setAttribute("aria-label",$("#themeBtn").title)}
function read(){try{const x=JSON.parse(localStorage.getItem(DB)||"{}");data={...data,...x}}catch{};document.body.classList.toggle("dark",!!data.dark);syncTheme();$("#saveHistory").checked=data.save;$("#providerSelect").value=data.provider;updateModelLabel();renderAll()}
function persist(){data.dark=document.body.classList.contains("dark");data.save=$("#saveHistory").checked;if(data.save)localStorage.setItem(DB,JSON.stringify(data));else localStorage.removeItem(DB)}
function activeChat(){return data.chats.find(c=>c.id===data.active)}
function createChat(){editingIndex=null;$("#sendBtn").textContent="↑";const c={id:Date.now().toString(),title:"گفتگوی جدید",messages:[],created:Date.now()};data.chats.unshift(c);data.active=c.id;renderAll();persist();$("#messageInput").focus()}
function renderAll(){renderHistory();renderMessages();updateModelLabel()}
function renderHistory(){$("#historyList").innerHTML="";data.chats.forEach(c=>{const row=document.createElement("div");row.className="history-item"+(c.id===data.active?" active":"");const name=document.createElement("span");name.className="history-name";name.textContent=c.title;const del=document.createElement("button");del.className="delete-one";del.textContent="×";del.title="حذف";del.onclick=e=>{e.stopPropagation();data.chats=data.chats.filter(z=>z.id!==c.id);if(data.active===c.id)data.active=data.chats[0]?.id||null;renderAll();persist()};row.append(name,del);row.onclick=()=>{editingIndex=null;$("#sendBtn").textContent="↑";data.active=c.id;renderAll()};$("#historyList").append(row)})}
function scrollBottom(){const el=$("#conversation");el.scrollTop=el.scrollHeight}
function renderMessages(){const c=activeChat();$("#welcome").style.display=c&&c.messages.length?"none":"block";$("#messages").innerHTML="";if(c)c.messages.forEach((m,i)=>makeMessage(m.role,m.content,false,i));scrollBottom()}
function makeMessage(role,content,scroll=true,index=null){
 const row=document.createElement("article");row.className="message "+role;
 const av=document.createElement("div");av.className="message-avatar";av.textContent=role==="user"?"شما":"A";
 const body=document.createElement("div");body.className="message-body";
 const wrap=document.createElement("div");wrap.className="message-content";wrap.textContent=content;body.append(wrap);
 const actions=document.createElement("div");actions.className="message-actions";
 const copy=document.createElement("button");copy.textContent="کپی";copy.onclick=async()=>{try{await navigator.clipboard.writeText(content);toast("پیام کپی شد")}catch{toast("امکان کپی در این مرورگر فراهم نیست")}};actions.append(copy);
 if(role==="user" && index!==null){
  const edit=document.createElement("button");edit.textContent="ویرایش";edit.onclick=()=>{editingIndex=index;const input=$("#messageInput");input.value=content;input.style.height="auto";input.style.height=Math.min(input.scrollHeight,150)+"px";input.focus();$("#sendBtn").textContent="✓";toast("پیام را ویرایش کن و ارسال را بزن")};actions.append(edit);
 }
 body.append(actions);row.append(av,body);$("#messages").append(row);if(scroll)scrollBottom();return wrap
}
function updateModelLabel(){const m=data.model||"انتخاب مدل";$("#modelLabel").textContent=m.length>25?m.slice(0,22)+"…":m}
function modelDescription(id){const s=id.toLowerCase();if(s.includes("gemma"))return "مدل زبانی گوگل برای گفتگو، پاسخ‌گویی و کارهای متنی.";if(s.includes("gemini"))return "مدل خانواده Gemini برای گفتگو و درخواست‌های چندمنظوره.";if(s.includes("deepseek"))return "مدل DeepSeek برای تحلیل، استدلال و برنامه‌نویسی.";if(s.includes("gpt"))return "مدل زبانی برای گفتگو، نوشتن و تحلیل.";return "مدل هوش مصنوعی در دسترس از سرویس انتخاب‌شده."}
function renderModelCards(){const p=$("#providerSelect").value,arr=data.models[p]||[],wrap=$("#modelCards");$("#modelProviderCaption").textContent=p==="dahl"?"مدل‌های سرویس Dahl Inference":"مدل‌های سرویس APMIX";$("#modelCount").textContent=arr.length+" مدل";wrap.innerHTML="";if(!arr.length){wrap.innerHTML='<div class="model-empty"><span>✦</span><b>هنوز مدلی بارگذاری نشده</b><p>سرویس را انتخاب کن و روی «بارگذاری مدل‌ها» بزن.</p></div>';return}arr.forEach(id=>{const card=document.createElement("article");card.className="model-card"+(data.model===id&&data.provider===p?" selected":"");const top=document.createElement("div");top.className="model-card-top";const symbol=document.createElement("div");symbol.className="model-symbol";symbol.textContent=id.toLowerCase().includes("gemini")?"✧":id.toLowerCase().includes("deepseek")?"◈":id.toLowerCase().includes("gpt")?"✦":"A";const info=document.createElement("div");info.style.minWidth="0";const title=document.createElement("h4");title.textContent=id;const provider=document.createElement("div");provider.className="model-provider-tag";provider.textContent=p==="dahl"?"DAHL INFERENCE":"APMIX";info.append(title,provider);top.append(symbol,info);const desc=document.createElement("p");desc.textContent=modelDescription(id);const choose=document.createElement("button");choose.className="model-choose";choose.textContent=data.model===id&&data.provider===p?"✓ مدل انتخاب‌شده":"انتخاب مدل";choose.onclick=()=>{data.provider=p;data.model=id;persist();updateModelLabel();renderModelCards();$("#modelPopover").classList.remove("open");toast("مدل "+id+" انتخاب شد")};card.append(top,desc,choose);wrap.append(card)})}
function getModelId(){return data.model}
function toast(s){$("#toast").textContent=s;$("#toast").classList.add("show");setTimeout(()=>$("#toast").classList.remove("show"),2500)}
async function loadModels(){const p=$("#providerSelect").value;const b=$("#refreshModels");b.textContent="در حال دریافت…";b.disabled=true;try{const res=await fetch(WORKER+"/models?provider="+encodeURIComponent(p),{headers:{"Accept":"application/json"}});if(!res.ok){let msg="";try{const x=await res.json();msg=x.error?.message||x.error||x.message||""}catch{}throw Error(msg||"HTTP "+res.status)}const j=await res.json();const arr=(j.data||j.models||[]).map(x=>typeof x==="string"?x:x.id).filter(Boolean);data.models[p]=arr;if(!arr.length)throw Error("این سرویس فهرست مدل خالی برگرداند.");if(data.model&&!arr.includes(data.model)&&data.provider===p)data.model="";if(!data.model){data.model=arr[0];data.provider=p}renderModelCards();updateModelLabel();persist();toast(arr.length+" مدل دریافت شد")}catch(e){toast("دریافت مدل‌ها ناموفق بود: "+e.message)}finally{b.textContent="↻ بارگذاری مدل‌ها";b.disabled=false}}
function showPopover(){ $("#modelPopover").classList.add("open");renderModelCards()}
function openSettings(tab="connection"){$("#settingsModal").classList.add("open");$("#modalBackdrop").classList.add("open");$("#modelPopover").classList.remove("open");$$(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===tab));$$(".settings-panel").forEach(p=>p.classList.add("hidden"));$("#panel-"+tab).classList.remove("hidden")}
function closeSettings(){$("#settingsModal").classList.remove("open");$("#modalBackdrop").classList.remove("open")}
async function send(){if(busy)return;const input=$("#messageInput"),text=input.value.trim();if(!text)return;if(!activeChat())createChat();const c=activeChat();
 if(editingIndex!==null){c.messages=c.messages.slice(0,editingIndex);c.messages.push({role:"user",content:text});editingIndex=null;renderMessages()}
 else{c.messages.push({role:"user",content:text});makeMessage("user",text,true,c.messages.length-1)}
 if(c.messages.filter(m=>m.role==="user").length===1)c.title=text.slice(0,34)+(text.length>34?"…":"");
 input.value="";input.style.height="auto";$("#sendBtn").textContent="↑";$("#welcome").style.display="none";const answer=makeMessage("assistant","");answer.textContent="در حال فکر کردن";answer.classList.add("thinking");busy=true;$("#sendBtn").disabled=true;aborter=new AbortController();const p=data.provider,model=getModelId()||data.model;
try{if(!model)throw Error("مدلی انتخاب نشده؛ از بالای صفحه فهرست مدل‌ها را بارگذاری کن.");const url=WORKER+"/chat/completions?provider="+encodeURIComponent(p);const messages=c.messages.map(m=>({role:m.role,content:m.content}));const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","Accept":"text/event-stream, application/json"},body:JSON.stringify({model,messages,stream:true}),signal:aborter.signal});if(!res.ok){let detail="";try{const j=await res.json();detail=j.error?.message||j.message||""}catch{}throw Error(detail||"خطای سرور "+res.status)}
let full="";
const contentType=res.headers.get("content-type")||"";
if(contentType.includes("application/json")){
 const result=await res.json();
 full=result.choices?.[0]?.message?.content||result.choices?.[0]?.text||result.output||result.response||"";
 if(Array.isArray(full))full=full.map(x=>x.text||"").join("");
 if(typeof full!=="string")full=JSON.stringify(full);
 answer.classList.remove("thinking");answer.textContent="";
 for(let i=0;i<full.length;i+=5){answer.textContent=full.slice(0,i+5);scrollBottom();await new Promise(r=>setTimeout(r,8))}
}else{
 const reader=res.body.getReader(),decoder=new TextDecoder();let buffer="";
 answer.classList.remove("thinking");answer.textContent="";
 const consumeLine=line=>{const s=line.trim();if(!s.startsWith("data:"))return;const payload=s.slice(5).trim();if(!payload||payload==="[DONE]")return;try{const packet=JSON.parse(payload);const delta=packet.choices?.[0]?.delta?.content??packet.choices?.[0]?.message?.content??packet.choices?.[0]?.text;if(typeof delta==="string"){full+=delta;answer.textContent=full;scrollBottom()}else if(Array.isArray(delta)){const part=delta.map(x=>x.text||"").join("");full+=part;answer.textContent=full;scrollBottom()}}catch{}};
 while(true){const {value,done}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const lines=buffer.split("\n");buffer=lines.pop()||"";for(const line of lines)consumeLine(line)}
 if(buffer.trim())consumeLine(buffer);
}
if(!full)throw Error("مدل پاسخی برنگرداند.");c.messages.push({role:"assistant",content:full});addActions(answer,full);
}catch(e){if(e.name==="AbortError"){answer.classList.remove("thinking");answer.textContent="پاسخ متوقف شد."}else{answer.classList.remove("thinking");answer.textContent="خطا: "+e.message;answer.classList.add("error")}c.messages.push({role:"assistant",content:answer.textContent})}
finally{busy=false;$("#sendBtn").disabled=false;$("#sendBtn").textContent="↑";aborter=null;renderHistory();persist();scrollBottom();input.focus()}}
function addActions(el,text){const box=document.createElement("div");box.className="message-actions";const copy=document.createElement("button");copy.textContent="کپی";copy.onclick=async()=>{try{await navigator.clipboard.writeText(text);toast("پاسخ کپی شد")}catch{toast("کپی در این مرورگر پشتیبانی نشد")}};box.append(copy);el.append(box)}
$("#newChat").onclick=createChat;$("#sendBtn").onclick=send;$("#messageInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});$("#messageInput").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,150)+"px"});
$("#modelSelect").onclick=showPopover;$("#closeModelScreen").onclick=()=>$("#modelPopover").classList.remove("open");$("#providerSelect").onchange=()=>{data.provider=$("#providerSelect").value;data.model="";persist();updateModelLabel();renderModelCards()};$("#refreshModels").onclick=loadModels;$("#providerSettings").onclick=()=>openSettings("connection");
$("#openSettings").onclick=()=>openSettings();$("#openSettingsNav").onclick=()=>{closeSide();openSettings()};$("#closeSettings").onclick=closeSettings;$("#modalBackdrop").onclick=closeSettings;$$(".tab").forEach(t=>t.onclick=()=>{openSettings(t.dataset.tab)});
$("#saveSettings").onclick=()=>{data.provider=$("#providerSelect").value;persist();closeSettings();toast("تنظیمات ذخیره شد")};
$("#darkMode").onchange=e=>{document.body.classList.toggle("dark",e.target.checked);syncTheme();persist()};$("#themeBtn").onclick=()=>{document.body.classList.toggle("dark");syncTheme();persist()};$("#saveHistory").onchange=()=>{if(!$("#saveHistory").checked){localStorage.removeItem(DB);toast("ذخیره تاریخچه خاموش شد")}else persist()};
$("#clearChats").onclick=()=>{if(confirm("همه گفتگوها پاک شوند؟")){data.chats=[];data.active=null;renderAll();persist()}};$("#deleteAll").onclick=()=>{if(confirm("همه گفتگوها پاک شوند؟")){data.chats=[];data.active=null;renderAll();persist();closeSettings()}};
$("#attachBtn").onclick=()=>$("#fileInput").click();$("#fileInput").onchange=e=>{const f=e.target.files[0];if(f){$("#attachName").textContent=f.name;toast("پیوست فایل در این نسخه فقط انتخاب می‌شود؛ ارسال فایل فعال نیست.")}};
$$(".prompt-card").forEach(b=>b.onclick=()=>{$("#messageInput").value=b.dataset.prompt;$("#messageInput").focus();$("#messageInput").dispatchEvent(new Event("input"))});
function closeSide(){$("#sidebar").classList.remove("open");$("#scrim").classList.remove("open")}$("#openSide").onclick=()=>{$("#sidebar").classList.add("open");$("#scrim").classList.add("open")};$("#closeSide").onclick=closeSide;$("#scrim").onclick=closeSide;
document.addEventListener("click",e=>{if(!$("#modelPopover").contains(e.target)&&!$("#modelSelect").contains(e.target))$("#modelPopover").classList.remove("open")});
read();$("#providerSelect").value=data.provider;renderModelCards();
if(!data.chats.length)createChat();