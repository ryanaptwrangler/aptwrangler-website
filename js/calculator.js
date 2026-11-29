/* Apartment Wrangler — net effective rent calculator */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var rent = $("calc-rent"), term = $("calc-term"), free = $("calc-free");
  var disc = $("calc-discount"), gift = $("calc-gift");
  if (!rent) return;

  var out = {
    net: $("out-net"), sub: $("out-sub"), rent: $("out-rent"), specials: $("out-specials"),
    totalLabel: $("out-total-label"), total: $("out-total"), save: $("out-save"), warn: $("calc-warn")
  };
  var unit = "weeks";

  function num(el) {
    var v = parseFloat(String(el.value).replace(/[^0-9.]/g, ""));
    return isFinite(v) && v > 0 ? v : 0;
  }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

  function setUnit(next, convert) {
    if (next === unit) return;
    if (convert && free.value !== "") {
      var f = num(free);
      free.value = next === "months" ? +(f / 4).toFixed(2) : +(f * 4).toFixed(2);
    }
    unit = next;
    document.querySelectorAll("[data-unit]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.unit === unit ? "true" : "false");
    });
    $("free-label").textContent = unit === "weeks" ? "Free weeks" : "Free months";
    $("chips-weeks").hidden = unit !== "weeks";
    $("chips-months").hidden = unit !== "months";
    update();
  }

  function update() {
    var r = num(rent), t = Math.round(num(term)), f = num(free), d = num(disc), g = num(gift);
    var freeMonths = unit === "weeks" ? f / 4 : f;
    var specials = r * freeMonths + d + g;

    document.querySelectorAll(".chip[data-free]").forEach(function (c) {
      c.setAttribute("aria-pressed", Number(c.dataset.free) === f ? "true" : "false");
    });
    document.querySelectorAll(".chip[data-term]").forEach(function (c) {
      c.setAttribute("aria-pressed", Number(c.dataset.term) === t ? "true" : "false");
    });

    out.warn.textContent = "";
    if (!r || !t) {
      out.net.textContent = "$0";
      out.sub.textContent = "Enter your rent and lease term to see your estimate.";
      out.rent.textContent = money(r);
      out.specials.textContent = money(specials);
      out.totalLabel.textContent = "Total over the lease";
      out.total.textContent = "$0";
      out.save.textContent = "";
      return;
    }
    if (freeMonths > t) out.warn.textContent = "The free time is longer than the lease. Check your numbers.";

    var total = Math.max(r * t - specials, 0);
    var net = total / t;
    out.net.textContent = money(net);
    out.sub.textContent = "a month on average, across the whole lease";
    out.rent.textContent = money(r);
    out.specials.textContent = money(specials);
    out.totalLabel.textContent = "Total over " + t + (t === 1 ? " month" : " months");
    out.total.textContent = money(total);
    out.save.textContent = (net < r && freeMonths <= t) ? "That's " + money(r - net) + " less a month than the listed rent." : "";
  }

  // Unit toggle and quick picks
  document.querySelectorAll("[data-unit]").forEach(function (b) {
    b.addEventListener("click", function () { setUnit(b.dataset.unit, true); });
  });
  document.querySelectorAll(".chip[data-free]").forEach(function (c) {
    c.addEventListener("click", function () { free.value = c.dataset.free === "0" ? "" : c.dataset.free; update(); });
  });
  document.querySelectorAll(".chip[data-term]").forEach(function (c) {
    c.addEventListener("click", function () { term.value = c.dataset.term; update(); });
  });
  [rent, term, free, disc, gift].forEach(function (el) { el.addEventListener("input", update); });

  // Show or hide the dollar discount fields
  var more = $("calc-more"), extras = $("calc-extras");
  more.addEventListener("click", function () {
    var open = more.getAttribute("aria-expanded") === "true";
    more.setAttribute("aria-expanded", open ? "false" : "true");
    extras.hidden = open;
    more.textContent = open ? "+ Add a dollar discount or gift card" : "− Hide dollar discount and gift card";
    if (!open) disc.focus();
  });

  // Copy a link that reopens the calculator with these numbers
  var copyBtn = $("calc-copy"), copyBox = $("calc-copy-box");
  copyBtn.addEventListener("click", function () {
    var p = new URLSearchParams();
    if (num(rent)) p.set("rent", num(rent));
    if (num(term)) p.set("term", Math.round(num(term)));
    if (num(free)) { p.set("free", num(free)); p.set("unit", unit); }
    if (num(disc)) p.set("discount", num(disc));
    if (num(gift)) p.set("gift", num(gift));
    var link = location.origin + location.pathname + "?" + p.toString() + "#calculator";
    var done = function () {
      copyBtn.textContent = "Link copied";
      setTimeout(function () { copyBtn.textContent = "Copy a link with these numbers"; }, 2200);
    };
    var fallback = function () { copyBox.hidden = false; copyBox.value = link; copyBox.select(); };
    try {
      if (navigator.clipboard && location.protocol.indexOf("http") === 0) {
        navigator.clipboard.writeText(link).then(done, fallback);
      } else { fallback(); }
    } catch (e) { fallback(); }
  });

  // Load numbers from a shared link
  try {
    var q = new URLSearchParams(location.search);
    if (q.get("rent")) rent.value = q.get("rent");
    if (q.get("term")) term.value = q.get("term");
    if (q.get("unit") === "months") setUnit("months", false);
    if (q.get("free")) free.value = q.get("free");
    if (q.get("discount") || q.get("gift")) {
      disc.value = q.get("discount") || ""; gift.value = q.get("gift") || "";
      more.click();
    }
  } catch (e) { /* ignore a bad link */ }

  update();
})();
