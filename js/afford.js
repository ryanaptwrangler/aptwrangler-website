/* Apartment Wrangler — "What can I afford?" calculator (3x income rule) */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var income = $("aff-income"), target = $("aff-target");
  if (!income) return;

  var period = "month";
  var out = {
    max: $("aff-max"), sub: $("aff-sub"), monthly: $("aff-monthly"), comfy: $("aff-comfy"),
    needLabel: $("aff-need-label"), need: $("aff-need"), verdict: $("aff-verdict")
  };

  function num(el) {
    var v = parseFloat(String(el.value).replace(/[^0-9.]/g, ""));
    return isFinite(v) && v > 0 ? v : 0;
  }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

  function update() {
    var raw = num(income);
    var monthly = period === "year" ? raw / 12 : raw;
    var max = monthly / 3;
    var comfy = monthly * 0.25;
    var t = num(target);

    out.monthly.textContent = money(monthly);
    out.comfy.textContent = money(comfy);

    if (!monthly) {
      out.max.textContent = "$0";
      out.sub.textContent = "Enter your income to see your budget.";
      out.needLabel.textContent = "Income needed for this rent";
      out.need.textContent = "$0";
      out.verdict.textContent = "";
      return;
    }
    out.max.textContent = money(max);
    out.sub.textContent = "a month, using the 3x income rule";

    var rentToCheck = t || Math.round(max);
    out.needLabel.textContent = "Income needed for " + money(rentToCheck) + " rent";
    out.need.textContent = money(rentToCheck * 3) + "/mo";

    if (t) {
      out.verdict.textContent = t <= max
        ? "Good news: your income meets the 3x rule for " + money(t) + " rent."
        : "For " + money(t) + " rent, most properties want " + money(t * 3) + " a month. A co-applicant or guarantor could help.";
    } else {
      out.verdict.textContent = "";
    }
  }

  document.querySelectorAll("[data-period]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.dataset.period === period) return;
      var v = num(income);
      if (v) income.value = b.dataset.period === "year" ? Math.round(v * 12) : Math.round(v / 12);
      period = b.dataset.period;
      document.querySelectorAll("[data-period]").forEach(function (x) {
        x.setAttribute("aria-pressed", x.dataset.period === period ? "true" : "false");
      });
      $("aff-income-label").textContent = period === "year" ? "Gross yearly income (before taxes)" : "Gross monthly income (before taxes)";
      update();
    });
  });

  var more = $("aff-more"), extras = $("aff-extras");
  more.addEventListener("click", function () {
    var open = more.getAttribute("aria-expanded") === "true";
    more.setAttribute("aria-expanded", open ? "false" : "true");
    extras.hidden = open;
    more.textContent = open ? "+ Check a specific rent" : "− Hide specific rent";
    if (open) { target.value = ""; update(); } else { target.focus(); }
  });

  [income, target].forEach(function (el) { el.addEventListener("input", update); });
  update();
})();
