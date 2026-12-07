/* Apartment Wrangler — "Rope this one in" request on listing cards
 *
 * Sends the visitor's name, phone and the listing code to the same GoHighLevel
 * webhook as the quote form (see js/get-started.js), marked with
 * source "Website - Rope this one in". The workflow then emails Ryan.
 * Property names are never on the page; match the code (e.g. MCK-05) with your key file.
 */
(function () {
  var HOOK = "https://services.leadconnectorhq.com/hooks/WHKUKQos9AziAJ9Yhfwv/webhook-trigger/4c7565bc-16ab-4ea5-b865-f2f065e466ec";
  var FORM = "https://links.aptwrangler.com/widget/form/VxZiIbd6umNmF3Y8sCQv";
  var dlg = document.getElementById("want");
  if (!dlg) return;
  var form = document.getElementById("want-form");
  var done = document.getElementById("want-done");
  var sizes = document.getElementById("want-sizes");
  var summary = document.getElementById("want-summary");
  var err = document.getElementById("want-error");
  var send = document.getElementById("want-send");
  var current = null, opener = null;

  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

  function open(btn) {
    opener = btn;
    current = { ref: btn.dataset.ref, area: btn.dataset.area, price: btn.dataset.price, city: btn.dataset.city || "" };
    summary.textContent = current.ref + " in " + current.area + ", " + current.price;
    var opts = (btn.dataset.sizes || "").split(";").filter(Boolean).map(function (s) { return s.split("|"); });
    sizes.innerHTML = opts.map(function (o, i) {
      var label = o[0] + " from " + o[1];
      return '<label class="tile"><input type="radio" name="want_size" value="' + esc(label) + '"' + (opts.length === 1 ? " checked" : "") + '><span>' + esc(label) + "</span></label>";
    }).join("") + '<label class="tile"><input type="radio" name="want_size" value="Not sure yet"><span>Not sure yet</span></label>';
    form.hidden = false; done.hidden = true; err.hidden = true;
    send.disabled = false; send.textContent = "Send my request";
    form.reset();
    if (opts.length === 1) sizes.querySelector("input").checked = true;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    form.querySelector('[name="first_name"]').focus();
  }

  function close() {
    if (dlg.close) dlg.close(); else dlg.removeAttribute("open");
    if (opener) opener.focus();
  }

  document.querySelectorAll(".want-btn").forEach(function (b) {
    b.addEventListener("click", function () { open(b); });
  });
  dlg.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", close); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var first = form.first_name.value.trim(), last = form.last_name.value.trim(), phone = form.phone.value.trim();
    var digits = phone.replace(/\D/g, "");
    if (!first || digits.length < 10) {
      err.textContent = !first ? "Add your first name so we know who to ask for." : "Add a 10-digit phone number so we can reach you.";
      err.hidden = false;
      (!first ? form.first_name : form.phone).focus();
      return;
    }
    err.hidden = true;
    var size = (form.querySelector('[name="want_size"]:checked') || {}).value || "Not sure yet";
    var line = "Rope this one in: " + current.ref + " (" + current.area + "), " + size + ". Listed at " + current.price + ".";
    var data = {
      first_name: first, last_name: last, phone: phone, email: "",
      city: current.city, budget: current.price, bedrooms: size,
      neighborhoods: current.ref + ", " + current.area,
      notes: line,
      listing_ref: current.ref, listing_area: current.area, listing_price: current.price, listing_size: size,
      request_type: "Rope this one in",
      sms_consent: form.sms_consent.checked ? "Yes" : "No",
      contact_method: "Call or text",
      source: "Website - Rope this one in",
      page: location.href
    };
    if (/(^|\.)(claudeusercontent\.com|claude\.ai)$/.test(location.hostname)) {
      // claude.ai preview links can't send data to GoHighLevel directly: open the backup form instead
      var pv = FORM + "?" + new URLSearchParams({ first_name: first, last_name: last, phone: phone, message: line }).toString();
      try { window.open(pv, "_blank", "noopener"); } catch (x) {}
      err.classList.add("is-note");
      err.innerHTML = "Almost done! We opened our secure form in a new tab with your details filled in. Press <strong>Submit</strong> there to send it. " +
        "Don&rsquo;t see it? <a href=\"" + pv + "\" target=\"_blank\" rel=\"noopener\">Open the form</a>, or call or text us at <a href=\"tel:+12145482574\">214-548-2574</a>.";
      err.hidden = false;
      return;
    }
    send.disabled = true; send.textContent = "Sending...";
    var finish = function () {
      form.hidden = true; done.hidden = false;
      document.getElementById("want-done-ref").textContent = current.ref;
      done.focus();
      // Tell Meta a lead came in (no personal details are sent)
      try { if (window.fbq) fbq("track", "Lead", { content_name: "Website - Rope this one in" }); } catch (x) {}
    };
    var fail = function () {
      // Never leave the visitor waiting: offer the phone number and the backup form instead
      var p = new URLSearchParams({ first_name: first, last_name: last, phone: phone, message: line });
      err.classList.remove("is-note");
      err.innerHTML = "That didn&rsquo;t go through. Call or text us at <a href=\"tel:+12145482574\">214-548-2574</a>, " +
        "or <a href=\"" + FORM + "?" + p.toString() + "\" target=\"_blank\" rel=\"noopener\">send it with our backup form</a>.";
      err.hidden = false;
      send.disabled = false; send.textContent = "Try again";
    };
    var post = function (opts, ms) {
      var ctl = window.AbortController ? new AbortController() : null;
      if (ctl) { opts.signal = ctl.signal; setTimeout(function () { ctl.abort(); }, ms); }
      return fetch(HOOK, opts);
    };
    var backup = function () {
      try { post({ method: "POST", mode: "no-cors", body: new URLSearchParams(data) }, 3000).then(finish, fail); }
      catch (x) { fail(); }
    };
    try {
      post({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }, 5000)
        .then(function (r) { if (r.ok) finish(); else backup(); }, backup);
    } catch (x) { backup(); }
  });
})();
