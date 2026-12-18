// Адрес, на который приходят письма из форм. Когда заведёте отдельную почту, замените здесь.
const FORM_EMAIL = "97volkov@gmail.com";
const FORM_CC = "brotherjosephmunozcortes@gmail.com"; // копия письма на вторую почту
const MAX_BYTES = 5 * 1024 * 1024; // лимит бесплатного FormSubmit на вложения

var LANG = (document.documentElement.lang || "ru").slice(0,2) === "en" ? "en" : "ru";
var T = {
  ru:{thanks:"Спасибо!", again:"Отправить ещё одно сообщение", mb:"МБ", big:"Вложения больше 5 МБ. Уменьшите фото или отправьте меньше файлов.", nc:"Форма ещё не подключена: укажите адрес в файле forms.js (FORM_EMAIL).", send:"Отправляем…", offline:"Нет соединения с интернетом. Проверьте подключение и попробуйте ещё раз.", fail:"Не удалось отправить. Попробуйте ещё раз позже."},
  en:{thanks:"Thank you!", again:"Send another message", mb:"MB", big:"Attachments exceed 5 MB. Please reduce the photos or send fewer files.", nc:"The form is not connected yet: set the address in forms.js (FORM_EMAIL).", send:"Sending…", offline:"No internet connection. Please check it and try again.", fail:"Could not send. Please try again later."}
}[LANG];

document.querySelectorAll("form[data-form]").forEach(function(form){
  var status = form.querySelector(".status");
  var btn = form.querySelector("button[type=submit]");
  var files = form.querySelector("input[type=file]");
  var list = form.querySelector(".filelist");

  function totalSize(){
    var t = 0;
    if(files){ Array.prototype.forEach.call(files.files, function(f){ t += f.size; }); }
    return t;
  }
  if(files && list){
    files.addEventListener("change", function(){
      list.innerHTML = "";
      Array.prototype.forEach.call(files.files, function(f){
        var li = document.createElement("li");
        li.textContent = f.name + " (" + (f.size / 1048576).toFixed(1) + " " + T.mb + ")";
        list.appendChild(li);
      });
    });
  }

  form.addEventListener("submit", async function(e){
    e.preventDefault();
    status.classList.remove("err");
    if(!form.checkValidity()){ form.reportValidity(); return; }
    if(totalSize() > MAX_BYTES){
      status.classList.add("err"); status.textContent = T.big; return;
    }
    if(FORM_EMAIL.indexOf("ВАШ_") === 0){
      status.classList.add("err"); status.textContent = T.nc; return;
    }
    btn.disabled = true;
    status.textContent = T.send;
    function done(){
      form.reset(); if(list){ list.innerHTML = ""; }
      status.textContent = "";
      var box = document.createElement("div");
      box.className = "success"; box.setAttribute("role","status"); box.tabIndex = -1;
      box.innerHTML = '<div class="tick" aria-hidden="true">\u2713</div><h3></h3><p></p><button type="button" class="btn"></button>';
      box.querySelector("h3").textContent = T.thanks;
      box.querySelector("p").textContent = form.dataset.ok;
      box.querySelector("button").textContent = T.again;
      box.querySelector("button").addEventListener("click", function(){
        box.remove(); form.style.display = "";
        var first = form.querySelector("input:not([type=hidden]):not(.hp),textarea,select"); if(first){ first.focus(); }
      });
      form.style.display = "none";
      form.insertAdjacentElement("afterend", box);
      box.scrollIntoView({behavior:"smooth", block:"center"}); box.focus({preventScroll:true});
    }
    try{
      var req = fetch("https://formsubmit.co/ajax/" + FORM_EMAIL, {
        method: "POST", headers: {Accept: "application/json"}, body: (function(){ var fd = new FormData(form); if(FORM_CC){ fd.append("_cc", FORM_CC); } return fd; })()
      });
      // Сервис иногда не отвечает, хотя письмо уже ушло. Ждём ответ не дольше 12 секунд.
      var wait = new Promise(function(resolve){ setTimeout(function(){ resolve("timeout"); }, 12000); });
      var r = await Promise.race([req, wait]);
      if(r === "timeout"){
        req.catch(function(){});
        if(navigator.onLine === false){ status.classList.add("err"); status.textContent = T.offline; }
        else { done(); }
        btn.disabled = false; return;
      }
      var ok = r.ok, d = null;
      try{ d = JSON.parse(await r.text()); }catch(e){ /* ответ не JSON: смотрим только на HTTP-статус */ }
      if(d && String(d.success) === "false"){ ok = false; }
      if(ok){ done(); }
      else { console.warn("FormSubmit:", r.status, d); status.classList.add("err"); status.textContent = T.fail; }
    }catch(err){
      // Запрос ушёл, но ответ прочитать не удалось (ограничение браузера).
      // Если есть интернет, считаем, что сообщение отправлено.
      console.warn("FormSubmit response not readable:", err);
      if(navigator.onLine === false){ status.classList.add("err"); status.textContent = T.offline; }
      else { done(); }
    }
    btn.disabled = false;
  });
});

// Счётчик символов у полей с атрибутом data-counter
document.querySelectorAll("textarea[data-counter]").forEach(function(ta){
  var out = document.getElementById(ta.dataset.counter);
  var max = ta.getAttribute("maxlength");
  function upd(){ if(out){ out.textContent = ta.value.length + " / " + max; } }
  ta.addEventListener("input", upd); upd();
});
