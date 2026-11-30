const $ = (id) => document.getElementById(id);
const state = { tools: { price:false, design:false, assistant:false }, lessons: [], plan:"Inicial" };
const views = ["inicio","precios","diseno","asesor","aprende","crece","planes"];
const names = {inicio:"Inicio",precios:"Impulsa Precios",diseno:"Impulsa Diseño",asesor:"Asistente IA",aprende:"Academia",crece:"Mi crecimiento",planes:"Planes"};
let toastTimer;
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600)}
function showView(view){
  if(!views.includes(view)) return;
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${view}`));
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  $("pageName").textContent=names[view];
  $("sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
  if(view==="crece"||view==="inicio") updateProgress();
}
document.querySelectorAll("[data-view]").forEach(el=>el.addEventListener("click",()=>showView(el.dataset.view)));
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.addEventListener("click",e=>{if(window.innerWidth<=760 && $("sidebar").classList.contains("open") && !$("sidebar").contains(e.target) && !e.target.closest("#menuToggle")) $("sidebar").classList.remove("open")});
function money(value){return new Intl.NumberFormat("es-MX",{style:"currency",currency:"MXN"}).format(value)}
function markTool(tool){state.tools[tool]=true;updateProgress()}
$("calculateBtn").addEventListener("click",()=>{
  const name=$("productName").value.trim()||"Tu producto";
  const materials=Number($("materialCost").value), other=Number($("otherCost").value), units=Number($("units").value), margin=Number($("margin").value);
  if(!Number.isFinite(materials)||materials<0||!Number.isFinite(other)||other<0||!Number.isFinite(units)||units<1||!Number.isFinite(margin)||margin<0){toast("Revisa los datos: utiliza cantidades válidas.");return}
  const cost=(materials+other)/units, price=cost*(1+margin/100), profit=price-cost;
  $("resultProduct").textContent=name;$("suggestedPrice").textContent=money(price);$("unitCost").textContent=money(cost);$("unitProfit").textContent=money(profit);
  $("priceTip").textContent=`Con estos datos, el costo estimado por unidad es ${money(cost)}. El precio sugerido aplica un incremento del ${margin}% sobre ese costo. Compara el resultado con tu mercado y considera tu tiempo de trabajo.`;
  markTool("price");toast("¡Cálculo realizado! Revisa tu estimación.");
});
$("designBtn").addEventListener("click",()=>{
  const product=$("designProduct").value.trim(), details=$("designDetails").value.trim(), style=$("designStyle").value;
  if(!product){toast("Escribe primero el nombre de tu producto.");$("designProduct").focus();return}
  const headlines={"Elegante y profesional":`${product}: calidad en cada detalle.`,"Juvenil y divertido":`¡Tu nuevo favorito puede ser ${product}!`,"Cálido y cercano":`Hecho con dedicación: ${product}.`,"Minimalista":`${product}. Simplemente especial.`};
  $("adHeadline").textContent=headlines[style];
  $("adBody").textContent=(details?details+". ":"")+`Descubre ${product} y conoce todo lo que lo hace especial. Escríbenos para obtener más información.`;
  $("adCta").textContent="¡Conócelo hoy!";
  markTool("design");toast("Tu propuesta publicitaria está lista.");
});
$("copyAdBtn").addEventListener("click",async()=>{
  const text=`${$("adHeadline").textContent}\n\n${$("adBody").textContent}\n\n${$("adCta").textContent}`;
  try{await navigator.clipboard.writeText(text);toast("Texto copiado.");}catch(e){toast("Tu navegador no permitió copiar. Selecciona el texto de la vista previa.");}
});
const lessons={
  costos:{title:"Conoce tus costos",body:"El costo reúne los recursos que utilizas para elaborar o conseguir un producto. Separa costos directos (ingredientes o materiales) y otros gastos (empaque, transporte, comisiones). Divide el costo total entre las unidades producidas para estimar el costo por unidad. No olvides valorar tu tiempo de trabajo."},
  clientes:{title:"Conoce a tus clientes",body:"Un cliente potencial es una persona que puede necesitar o disfrutar tu producto. Piensa qué problema resuelves, qué características valora esa persona y dónde suele buscar productos. Escuchar preguntas y comentarios te ayuda a mejorar tu oferta sin asumir que todos quieren lo mismo."},
  metas:{title:"Planea tus metas",body:"Una meta útil es clara y medible. En lugar de decir “quiero vender más”, plantea una acción concreta, como presentar tu catálogo a diez posibles clientes durante la semana. Revisa qué funcionó, aprende de los resultados y ajusta tu siguiente paso."}
};
let currentLesson="costos";
document.querySelectorAll(".lesson-btn").forEach(btn=>btn.addEventListener("click",()=>{
  currentLesson=btn.dataset.lesson;const lesson=lessons[currentLesson];
  $("lessonBox").querySelector("h3").textContent=lesson.title;$("lessonBox").querySelector("p").textContent=lesson.body;
  $("lessonBox").scrollIntoView({behavior:"smooth",block:"center"});
}));
$("completeLesson").addEventListener("click",()=>{
  if(!state.lessons.includes(currentLesson))state.lessons.push(currentLesson);
  updateProgress();toast("Lección marcada como completada.");
});
const suggestions=document.querySelectorAll(".suggestion");
suggestions.forEach(btn=>btn.addEventListener("click",()=>{ $("chatInput").value=btn.textContent; $("chatForm").requestSubmit(); }));
function assistantReply(question){
  const q=question.toLowerCase();
  if(q.includes("cliente")||q.includes("vender"))return "Empieza por definir quién podría necesitar tu producto. Después, prepara una descripción clara, toma fotografías honestas y comparte tu oferta en los espacios donde esas personas suelen informarse. Pide opiniones y registra qué publicaciones generan más consultas.";
  if(q.includes("gasto")||q.includes("costo")||q.includes("dinero"))return "Te recomiendo registrar cada entrada y salida de dinero, incluso las pequeñas. Separa el dinero del negocio del personal, calcula el costo por unidad y revisa tus números semanalmente. La calculadora de Impulsa Precios puede ayudarte con una primera estimación.";
  if(q.includes("promoc")||q.includes("public"))return "Prueba una publicación que incluya: nombre del producto, beneficio principal, una fotografía real, precio o forma de cotizar y una manera sencilla de contactarte. Mantén un mensaje claro y evita prometer algo que tu producto no ofrece.";
  if(q.includes("precio"))return "Para estimar un precio, suma los costos de materiales y otros gastos, divide entre las unidades que produces y añade un margen. También compara con opciones similares y considera tu tiempo, comisiones e impuestos. Usa Impulsa Precios como punto de partida.";
  return "Una buena forma de avanzar es definir el reto más importante de tu negocio, reunir información y probar una acción pequeña. Puedes comenzar por calcular costos, conocer a tus clientes o preparar una publicación. ¿Cuál de esas áreas te gustaría trabajar primero?";
}
$("chatForm").addEventListener("submit",e=>{
  e.preventDefault();const input=$("chatInput"),question=input.value.trim();if(!question)return;
  addMessage(question,"user");input.value="";
  setTimeout(()=>{addMessage(assistantReply(question),"assistant");markTool("assistant")},350);
});
function addMessage(text,role){const node=document.createElement("div");node.className=`message ${role}`;node.textContent=text;$("chatMessages").appendChild(node);$("chatMessages").scrollTop=$("chatMessages").scrollHeight}
document.querySelectorAll(".plan-select").forEach(btn=>btn.addEventListener("click",()=>{
  state.plan=btn.dataset.plan;
  toast(state.plan==="Inicial"?"Estás viendo el plan Inicial.":`Has seleccionado ${state.plan}. Esta demo no procesa pagos.`);
  document.querySelector(".profile small").textContent=`Plan: ${state.plan}`;
}));
function updateProgress(){
  const toolsCount=Object.values(state.tools).filter(Boolean).length, lessonsCount=state.lessons.length;
  const completed=(toolsCount+lessonsCount), total=6, percent=Math.round(completed/total*100);
  $("progressBar").style.width=percent+"%";$("progressText").textContent=percent+"% completado";
  $("toolsUsed").textContent=toolsCount;$("lessonsDone").textContent=lessonsCount;$("growthPercent").textContent=percent+"%";
  $("growthBar").style.width=percent+"%";
  $("growthMessage").textContent=percent===0?"Empieza utilizando una herramienta o completando una lección.":percent<100?"¡Vas avanzando! Sigue explorando las herramientas y lecciones.":"¡Excelente! Has completado todas las actividades de esta demostración.";
  $("goalPrice").textContent=state.tools.price?"Completado":"Pendiente";$("goalPrice").classList.toggle("done",state.tools.price);
  $("goalDesign").textContent=state.tools.design?"Completado":"Pendiente";$("goalDesign").classList.toggle("done",state.tools.design);
  $("goalLesson").textContent=lessonsCount?"Completado":"Pendiente";$("goalLesson").classList.toggle("done",!!lessonsCount);
}
updateProgress();
