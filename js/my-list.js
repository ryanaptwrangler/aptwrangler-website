/* Apartment Wrangler — "My list" (Rope this one in)
 *
 * "Rope this one in" buttons add a listing to the visitor's list, saved in their
 * browser so it follows them from page to page. A "My list" tab opens a side panel
 * where they pick a size for each listing, remove ones they don't want, and send the
 * whole list at once. One submission goes to the same GoHighLevel webhook as the
 * quote form, marked source "Website - Rope list", so it's one contact, one card,
 * one welcome text and one email to Ryan with every listing in it.
 * Property names are never on the page; match each code (e.g. MCK-05) with your key file.
 */
(function () {
  var HOOK = "https://services.leadconnectorhq.com/hooks/WHKUKQos9AziAJ9Yhfwv/webhook-trigger/4c7565bc-16ab-4ea5-b865-f2f065e466ec";
  var PAID_HOOK = "https://services.leadconnectorhq.com/hooks/WHKUKQos9AziAJ9Yhfwv/webhook-trigger/44ffb61c-ddde-4b4a-8816-ce9cfad707e9";
  var FORM = "https://links.aptwrangler.com/widget/form/VxZiIbd6umNmF3Y8sCQv";
  var KEY = "aw_list", PAID_KEY = "aw_paid", MAX = 15, PAID_DAYS = 30;

  // ---------- storage ----------
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var list = load(KEY, []);
  if (!Array.isArray(list)) list = [];

  // Remember visitors who arrived from a paid ad, so a list they send later still counts as paid
  try {
    var q = new URLSearchParams(location.search);
    if (q.get("utm_medium") === "paid" || q.get("fbclid") || window.AW_PAID_HOOK) {
      var p = { t: Date.now() };
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"].forEach(function (k) { if (q.get(k)) p[k] = q.get(k); });
      save(PAID_KEY, p);
    }
  } catch (e) {}
  function paidInfo() {
    var p = load(PAID_KEY, null);
    return p && p.t && Date.now() - p.t < PAID_DAYS * 864e5 ? p : null;
  }

  function esc(s) { var d = document.createElement("div"); d.textContent = s == null ? "" : String(s); return d.innerHTML; }
  function find(ref) { for (var i = 0; i < list.length; i++) if (list[i].ref === ref) return i; return -1; }
  function sizesOf(item) { return (item.sizes || "").split(";").filter(Boolean).map(function (s) { var o = s.split("|"); return o[0] + " from " + o[1]; }); }

  // ---------- styles ----------
  var css = "" +
    ".awl-tab{position:fixed;right:1rem;bottom:1rem;z-index:60;display:flex;align-items:center;gap:.5rem;border:0;border-radius:999px;padding:.85rem 1.25rem;background:var(--sage-deep,#4D260C);color:var(--warm,#FBF8F2);font:600 1rem var(--body,system-ui);box-shadow:0 10px 30px rgba(47,52,49,.3);cursor:pointer}" +
    ".awl-tab[hidden]{display:none}.awl-tab:hover{background:var(--charcoal,#2F3431)}" +
    ".awl-count{display:inline-grid;place-items:center;min-width:1.6rem;height:1.6rem;border-radius:999px;background:var(--warm,#FBF8F2);color:var(--sage-deep,#4D260C);font-size:.9rem;padding:0 .4rem}" +
    ".awl-bump{animation:awlbump .5s ease}@keyframes awlbump{40%{transform:scale(1.12)}}" +
    ".awl-panel{position:fixed;inset:0 0 0 auto;margin:0 0 0 auto;width:min(440px,100vw);max-width:100vw;height:100%;max-height:100%;border:0;padding:0;background:var(--warm,#FBF8F2);color:var(--charcoal,#2F3431);box-shadow:-20px 0 60px rgba(47,52,49,.3)}" +
    ".awl-panel::backdrop{background:rgba(47,52,49,.45)}" +
    ".awl-inner{display:flex;flex-direction:column;height:100%}" +
    ".awl-head{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1.2rem 1.3rem;border-bottom:1px solid var(--line,#EBDDC6)}" +
    ".awl-head h2{font-size:1.6rem;margin:0}" +
    ".awl-x{width:40px;height:40px;flex:none;border-radius:50%;border:0;background:var(--sage-light,#F4E8D4);color:var(--charcoal,#2F3431);font-size:1.6rem;line-height:1;cursor:pointer}" +
    ".awl-body{flex:1;overflow:auto;padding:1rem 1.3rem 1.5rem}" +
    ".awl-empty{color:var(--ink-soft,#4F5652);padding:1rem 0}" +
    ".awl-items{list-style:none;margin:0;padding:0;display:grid;gap:.7rem}" +
    ".awl-item{background:var(--white,#fff);border:1px solid var(--line,#EBDDC6);border-radius:14px;padding:.9rem 1rem;display:grid;grid-template-columns:1fr auto;gap:.3rem .8rem;align-items:start}" +
    ".awl-item strong{font-size:1.05rem}.awl-meta{color:var(--ink-soft,#4F5652);font-size:.92rem;grid-column:1}" +
    ".awl-item select{grid-column:1/-1;margin-top:.35rem;width:100%;font:inherit;font-size:.95rem;padding:.55rem .7rem;border:1px solid var(--line,#EBDDC6);border-radius:10px;background:var(--warm,#FBF8F2)}" +
    ".awl-rm{grid-column:2;grid-row:1;border:0;background:none;color:var(--sage-deep,#4D260C);font:600 .9rem var(--body,system-ui);cursor:pointer;text-decoration:underline;padding:.2rem}" +
    ".awl-form{margin-top:1.4rem;border-top:1px solid var(--line,#EBDDC6);padding-top:1.2rem}" +
    ".awl-form h3{font-size:1.25rem;margin:0 0 .3rem}.awl-form>p{color:var(--ink-soft,#4F5652);margin:0 0 .4rem;font-size:.95rem}" +
    ".awl-row{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}" +
    ".awl-form label.awl-f{display:block;margin-top:.8rem;font-weight:600;font-size:.95rem}" +
    ".awl-form input[type=text],.awl-form input[type=tel],.awl-form input[type=email],.awl-form textarea{display:block;width:100%;margin-top:.3rem;font:inherit;padding:.7rem .8rem;border:1px solid var(--line,#EBDDC6);border-radius:10px;background:var(--white,#fff)}" +
    ".awl-form textarea{min-height:70px;resize:vertical}" +
    ".awl-consent{display:flex;gap:.5rem;align-items:flex-start;margin-top:.9rem;font-size:.85rem;color:var(--ink-soft,#4F5652)}.awl-consent input{margin-top:.2rem}" +
    ".awl-err{margin-top:.8rem;color:#9b2c13;font-weight:600}.awl-err.is-note{color:var(--sage-deep,#4D260C);font-weight:500;background:var(--sage-light,#F4E8D4);border-radius:12px;padding:.8rem 1rem}" +
    ".awl-send{width:100%;margin-top:1rem;border:0;cursor:pointer;font-family:inherit}" +
    ".awl-done{text-align:center;padding:1.5rem .5rem}.awl-done img{width:100px;height:auto;margin:0 auto 1rem;display:block}.awl-done p{color:var(--ink-soft,#4F5652);margin-top:.7rem}" +
    ".awl-toast{position:fixed;left:50%;bottom:5.2rem;transform:translateX(-50%);z-index:61;background:var(--charcoal,#2F3431);color:#fff;border-radius:12px;padding:.75rem 1rem;font:500 .95rem var(--body,system-ui);box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;gap:.8rem;align-items:center;max-width:calc(100vw - 2rem)}" +
    ".awl-toast button{border:0;background:none;color:#F4E8D4;font:600 .95rem var(--body,system-ui);text-decoration:underline;cursor:pointer;padding:0}" +
    ".want-btn.is-roped{background:var(--charcoal,#2F3431);border-color:var(--charcoal,#2F3431)}" +
    "@media (max-width:480px){.awl-row{grid-template-columns:1fr;gap:0}.awl-tab{right:.75rem;bottom:.75rem}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // ---------- markup ----------
  var tab = document.createElement("button");
  tab.type = "button"; tab.className = "awl-tab"; tab.hidden = true;
  tab.setAttribute("aria-haspopup", "dialog");
  tab.innerHTML = '<span aria-hidden="true">&#129312;</span> My list <span class="awl-count">0</span>';
  var panel = document.createElement("dialog");
  panel.className = "awl-panel"; panel.setAttribute("aria-labelledby", "awl-title");
  panel.innerHTML =
    '<div class="awl-inner">' +
      '<div class="awl-head"><h2 id="awl-title">Your roped list</h2><button type="button" class="awl-x" aria-label="Close">&times;</button></div>' +
      '<div class="awl-body">' +
        '<p class="awl-empty" hidden>Your list is empty. Tap <strong>Rope this one in</strong> on any listing to add it here.</p>' +
        '<ul class="awl-items"></ul>' +
        '<form class="awl-form" novalidate>' +
          '<h3>Send me this list</h3>' +
          '<p>The Wranglers will check availability and current specials on every place, then reach out.</p>' +
          '<div class="awl-row">' +
            '<label class="awl-f">First name<input type="text" name="first_name" autocomplete="given-name" required></label>' +
            '<label class="awl-f">Last name<input type="text" name="last_name" autocomplete="family-name"></label>' +
          '</div>' +
          '<label class="awl-f">Mobile phone<input type="tel" name="phone" inputmode="tel" autocomplete="tel" required></label>' +
          '<label class="awl-f">Email (optional)<input type="email" name="email" autocomplete="email"></label>' +
          '<label class="awl-f">Anything else? (optional)<textarea name="notes" placeholder="Move date, pets, must-haves..."></textarea></label>' +
          '<label class="awl-consent"><input type="checkbox" name="sms_consent" value="Yes"><span>I agree to receive texts and calls from Apartment Wrangler about my apartment search. Message and data rates may apply. Reply STOP to opt out. See our <a href="/privacy.html" target="_blank">Privacy Policy</a>.</span></label>' +
          '<p class="awl-err" role="alert" hidden></p>' +
          '<button type="submit" class="btn btn-big awl-send">Send my list</button>' +
        '</form>' +
        '<div class="awl-done" hidden tabindex="-1">' +
          '<img src="/images/char-hat.svg" alt="" width="110" height="110">' +
          '<h2>Consider them roped, partner.</h2>' +
          '<p>The Wranglers have your list and will reach out shortly with availability and specials.</p>' +
          '<p>Need us sooner? Call or text <a href="tel:+12145482574">214-548-2574</a>.</p>' +
          '<button type="button" class="btn awl-close2">Keep browsing</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(tab);
  document.body.appendChild(panel);

  var items = panel.querySelector(".awl-items"), empty = panel.querySelector(".awl-empty");
  var form = panel.querySelector(".awl-form"), done = panel.querySelector(".awl-done");
  var err = panel.querySelector(".awl-err"), send = panel.querySelector(".awl-send");
  var count = tab.querySelector(".awl-count");
  var opener = null, toastTimer = null, toastEl = null;

  // ---------- render ----------
  function syncButtons() {
    document.querySelectorAll(".want-btn").forEach(function (b) {
      var on = find(b.dataset.ref) > -1;
      b.classList.toggle("is-roped", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.textContent = on ? "✓ In your list" : "Rope this one in";
    });
  }
  function render() {
    count.textContent = list.length;
    tab.hidden = list.length === 0 && !panel.open;
    tab.setAttribute("aria-label", "My list, " + list.length + (list.length === 1 ? " listing" : " listings"));
    empty.hidden = list.length > 0;
    form.hidden = list.length === 0 || !done.hidden;
    items.innerHTML = list.map(function (it, i) {
      var opts = sizesOf(it);
      var sel = '<select data-i="' + i + '" aria-label="Size for ' + esc(it.ref) + '">' +
        ['<option value="">Which size? (any)</option>'].concat(opts.map(function (o) {
          return '<option' + (it.size === o ? " selected" : "") + ">" + esc(o) + "</option>";
        })).join("") + "</select>";
      return '<li class="awl-item"><strong>' + esc(it.ref) + '</strong>' +
        '<button type="button" class="awl-rm" data-ref="' + esc(it.ref) + '" aria-label="Remove ' + esc(it.ref) + '">Remove</button>' +
        '<span class="awl-meta">' + esc(it.area) + (it.city ? ", " + esc(it.city) : "") + " &middot; " + esc(it.price) + "</span>" +
        (opts.length ? sel : "") + "</li>";
    }).join("");
    syncButtons();
  }
  function persist() { save(KEY, list); render(); }

  function toast(msg) {
    if (toastEl) toastEl.remove();
    toastEl = document.createElement("div");
    toastEl.className = "awl-toast"; toastEl.setAttribute("role", "status");
    toastEl.innerHTML = "<span>" + esc(msg) + '</span><button type="button">View my list</button>';
    toastEl.querySelector("button").addEventListener("click", function () { openPanel(tab); });
    document.body.appendChild(toastEl);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (toastEl) { toastEl.remove(); toastEl = null; } }, 4000);
  }

  function openPanel(from) {
    opener = from || null;
    if (toastEl) { toastEl.remove(); toastEl = null; }
    if (!done.hidden && list.length) { done.hidden = true; }
    render();
    if (panel.showModal) panel.showModal(); else panel.setAttribute("open", "");
    tab.hidden = true;
    var first = list.length && done.hidden ? form.querySelector('[name="first_name"]') : panel.querySelector(".awl-x");
    try { (panel.querySelector(".awl-x")).focus(); } catch (e) {}
  }
  function closePanel() {
    if (panel.close) panel.close(); else panel.removeAttribute("open");
    render();
    if (opener && document.contains(opener)) try { opener.focus(); } catch (e) {}
  }

  // ---------- events ----------
  document.querySelectorAll(".want-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var i = find(b.dataset.ref);
      if (i > -1) { list.splice(i, 1); persist(); toast(b.dataset.ref + " removed from your list"); return; }
      if (list.length >= MAX) { toast("Your list is full (" + MAX + "). Send it or remove one first."); return; }
      list.push({ ref: b.dataset.ref, area: b.dataset.area || "", city: b.dataset.city || "", price: b.dataset.price || "", sizes: b.dataset.sizes || "", size: "", page: location.pathname });
      var opts = sizesOf(list[list.length - 1]);
      if (opts.length === 1) list[list.length - 1].size = opts[0];
      persist();
      tab.classList.remove("awl-bump"); void tab.offsetWidth; tab.classList.add("awl-bump");
      toast(b.dataset.ref + " added to your list (" + list.length + ")");
    });
  });
  tab.addEventListener("click", function () { openPanel(tab); });
  panel.querySelector(".awl-x").addEventListener("click", closePanel);
  panel.querySelector(".awl-close2").addEventListener("click", closePanel);
  panel.addEventListener("click", function (e) { if (e.target === panel) closePanel(); });
  panel.addEventListener("close", function () { render(); });
  items.addEventListener("click", function (e) {
    var b = e.target.closest(".awl-rm"); if (!b) return;
    var i = find(b.dataset.ref); if (i > -1) { list.splice(i, 1); persist(); }
  });
  items.addEventListener("change", function (e) {
    var s = e.target.closest("select"); if (!s) return;
    var it = list[+s.dataset.i]; if (it) { it.size = s.value; save(KEY, list); }
  });

  // ---------- send ----------
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var first = form.elements.first_name.value.trim(), last = form.elements.last_name.value.trim();
    var phone = form.elements.phone.value.trim(), email = form.elements.email.value.trim();
    var digits = phone.replace(/\D/g, "");
    var bad = !list.length ? "Add at least one listing first." :
      !first ? "Add your first name so we know who to ask for." :
      digits.length < 10 ? "Add a 10-digit phone number so we can reach you." :
      email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "That email doesn't look right. Fix it or leave it blank." : "";
    if (bad) {
      err.classList.remove("is-note"); err.textContent = bad; err.hidden = false;
      var f = !first ? form.elements.first_name : digits.length < 10 ? form.elements.phone : form.elements.email; if (list.length) f.focus();
      return;
    }
    err.hidden = true;

    var lines = list.map(function (it, i) {
      return (i + 1) + ". " + it.ref + " (" + it.area + (it.city ? ", " + it.city : "") + "): " + (it.size || "any size") + ". Listed at " + it.price + ".";
    });
    var extra = form.elements.notes.value.trim();
    var cities = list.map(function (it) { return it.city; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; });
    var refs = list.map(function (it) { return it.ref; });
    var paid = paidInfo();
    var data = {
      first_name: first, last_name: last, phone: phone, email: email,
      city: cities.join(", "),
      budget: list.length === 1 ? list[0].price : list.length + " listings",
      bedrooms: list.map(function (it) { return it.size; }).filter(Boolean).join("; ") || "Any size",
      neighborhoods: list.map(function (it) { return it.ref + " " + it.area; }).join(", "),
      notes: "Roped list (" + list.length + "):\n" + lines.join("\n") + (extra ? "\n\nClient notes: " + extra : ""),
      listing_ref: refs.join(", "),
      listing_count: String(list.length),
      request_type: "Rope list",
      sms_consent: form.elements.sms_consent.checked ? "Yes" : "No",
      contact_method: "Call or text",
      source: paid ? "Website - Rope list (Paid Ad)" : "Website - Rope list",
      lead_type: paid ? "Paid Ad" : "Organic",
      page: location.href
    };
    if (paid) ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"].forEach(function (k) { if (paid[k]) data[k] = paid[k]; });
    var message = data.notes;

    if (/(^|\.)(claudeusercontent\.com|claude\.ai)$/.test(location.hostname)) {
      // claude.ai preview links can't send data to GoHighLevel directly: open the backup form instead
      var pv = FORM + "?" + new URLSearchParams({ first_name: first, last_name: last, phone: phone, email: email, message: message }).toString();
      try { window.open(pv, "_blank", "noopener"); } catch (x) {}
      err.classList.add("is-note");
      err.innerHTML = "Almost done! We opened our secure form in a new tab with your list filled in. Press <strong>Submit</strong> there to send it.";
      err.hidden = false;
      return;
    }

    send.disabled = true; send.textContent = "Sending...";
    var finish = function () {
      list = []; save(KEY, list);
      form.reset(); form.hidden = true; done.hidden = false;
      render(); done.focus();
      try { if (window.fbq) fbq("track", "Lead", { content_name: data.source, content_category: data.lead_type, num_items: refs.length }); } catch (x) {}
      send.disabled = false; send.textContent = "Send my list";
    };
    var fail = function () {
      var p = new URLSearchParams({ first_name: first, last_name: last, phone: phone, email: email, message: message });
      err.classList.remove("is-note");
      err.innerHTML = "That didn&rsquo;t go through. Call or text us at <a href=\"tel:+12145482574\">214-548-2574</a>, " +
        "or <a href=\"" + FORM + "?" + p.toString() + "\" target=\"_blank\" rel=\"noopener\">send it with our backup form</a>.";
      err.hidden = false;
      send.disabled = false; send.textContent = "Try again";
    };
    var post = function (url, opts, ms) {
      var ctl = window.AbortController ? new AbortController() : null;
      if (ctl) { opts.signal = ctl.signal; setTimeout(function () { ctl.abort(); }, ms); }
      return fetch(url, opts);
    };
    if (paid) {
      // Also tell GoHighLevel to tag this lead "paid ad"
      try {
        fetch(PAID_HOOK, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
          .catch(function () { try { fetch(PAID_HOOK, { method: "POST", mode: "no-cors", keepalive: true, body: new URLSearchParams(data) }); } catch (y) {} });
      } catch (x) {}
    }
    var backup = function () {
      try { post(HOOK, { method: "POST", mode: "no-cors", body: new URLSearchParams(data) }, 3000).then(finish, fail); }
      catch (x) { fail(); }
    };
    try {
      post(HOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }, 5000)
        .then(function (r) { if (r.ok) finish(); else backup(); }, backup);
    } catch (x) { backup(); }
  });

  // Keep the list in sync if it changes in another tab
  window.addEventListener("storage", function (e) { if (e.key === KEY) { list = load(KEY, []); render(); } });

  render();

  // ---------- welcome-back reminder ----------
  // When someone comes back (2+ days since their last page view) with listings
  // still saved, remind them to send the list. "Not now" hides it for a day.
  (function () {
    var LAST = "aw_last_seen", SNOOZE = "aw_nudge_snooze", now = Date.now();
    var last = +load(LAST, 0), snooze = +load(SNOOZE, 0);
    save(LAST, now);
    if (!list.length || !last || now - last < 2 * 864e5 || now < snooze) return;
    var n = document.createElement("div");
    n.className = "awl-nudge"; n.setAttribute("role", "dialog"); n.setAttribute("aria-label", "Your saved list");
    n.innerHTML = '<button type="button" class="awl-nx" aria-label="Close">&times;</button>' +
      "<strong>Welcome back, partner! &#129312;</strong>" +
      "<p>You have " + list.length + (list.length === 1 ? " listing" : " listings") + " saved in your list. Send it over and we&rsquo;ll check availability and specials for you.</p>" +
      '<div class="awl-nb"><button type="button" class="btn awl-ngo">Send my list</button><button type="button" class="awl-nlater">Not now</button></div>';
    var s2 = document.createElement("style");
    s2.textContent = ".awl-nudge{position:fixed;right:1rem;bottom:5rem;z-index:62;width:min(340px,calc(100vw - 2rem));background:var(--white,#fff);color:var(--charcoal,#2F3431);border:1px solid var(--line,#EBDDC6);border-radius:16px;padding:1.1rem 1.1rem 1rem;box-shadow:0 16px 40px rgba(47,52,49,.25);font-family:var(--body,system-ui);animation:awlin .35s ease}" +
      "@keyframes awlin{from{opacity:0;transform:translateY(12px)}}" +
      ".awl-nudge strong{display:block;font-size:1.08rem;padding-right:2rem}.awl-nudge p{margin:.4rem 0 0;color:var(--ink-soft,#4F5652);font-size:.95rem;line-height:1.5}" +
      ".awl-nb{display:flex;gap:.8rem;align-items:center;margin-top:.9rem}.awl-ngo{border:0;cursor:pointer;font-family:inherit;padding:.7rem 1.1rem;font-size:1rem}" +
      ".awl-nlater{border:0;background:none;color:var(--sage-deep,#4D260C);font:600 .95rem var(--body,system-ui);text-decoration:underline;cursor:pointer}" +
      ".awl-nx{position:absolute;top:.5rem;right:.5rem;width:34px;height:34px;border-radius:50%;border:0;background:var(--sage-light,#F4E8D4);font-size:1.3rem;line-height:1;cursor:pointer}" +
      "@media (max-width:480px){.awl-nudge{right:.75rem;bottom:4.5rem}}";
    document.head.appendChild(s2);
    function hide(snoozeIt) { if (snoozeIt) save(SNOOZE, Date.now() + 864e5); n.remove(); }
    n.querySelector(".awl-ngo").addEventListener("click", function () {
      hide(false); openPanel(tab);
      try { form.elements.first_name.focus(); } catch (e) {}
    });
    n.querySelector(".awl-nlater").addEventListener("click", function () { hide(true); });
    n.querySelector(".awl-nx").addEventListener("click", function () { hide(true); });
    setTimeout(function () { if (list.length && !panel.open) document.body.appendChild(n); }, 1500);
  })();
})();

