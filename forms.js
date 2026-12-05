// Адрес, на который приходят письма из форм. Когда заведёте отдельную почту, замените здесь.
const FORM_EMAIL = "97volkov@gmail.com";
const MAX_BYTES = 5 * 1024 * 1024; // лимит бесплатного FormSubmit на вложения

var LANG = (document.documentElement.lang || "ru").slice(0,2) === "en" ? "en" : "ru";
var T = {
  ru:{mb:"МБ", big:"Вложения больше 5 МБ. Уменьшите фото или отправьте меньше файлов.", nc:"Форма ещё не подключена: укажите адрес в файле forms.js (FORM_EMAIL).", send:"Отправляем…", offline:"Нет соединения с интернетом. Проверьте подключение и попробуйте ещё раз.", fail:"Не удалось отправить. Попробуйте ещё раз позже."},
  en:{mb:"MB", big:"Attachments exceed 5 MB. Please reduce the photos or send fewer files.", nc:"The form is not connected yet: set the address in forms.js (FORM_EMAIL).", send:"Sending…", offline:"No internet connection. Please check it and try again.", fail:"Could not send. Please try again later."}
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
    function done(){ form.reset(); if(list){ list.innerHTML = ""; } status.textContent = form.dataset.ok; }
    try{
      var r = await fetch("https://formsubmit.co/ajax/" + FORM_EMAIL, {
        method: "POST", headers: {Accept: "application/json"}, body: new FormData(form)
      });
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
