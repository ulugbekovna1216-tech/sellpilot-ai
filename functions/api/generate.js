// Cloudflare Pages Function: keeps the Gemini API key on the server.
const MODEL = "gemini-2.5-flash";
const cors = {"Content-Type":"application/json; charset=utf-8"};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:cors})}
export async function onRequestPost({request,env}) {
  if(!env.GEMINI_API_KEY) return json({error:"Server is missing GEMINI_API_KEY. Add it in Cloudflare Pages → Settings → Variables and Secrets."},503);
  let body; try { body=await request.json(); } catch { return json({error:"Invalid JSON request."},400); }
  const {task,language="en",product={},image=null}=body||{};
  if(!["listing","content","seo"].includes(task)) return json({error:"Unsupported AI task."},400);
  if(JSON.stringify(body).length>6_000_000) return json({error:"Request is too large. Use an image under 4 MB."},413);
  const langNames={en:"English",uz:"Uzbek",ru:"Russian"};
  const lang=langNames[language]||"English";
  let schema, instruction;
  if(task==="listing"){
    schema={name:"string",category:"string",title:"string",description:"string",features:["string"],benefits:["string"],keywords:["string"]};
    instruction=`Create an accurate marketplace product listing in ${lang}. Return JSON with keys name, category, title, description, features (array), benefits (array), keywords (array). Do not invent materials, dimensions, certifications, compatibility, origin, or performance claims. If the image or input does not establish a fact, omit it or describe it cautiously. Keep title concise and useful.`;
  } else if(task==="content") {
    schema={copy:"string",hashtags:["string"]};
    instruction=`Write persuasive but truthful ecommerce marketing copy in ${lang} for the requested channel and tone. Return JSON with copy and hashtags (array). Never invent product claims.`;
  } else {
    schema={title:"string",metaDescription:"string",keywords:["string"]};
    instruction=`Create search-friendly ecommerce metadata in ${lang}. Return JSON with title, metaDescription, keywords (array). Do not claim search volume or rankings.`;
  }
  const parts=[{text:instruction+"\nProduct data: "+JSON.stringify(product)+"\nOutput only valid JSON matching this shape: "+JSON.stringify(schema)}];
  if(image && image.data && image.mimeType && ["image/jpeg","image/png","image/webp"].includes(image.mimeType)) parts.push({inline_data:{mime_type:image.mimeType,data:image.data}});
  const url=`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
  let upstream;
  try {
    upstream=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},body:JSON.stringify({contents:[{role:"user",parts}],generationConfig:{responseMimeType:"application/json",temperature:0.4,maxOutputTokens:1200}})});
  } catch { return json({error:"Could not reach Gemini. Try again."},502); }
  const raw=await upstream.json().catch(()=>({}));
  if(!upstream.ok) return json({error:raw.error?.message||`Gemini returned HTTP ${upstream.status}. Check API key and model access.`},upstream.status===429?429:502);
  const text=raw.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"";
  try { return json(JSON.parse(text)); } catch { return json({error:"Gemini returned an unreadable response. Please try again."},502); }
}
