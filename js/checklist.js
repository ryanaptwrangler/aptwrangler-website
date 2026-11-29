(function () {
  // ---- checklists: progress saved on this device
  var tools = document.querySelector(".check-tools");
  if (tools) {
    var key = "aw-check-" + tools.getAttribute("data-key");
    var boxes = Array.prototype.slice.call(document.querySelectorAll(".check-list input[type=checkbox]"));
    var count = tools.querySelector(".check-count");
    var bar = tools.querySelector(".check-bar span");
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (e) { saved = {}; }
    boxes.forEach(function (b) { b.checked = !!saved[b.getAttribute("data-id")]; });

    function update() {
      var done = 0, state = {};
      boxes.forEach(function (b) { if (b.checked) { done++; state[b.getAttribute("data-id")] = 1; } });
      count.textContent = done + " of " + boxes.length + " done";
      bar.style.width = (boxes.length ? done / boxes.length * 100 : 0) + "%";
      try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) {}
    }
    boxes.forEach(function (b) { b.addEventListener("change", update); });
    tools.querySelector("[data-print]").addEventListener("click", function () { window.print(); });
    tools.querySelector("[data-reset]").addEventListener("click", function () {
      boxes.forEach(function (b) { b.checked = false; });
      update();
    });
    update();
  }

  // ---- copy the message template
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var ta = document.getElementById(btn.getAttribute("data-copy"));
      var done = btn.parentNode.querySelector(".ask-done");
      function ok() { if (done) { done.textContent = "Copied"; setTimeout(function () { done.textContent = ""; }, 2500); } }
      function fallback() { ta.focus(); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) { if (done) done.textContent = "Select the text and copy it"; } }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(ok, fallback);
      } else { fallback(); }
    });
  });

  // ---- move-in cost worksheet
  var ws = document.getElementById("ws");
  if (ws) {
    var fmt = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
    var num = function (name) { var v = parseFloat(ws.elements[name].value); return isFinite(v) && v > 0 ? v : 0; };
    var out = function (k, v) { ws.querySelector('[data-out="' + k + '"]').textContent = fmt(v); };
    function calc() {
      var rent = num("rent"), addons = num("addons"), fees = num("fees"), deposits = num("deposits");
      var months = Math.max(1, Math.round(num("months")) || 1), weeks = num("weeks");
      var free = Math.min(rent * 12 / 52 * weeks, rent * months);
      var total = rent * months - free + addons * months + fees;
      out("movein", rent + addons + fees + deposits);
      out("monthly", rent + addons);
      out("effective", total / months);
      out("total", total);
    }
    ws.addEventListener("input", calc);
    calc();
  }
})();
