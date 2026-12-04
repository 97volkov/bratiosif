// Адрес, на который приходят письма из форм. Когда заведёте отдельную почту, замените здесь.
const FORM_EMAIL = "97volkov@gmail.com";
const MAX_BYTES = 5 * 1024 * 1024; // лимит бесплатного FormSubmit на вложения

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
        li.textContent = f.name + " (" + (f.size / 1048576).toFixed(1) + " МБ)";
        list.appendChild(li);
      });
    });
  }

  form.addEventListener("submit", async function(e){
    e.preventDefault();
    status.classList.remove("err");
    if(!form.checkValidity()){ form.reportValidity(); return; }
    if(totalSize() > MAX_BYTES){
      status.classList.add("err");
      status.textContent = "Вложения больше 5 МБ. Уменьшите фото или отправьте меньше файлов.";
      return;
    }
    if(FORM_EMAIL.indexOf("ВАШ_") === 0){
      status.classList.add("err");
      status.textContent = "Форма ещё не подключена: укажите адрес в файле forms.js (FORM_EMAIL).";
      return;
    }
    btn.disabled = true;
    status.textContent = "Отправляем…";
    try{
      var r = await fetch("https://formsubmit.co/ajax/" + FORM_EMAIL, {
        method: "POST", headers: {Accept: "application/json"}, body: new FormData(form)
      });
      var d = await r.json();
      if(r.ok && String(d.success) === "true"){
        form.reset(); if(list){ list.innerHTML = ""; }
        status.textContent = form.dataset.ok;
      } else { throw new Error("fail"); }
    }catch(err){
      status.classList.add("err");
      status.textContent = "Не удалось отправить. Попробуйте ещё раз позже.";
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
