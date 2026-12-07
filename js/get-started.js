/* Apartment Wrangler — multi-step quote form
 *
 * CONNECTED TO GOHIGHLEVEL
 * Submissions go to the workflow "Website - Get Started quote form to New Lead (Catch all)".
 * That workflow creates the contact, adds an opportunity to Locator Pipeline > New Lead (Catch all),
 * and saves every answer as a note on the contact.
 * If you ever replace the workflow trigger, paste its new webhook URL below.
 * If GHL_WEBHOOK_URL is left empty, the form falls back to your existing GoHighLevel form.
 */
var GHL_WEBHOOK_URL = "https://services.leadconnectorhq.com/hooks/WHKUKQos9AziAJ9Yhfwv/webhook-trigger/4c7565bc-16ab-4ea5-b865-f2f065e466ec";
var GHL_FORM_URL = "https://links.aptwrangler.com/widget/form/VxZiIbd6umNmF3Y8sCQv";
var IN_PREVIEW = /(^|\.)(claudeusercontent\.com|claude\.ai)$/.test(location.hostname);

(function () {
  var form = document.getElementById("quote-form");
  if (!form) return;
  var steps = Array.prototype.slice.call(form.querySelectorAll(".q-step"));
  var back = document.getElementById("q-back");
  var next = document.getElementById("q-next");
  var submit = document.getElementById("q-submit");
  var bar = document.getElementById("q-bar");
  var done = document.getElementById("quote-done");
  var current = 0;

  // Fields that must be answered before moving on
  var required = { city: ["city"], move_date: ["move_date"], budget: ["budget"], bedrooms: ["bedrooms"] };

  function values(name) {
    return Array.prototype.slice.call(form.querySelectorAll('[name="' + name + '"]'))
      .filter(function (el) { return (el.type === "checkbox" || el.type === "radio") ? el.checked : el.value.trim() !== ""; })
      .map(function (el) { return el.value.trim(); });
  }

  function show(i) {
    steps.forEach(function (s, n) { s.hidden = n !== i; });
    current = i;
    back.hidden = i === 0;
    next.hidden = i === steps.length - 1;
    submit.hidden = i !== steps.length - 1;
    bar.style.width = Math.round(((i + 1) / steps.length) * 100) + "%";
    var title = steps[i].querySelector(".q-title");
    if (title) { title.setAttribute("tabindex", "-1"); title.focus({ preventScroll: true }); }
    var top = form.getBoundingClientRect().top + window.scrollY - 130;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
  }

  function error(step, msg) { var e = step.querySelector(".q-error"); e.classList.remove("is-note"); e.textContent = msg || ""; }

  function validate(i) {
    var step = steps[i], key = step.dataset.key;
    error(step, "");
    var need = required[key] || [];
    for (var n = 0; n < need.length; n++) {
      if (!values(need[n]).length) { error(step, "Pick at least one option to keep going."); return false; }
    }
    if (key === "contact") {
      var fn = form.first_name.value.trim(), ln = form.last_name.value.trim();
      var phone = form.phone.value.replace(/[^0-9]/g, ""), email = form.email.value.trim();
      if (!fn || !ln) { error(step, "Add your first and last name."); return false; }
      if (phone.length < 10) { error(step, "Add a 10-digit phone number so we can text your list."); return false; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { error(step, "Add a valid email address."); return false; }
    }
    return true;
  }

  // Single-choice tiles move you forward automatically
  form.addEventListener("change", function (e) {
    var step = steps[current];
    if (e.target.type === "radio" && step.querySelectorAll('input[type="radio"]').length &&
        step.querySelectorAll('input[type="checkbox"], input[type="text"], input[type="email"], input[type="tel"], textarea').length === 0) {
      error(step, "");
      setTimeout(function () { if (current < steps.length - 1) show(current + 1); }, 220);
    }
  });

  next.addEventListener("click", function () { if (validate(current)) show(current + 1); });
  back.addEventListener("click", function () { show(Math.max(0, current - 1)); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate(current)) return;
    var data = {
      first_name: form.first_name.value.trim(),
      last_name: form.last_name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      city: values("city").join(", "),
      move_date: values("move_date").join(", "),
      budget: values("budget").join(", "),
      bedrooms: values("bedrooms").join(", "),
      home_type: values("home_type").join(", "),
      must_haves: values("must_haves").join(", "),
      pets: values("pets").join(", "),
      work_location: values("work_location").join(""),
      neighborhoods: values("neighborhoods").join(""),
      notes: values("notes").join(""),
      contact_method: values("contact_method").join(", "),
      sms_consent: values("sms_consent").length ? "Yes" : "No",
      source: window.AW_LEAD_SOURCE || "Website - Get Started form",
      lead_type: window.AW_LEAD_TYPE || "Organic",
      page: location.href
    };
    // Keep ad tracking codes (utm_source, utm_campaign, fbclid...) if the visitor came from an ad
    try {
      var qs = new URLSearchParams(location.search);
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"].forEach(function (k) {
        if (qs.get(k)) data[k] = qs.get(k);
      });
    } catch (x) {}
    // The existing GoHighLevel form, with the answers filled in, so no lead is lost
    var summary = ["City: " + data.city, "Move: " + data.move_date, "Budget: " + data.budget,
      "Beds: " + data.bedrooms, "Type: " + data.home_type, "Must-haves: " + data.must_haves,
      "Areas: " + data.neighborhoods, "Notes: " + data.notes].join(" | ");
    var url = GHL_FORM_URL + "?" + new URLSearchParams({ first_name: data.first_name, last_name: data.last_name,
      email: data.email, phone: data.phone, message: summary }).toString();

    // On a claude.ai preview link, the page isn't allowed to send data to GoHighLevel directly.
    // Open the backup form in a new tab right away (while the click still counts) and say what to do.
    if (IN_PREVIEW) {
      try { window.open(url, "_blank", "noopener"); } catch (x) {}
      error(steps[current], "");
      steps[current].querySelector(".q-error").classList.add("is-note");
      steps[current].querySelector(".q-error").innerHTML = "Almost done! We opened our secure form in a new tab with your answers filled in. " +
        "Press <strong>Submit</strong> there to send it. Don&rsquo;t see it? <a href=\"" + url + "\" target=\"_blank\" rel=\"noopener\">Open the form</a>, " +
        "or call or text us at <a href=\"tel:+12145482574\">214-548-2574</a>.";
      submit.textContent = "Open the form again";
      return;
    }

    submit.disabled = true;
    submit.textContent = "Sending...";

    var handoff = function () {
      // If the page can't move on (for example in a preview), don't leave the visitor waiting
      var msg = steps[current].querySelector(".q-error");
      if (msg) msg.innerHTML = "That didn&rsquo;t go through. Call or text us at <a href=\"tel:+12145482574\">214-548-2574</a>, " +
        "or <a href=\"" + url + "\" target=\"_blank\" rel=\"noopener\">send it with our backup form</a>.";
      submit.disabled = false; submit.textContent = "Try again";
      try { location.href = url; } catch (x) {}
    };
    var post = function (opts, ms) {
      var ctl = window.AbortController ? new AbortController() : null;
      if (ctl) { opts.signal = ctl.signal; setTimeout(function () { ctl.abort(); }, ms); }
      return fetch(GHL_WEBHOOK_URL, opts);
    };
    var finish = function () {
      form.hidden = true; done.hidden = false; done.focus();
      // Tell Meta a lead came in (no personal details are sent)
      try { if (window.fbq) fbq("track", "Lead", { content_name: data.source, content_category: data.lead_type }); } catch (x) {}
    };

    if (!GHL_WEBHOOK_URL) { handoff(); return; }

    // Paid-ad page only: also tell GoHighLevel to tag this lead "paid ad"
    if (window.AW_PAID_HOOK) {
      try {
        fetch(window.AW_PAID_HOOK, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
          .catch(function () {
            try { fetch(window.AW_PAID_HOOK, { method: "POST", mode: "no-cors", keepalive: true, body: new URLSearchParams(data) }); } catch (y) {}
          });
      } catch (x) {}
    }

    var backup = function () {
      // If the JSON request is refused, try a simple form post before handing off
      try {
        post({ method: "POST", mode: "no-cors", body: new URLSearchParams(data) }, 3000)
          .then(finish, handoff);
      } catch (err) { handoff(); }
    };
    try {
      post({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }, 5000)
        .then(function (r) { if (r.ok) finish(); else backup(); }, backup);
    } catch (err) { backup(); }
  });

  // Prefill from a neighborhood link, e.g. get-started.html?city=dallas&hood=Uptown
  try {
    var q = new URLSearchParams(location.search);
    var cityMap = { "dallas": "Dallas", "fort-worth": "Fort Worth", "houston": "Houston", "san-antonio": "San Antonio", "austin": "Austin" };
    var c = cityMap[q.get("city")];
    if (c) {
      var r = form.querySelector('input[name="city"][value="' + c + '"]');
      if (r) r.checked = true;
    }
    if (q.get("hood")) form.neighborhoods.value = q.get("hood");
    if (c) show(1); else show(0);
  } catch (err) { show(0); }
})();
