import { timingSafeEqual } from 'node:crypto';
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
export default async req=>{
 if(req.method!=='POST')return reply({error:'Método no permitido'},405);
 const key=process.env.OPENAI_API_KEY, password=process.env.APP_PASSWORD;
 if(!key||!password)return reply({error:'El administrador debe configurar la API y la contraseña en Netlify.'},503);
 const a=Buffer.from(req.headers.get('x-app-password')||''),b=Buffer.from(password);
 if(a.length!==b.length||!timingSafeEqual(a,b))return reply({error:'Contraseña incorrecta. Vuelve a enviar la pregunta.'},401);
 try{
 const raw=await req.text();if(raw.length>100000)return reply({error:'Conversación demasiado extensa. Abre un chat nuevo.'},400);
 const {subject,topic,level,messages}=JSON.parse(raw);
 if(!Array.isArray(messages)||!messages.length||messages.length>30||messages.some(m=>!['user','assistant'].includes(m.role)||typeof m.content!=='string')||messages.at(-1).role!=='user')return reply({error:'Consulta inválida'},400);
 const instructions=`Eres un tutor universitario de primero de Medicina de la Universidad de Granada. Asignatura: ${String(subject).slice(0,200)}. Tema orientativo: ${String(topic).slice(0,150)}. Estilo: ${String(level).slice(0,100)}. Responde en español, con precisión científica, razonamiento pedagógico y ejemplos cuando ayuden. Responde preguntas libres y sus seguimientos. Corrige premisas falsas, distingue hechos de incertidumbres, no inventes citas ni afirmes tener acceso a apuntes o guías no proporcionados. Usa Markdown sencillo, títulos, listas y negritas. Si es un test, explica la respuesta correcta y los distractores relevantes. No diagnostiques ni prescribas tratamientos personales.`;
 const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1',instructions,input:messages,max_output_tokens:3500,store:false})});
 const d=await r.json();if(!r.ok){console.error('OpenAI status',r.status);return reply({error:r.status===429?'Límite de API o saldo insuficiente.':'No se pudo consultar el modelo. Revisa la clave y el modelo configurado.'},502)}
 const answer=(d.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n');if(!answer)return reply({error:'El modelo no devolvió texto. Inténtalo de nuevo.'},502);return reply({answer});
 }catch{return reply({error:'No se pudo procesar la consulta.'},500)}
};
