{
/* Telt dit bezoek mee, zonder cookies en zonder iemand te herkennen: alleen de pagina en waar je vandaan komt (LinkedIn, Google...) */
const tel=()=>{if(navigator.webdriver||/^(reload|back_forward)$/.test(performance.getEntriesByType('navigation')[0]?.type))return;
 let h='';try{h=new URL(document.referrer).host}catch{}
 const m=(new URLSearchParams(location.search).get('utm_source')||'').toLowerCase(),r=document.referrer,a=navigator.userAgent,
 bron=h==location.host?'':/LinkedInApp/.test(a)||/(^|\.)(linkedin\.com|lnkd\.in)$/.test(h)||/linkedin/.test(m+r)?'linkedin':/(chatgpt|openai|perplexity|claude|gemini|copilot)/.test(h+m)?'ai':/(^|\.)google\.[a-z.]+$/.test(h)||/googlequicksearchbox/.test(r)?'google':/(^|\.)(bing\.com|duckduckgo\.com|ecosia\.org|yahoo\.com|startpage\.com|qwant\.com|search\.brave\.com)$/.test(h)?'zoek':/FBAN|FBAV|Instagram/.test(a)||/(^|\.)(facebook\.com|instagram\.com|threads\.net|threads\.com|t\.co|x\.com|reddit\.com|pinterest\.[a-z.]+)$/.test(h)?'social':/whatsapp|^android-app:/.test(r+h+m)?'app':h?'anders':'direct';
 fetch('%%OPSLAG%%/api/tel',{method:'POST',mode:'no-cors',credentials:'omit',keepalive:true,body:'%%PAGINA%%'+(bron?' '+bron:'')}).catch(()=>{})};
const straks=()=>setTimeout(tel,1500);
document.readyState=='complete'?straks():addEventListener('load',straks);
}
