const $ = (s) => document.querySelector(s);
let quality = "480";
let lang = "ar";
const translations = {
  ar: {
    eyebrow:"سريع، بسيط، وبدون تعقيد", headline:'حمّل فيديوهاتك<br><span>بسهولة.</span>',
    subhead:"الصق رابط منشور أو Reel عام من إنستغرام، واختر الجودة المناسبة.",
    urlLabel:"رابط إنستغرام",paste:"لصق",qualityLabel:"اختر الجودة",
    qualityHint:"بحسب توفر الفيديو الأصلي",free:"مجاني",ad:"إعلان",download:"استخراج الفيديو",
    publicOnly:"للروابط العامة فقط",noLogin:"لا نطلب كلمة مرورك",mobile:"متوافق مع الهاتف",
    howTitle:"ثلاث خطوات فقط",step1Title:"انسخ الرابط",step1Text:"انسخ رابط Reel أو منشور عام من إنستغرام.",
    step2Title:"اختر الجودة",step2Text:"اختر الجودة المتاحة. جودة HD تتطلب إعلاناً مكافأً بعد تفعيله.",
    step3Title:"حمّل الفيديو",step3Text:"افتح رابط التنزيل واحفظ الفيديو على جهازك.",
    footerNote:"استخدم الخدمة للمحتوى الذي تملك حق تنزيله أو إذناً بتنزيله.",
    downloadReady:"فتح رابط التحميل",pasteFail:"تعذر الوصول إلى الحافظة. الصق الرابط يدوياً.",
    invalid:"أدخل رابط إنستغرام عاماً صالحاً.",working:"جارٍ تجهيز رابط الفيديو…",
    providerMissing:"الواجهة تعمل، لكن لم يتم ربط مزود معالجة فيديو بعد. راجع ملف README.",
    hdLocked:"جودة HD تحتاج إلى تكامل إعلان مكافأ والتحقق منه قبل فتحها.",
    genericError:"حدث خطأ. حاول مرة أخرى."
  },
  en: {
    eyebrow:"Fast, simple, and straightforward",headline:'Download videos<br><span>with ease.</span>',
    subhead:"Paste a public Instagram post or Reel link and choose your quality.",
    urlLabel:"Instagram link",paste:"Paste",qualityLabel:"Choose quality",
    qualityHint:"Depending on the original video",free:"Free",ad:"Ad",download:"Get video",
    publicOnly:"Public links only",noLogin:"We never ask for your password",mobile:"Mobile friendly",
    howTitle:"Three simple steps",step1Title:"Copy the link",step1Text:"Copy a public Instagram Reel or post link.",
    step2Title:"Choose quality",step2Text:"Choose an available quality. HD requires a verified rewarded ad integration.",
    step3Title:"Download",step3Text:"Open the download link and save the video to your device.",
    footerNote:"Only use this service for content you own or are authorized to download.",
    downloadReady:"Open download link",pasteFail:"Clipboard unavailable. Paste the link manually.",
    invalid:"Enter a valid public Instagram link.",working:"Preparing your video link…",
    providerMissing:"The interface is running, but no video provider is connected yet. See README.",
    hdLocked:"HD requires a verified rewarded-ad integration before it can be unlocked.",
    genericError:"Something went wrong. Please try again."
  }
};
function t(key){return translations[lang][key] || key}
function setStatus(message, error=false){$("#status").textContent=message;$("#status").classList.toggle("error",error)}
function setLang(next){
  lang=next;document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const value=t(el.dataset.i18n);
    if(el.tagName==="H1") el.innerHTML=value; else el.textContent=value;
  });
  $("#langBtn").textContent=lang==="ar"?"English":"العربية";
  $("#videoUrl").placeholder=lang==="ar"?"https://www.instagram.com/reel/...":"https://www.instagram.com/reel/...";
}
$("#langBtn").addEventListener("click",()=>setLang(lang==="ar"?"en":"ar"));
$("#themeBtn").addEventListener("click",()=>document.body.classList.toggle("light"));
$("#year").textContent=new Date().getFullYear();
document.querySelectorAll(".quality").forEach(button=>button.addEventListener("click",()=>{
  quality=button.dataset.quality;
  document.querySelectorAll(".quality").forEach(b=>b.classList.toggle("selected",b===button));
  $("#resultLink").hidden=true;setStatus("");
}));
$("#pasteBtn").addEventListener("click",async()=>{
  try{$("#videoUrl").value=await navigator.clipboard.readText();$("#videoUrl").focus()}
  catch{setStatus(t("pasteFail"),true)}
});
$("#downloadForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const url=$("#videoUrl").value.trim();
  if(!url){setStatus(t("invalid"),true);return}
  if(["720","1080"].includes(quality)){setStatus(t("hdLocked"),true);return}
  const button=$("#submitBtn");button.disabled=true;$("#resultLink").hidden=true;setStatus(t("working"));
  try{
    const response=await fetch("/api/extract",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({url,quality})});
    const data=await response.json();
    if(!response.ok){
      const message=data.error==="PROVIDER_NOT_CONFIGURED"?t("providerMissing"):data.message||t("genericError");
      throw new Error(message);
    }
    $("#resultLink").href=data.downloadUrl;$("#resultLink").hidden=false;setStatus("");
  }catch(error){setStatus(error.message||t("genericError"),true)}
  finally{button.disabled=false}
});
setLang("ar");


// VIDORA FINAL ACCENT CONTROLLER
(() => {
  const selector = document.getElementById("accentSelect");
  if (!selector) return;

  const allowed = [
    "#D4AF37", "#3B82F6", "#A855F7",
    "#22C55E", "#EF4444"
  ];

  function applyAccent(color) {
    if (!allowed.includes(color)) color = "#D4AF37";
    document.documentElement.style.setProperty("--accent", color);
    document.documentElement.style.setProperty(
      "--accent-soft",
      color + "24"
    );
    selector.value = color;
  }

  const saved = localStorage.getItem("vidora-accent");
  applyAccent(saved || "#D4AF37");

  selector.addEventListener("change", () => {
    applyAccent(selector.value);
    localStorage.setItem("vidora-accent", selector.value);
  });
})();