/* Build-to-rent dropdown in the main menu (same style as Neighborhoods).
 * Pages that already have it in their HTML are left alone. */
(function () {
  var nav = document.querySelector("nav.nav");
  if (!nav || nav.querySelector(".nav-btr")) return;
  var link = nav.querySelector('a[href="build-to-rent.html"], a[href="/build-to-rent.html"], a[href="../build-to-rent.html"]');
  if (!link) return;
  var d = document.createElement("details");
  d.className = "nav-cities nav-btr";
  d.innerHTML = '<summary' + (link.hasAttribute("aria-current") || /^\/build-to-rent/.test(location.pathname) ? ' class="is-current"' : '') + '>Build-to-rent</summary>' +
    '<div class="cities-menu"><a class="menu-all" href="/build-to-rent/">Compare all build-to-rent</a>' +
    '<div><h4>Dallas area</h4><a href="/build-to-rent/dallas.html">Dallas</a><a href="/build-to-rent/plano-richardson.html">Plano &amp; Richardson</a><a href="/build-to-rent/carrollton-lewisville.html">Carrollton &amp; Lewisville</a><a href="/build-to-rent/rowlett-forney.html">Rowlett &amp; Forney</a><a href="/build-to-rent/midlothian-waxahachie.html">Midlothian &amp; Waxahachie</a></div><div><h4>North of Dallas</h4><a href="/build-to-rent/mckinney.html">McKinney &amp; Allen</a><a href="/build-to-rent/frisco.html">Frisco &amp; Little Elm</a><a href="/build-to-rent/celina-aubrey.html">Celina &amp; Aubrey</a><a href="/build-to-rent/anna-melissa-princeton.html">Anna, Melissa &amp; Princeton</a><a href="/build-to-rent/denton.html">Denton &amp; Argyle</a></div><div><h4>Fort Worth area</h4><a href="/build-to-rent/fort-worth.html">Fort Worth</a><a href="/build-to-rent/burleson-crowley.html">Burleson &amp; Crowley</a><a href="/build-to-rent/arlington.html">Arlington &amp; Mid-Cities</a></div><div><h4>Elsewhere in Texas</h4><a href="/build-to-rent/houston.html">Houston</a><a href="/build-to-rent/san-antonio.html">San Antonio</a><a href="/build-to-rent/austin.html">Austin</a></div></div>';
  link.parentNode.replaceChild(d, link);
  var all = function () { return document.querySelectorAll(".nav-cities"); };
  d.addEventListener("toggle", function () { if (d.open) all().forEach(function (o) { if (o !== d) o.open = false; }); });
  all().forEach(function (o) { if (o !== d) o.addEventListener("toggle", function () { if (o.open) d.open = false; }); });
  document.addEventListener("click", function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && d.open) { d.open = false; d.querySelector("summary").focus(); } });
})();
