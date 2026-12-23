/* =========================================================
   KUPPET Mombasa Branch: chat assistant
   - With ASSISTANT_ENDPOINT set (Google Apps Script + Claude),
     questions go to the AI, which answers from the facts below.
   - Without it, or if the AI can't be reached, built-in quick
     answers are given from the same facts.
   All content comes from data.js; nothing here needs editing.
   ========================================================= */
(function () {
  "use strict";

  const W = window;
  const B = W.BRANCH || {};
  const OFFICIALS = W.OFFICIALS || [];
  const EVENTS = W.EVENTS || [];
  const CATS = W.BBF_CATEGORIES || {};
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ksh = (n) => "KSh " + Math.round(n).toLocaleString("en-KE");
  const phones = (B.phones || []).join(" / ");

  /* ---------- Facts sent to the AI (built from data.js) ---------- */
  function buildFacts() {
    const L = [];
    L.push("Branch: KUPPET Mombasa Branch, Mombasa County, Kenya. One of 47 branches of the Kenya Union of Post Primary Education Teachers.");
    if (B.tagline) L.push("Tagline: " + B.tagline);
    L.push("Branch motto (on the logo): Service, Justice, Integrity.");
    if (B.location) L.push("Branch office: " + B.location + ".");
    if (phones) L.push("Phone: " + phones + ".");
    if (B.email) L.push("Email: " + B.email + ".");
    if (B.whatsapp) L.push("WhatsApp: +" + B.whatsapp + ".");
    if (!phones && !B.email && !B.location) L.push("Contact details: not yet published on the website. Do not give or guess any phone number, email or address.");
    if (B.hours) L.push("Office hours: " + B.hours + ".");
    (W.STATS || []).forEach((s) => L.push("Branch figure: " + s.label + ": " + s.value + "."));
    if (B.vision) L.push("Vision: " + B.vision);
    if (B.mission) L.push("Mission: " + B.mission);
    if ((W.CORE_VALUES || []).length) L.push("Union core values: " + W.CORE_VALUES.join(", ") + ".");
    (W.MANDATES || []).forEach((m) => L.push("What the union does: " + m.title + ": " + m.text));

    L.push("");
    L.push("Elected branch officials" + (W.OFFICIALS_TERM ? " for the " + W.OFFICIALS_TERM + " term" : "") + ":");
    OFFICIALS.forEach((o) => L.push("- " + (o.role || "Official") + ": " + (o.name || "name not yet published (do not guess)")));

    L.push("");
    L.push("Burial & Benevolent Fund (BBF): " + (W.BBF_INFO || ""));
    Object.values(CATS).forEach((c) => L.push("- BBF covers: " + c.label + (c.rate ? ": " + ksh(c.rate) : " (amount not yet published; do not state or guess an amount)")));
    const bbf = W.BBF || [];
    if (bbf.length) {
      const total = bbf.reduce((s, r) => s + Number(r.amount ?? (CATS[r.category] || {}).rate ?? 0), 0);
      L.push("BBF payments published" + (W.BBF_PERIOD ? " for " + W.BBF_PERIOD : "") + ": " + bbf.length + " payments totalling " + ksh(total) + ".");
    } else {
      L.push("BBF expenditure: not yet published on the website; members can request the statement from the branch office.");
    }

    L.push("");
    L.push(EVENTS.length ? "Events (dates as YYYY-MM-DD, or a year when the day isn't known):" : "Events: none published yet; they will be posted on the website soon.");
    EVENTS.forEach((e) => L.push("- " + e.date + ": " + e.title + " (" + e.type + ", " + e.venue + "). " + e.summary +
      (e.details && e.details.length ? " Details: " + e.details.join("; ") + "." : "")));

    L.push("");
    L.push("Sub-counties served: " + (W.SUB_COUNTIES || []).join(", ") + ".");
    L.push("Registering as a new member: use the \"Register now\" or \"Join KUPPET\" button on the website. The form asks for full name, TSC number, phone number, the school you teach at, sub-county and (optionally) email. The branch office then contacts the teacher to complete membership.");

    const M = W.MEMBERSHIP || {};
    if (M.whoCanJoin) L.push("Who can join: " + M.whoCanJoin);
    (M.fees || []).forEach((f) => L.push("Membership cost, " + f.label + ": " + f.value + " (" + f.note + ")."));
    if (!(M.fees || []).length) L.push("Membership fees: not yet published. Do not state or guess any fee or percentage.");
    (M.benefits || []).forEach((b) => L.push("Member benefit: " + b));

    const ST = W.STRUCTURE || {};
    if (ST.branch) {
      L.push("");
      L.push("How the branch is run: " + [...(ST.national || []), ...ST.branch].map((x) => x.name + " (" + x.short + "): " + x.text).join(" "));
      L.push("Region: " + ST.region + ", with the branches of " + (ST.regionBranches || []).join(", ") + ".");
    }

    L.push("");
    L.push("Getting help online (Get help section of the website; an official then contacts the member):");
    (W.HELP_FORMS || []).forEach((f) => L.push("- " + f.title + ": " + f.text));

    L.push("");
    L.push("Documents:");
    (W.RESOURCES || []).forEach((r) => L.push("- " + r.title + ": " + r.text + (r.url ? " Online: " + r.url : " Available at the branch office.")));
    return L.join("\n");
  }
  const FACTS = buildFacts();

  /* ---------- Built-in quick answers (no AI needed) ---------- */
  const has = (q, ...words) => words.some((w) => q.includes(w));
  const hasContact = !!(phones || B.email || B.location);
  const contactLine = () => hasContact
    ? `You can reach the branch office${B.location ? " at " + B.location : ""}${phones ? " on " + phones : ""}${B.email ? ", or email " + B.email : ""}.${B.hours ? " The office is open " + B.hours + "." : ""}`
    : "The branch's contact details will be published on this website soon.";
  const callLine = () => phones ? " You can also call the branch office on " + phones + "." : "";

  function officialAnswer(q) {
    const words = q.replace(/[^a-z0-9 ]/g, " ").split(/\s+/);
    const wantsAssistant = has(q, "assistant", "deputy", "asst");
    const ordinal = (q.match(/\b(1st|2nd|3rd|first|second|third)\b/) || [])[1];
    const ordMap = { first: "1st", second: "2nd", third: "3rd" };
    const keys = ["chair", "treasurer", "secretary", "organi", "gender", "tertiary", "secondary", "junior", "youth", "pwd", "disab", "executive", "vice"];
    if (!keys.some((k) => q.includes(k))) return null;
    let best = [], bestScore = 0;
    OFFICIALS.forEach((o) => {
      const role = (o.role || "").toLowerCase();
      let score = 0;
      if (q.includes("vice") || q.includes("v/chair")) score += role.includes("vice") ? 3 : -2;
      else if (has(q, "chair")) score += role.includes("chair") && !role.includes("vice") ? 3 : 0;
      if (has(q, "treasurer")) score += role.includes("treasurer") ? 3 : 0;
      if (has(q, "executive")) score += role.includes("executive") ? 3 : 0;
      if (has(q, "organi")) score += role.includes("organi") ? 3 : 0;
      ["gender", "tertiary", "secondary", "junior", "youth"].forEach((k) => { if (q.includes(k) && role.includes(k)) score += 3; });
      if (has(q, "pwd", "disab") && role.includes("pwd")) score += 3;
      if (has(q, "secretary") && role.includes("secretary")) score += 1;
      if (role.includes("assistant") || /\b(1st|2nd|3rd)\b/.test(role)) score += wantsAssistant || ordinal ? 1 : -1.5;
      if (ordinal && role.includes(ordMap[ordinal] || ordinal)) score += 2;
      if (words.includes("vice") && !role.includes("vice")) score -= 1;
      if (score > bestScore) { best = [o]; bestScore = score; } else if (score === bestScore && score > 0) best.push(o);
    });
    if (bestScore < 2 || !best.length) return null;
    if (best.length > 3) best = best.slice(0, 3);
    return best.map((o) => o.name ? `The ${o.role} is **${o.name}**.` : `The name of the ${o.role} will be published on this website once confirmed.`).join("\n");
  }

  function localAnswer(question) {
    const q = " " + question.toLowerCase() + " ";
    if (/^\s*(hi|hello|hey|habari|jambo|good (morning|afternoon|evening))\b/.test(q.trim())) {
      return { text: "Hello! I can help with branch officials, the BBF, events, joining KUPPET and how to contact the branch. What would you like to know?" };
    }
    if (!has(q, "bbf", "benevolent", "burial") && has(q, "fee", "cost", "subscription", "how much", "deduct", "1.8", "contribution")) {
      const M = W.MEMBERSHIP || {};
      if (!(M.fees || []).length) return { text: "Membership fees will be published on this website once confirmed by the branch.", action: "register" };
      return { text: M.fees.map((f) => `- ${f.label}: **${f.value}** (${f.note})`).join("\n"), action: "register" };
    }
    if (has(q, "register", "join", "membership", "member?", "become a member", "jiunga", "sign up", "signup")) {
      return { text: "To join, tap **Register now** and fill in your full name, TSC number, phone number, the school you teach at and your sub-county. The branch office will then contact you to complete your membership.", action: "register" };
    }
    if (has(q, "grievance", "complain", "harass", "bully", "unfair", "victimi", "discriminat", "malalamiko")) {
      return { text: "You can report a grievance or harassment in confidence: open **Get help** and choose **Report a grievance or harassment**. Only the Executive Secretary and Secretary Gender read these reports, and an official will call you." + callLine(), action: "help" };
    }
    if (has(q, "counsel", "stress", "depress", "mental", "welfare", "sick", "illness", "struggl")) {
      return { text: "The branch offers counselling and welfare support in confidence. Open **Get help** and choose **Ask for counselling or welfare support**." + callLine(), action: "help" };
    }
    if (has(q, "claim") && has(q, "bbf", "benevolent", "burial", "death", "died", "retire")) {
      return { text: "To start a BBF claim, open **Get help** and choose **Notify the branch of a BBF claim**. Next of kin can fill it in for a member. The branch office will call to explain which documents to bring.", action: "help" };
    }
    if (has(q, "bbf", "benevolent", "burial", "funeral", "bereav", "death", "died", "passed away", "msiba", "retire")) {
      const cats = Object.values(CATS);
      const list = cats.map((c) => `- ${c.label}` + (c.rate ? `: **${ksh(c.rate)}**` : "")).join("\n");
      return { text: `The Burial & Benevolent Fund covers:\n${list}\n${W.BBF_INFO || ""} To start a claim, use **Get help** on the website.`, action: "help" };
    }
    if (has(q, "cup", "sport", "event", "meeting", "agm", "retirement send", "when is", "upcoming")) {
      if (!EVENTS.length) return { text: "Branch events and gatherings will be posted on this website soon, with dates and venues.", action: "events" };
      const list = EVENTS.slice(0, 4).map((e) => `- **${e.title}** (${e.date}, ${e.venue})`).join("\n");
      return { text: `Recent and upcoming branch events:\n${list}`, action: "events" };
    }
    if (has(q, "constitution", "cba", "salary", "allowance", "document", "rights", " pay ")) {
      return { text: (W.RESOURCES || []).map((r) => `- **${r.title}**: ${r.text}`).join("\n") + "\nSee the Resources section for links.", action: "resources" };
    }
    const off = officialAnswer(q);
    if (off) return { text: off };
    if (has(q, "official", "leader", "committee", "executive board", "viongozi")) {
      const named = OFFICIALS.filter((o) => o.featured && o.name);
      return { text: "The Branch Executive Committee has " + OFFICIALS.length + " elected positions" + (W.OFFICIALS_TERM ? " for the " + W.OFFICIALS_TERM + " term" : "") +
        (named.length ? ", led by " + named.slice(0, 3).map((o) => `**${o.name}** (${o.role})`).join(", ") + "." : ". The officials' names will be published here once confirmed.") + " See the Officials section.", action: "officials" };
    }
    if (has(q, "contact", "phone", "call", "email", "office", "where", "location", "whatsapp", "reach", "number", "hours", "open")) {
      return { text: contactLine() };
    }
    if (has(q, "sub-count", "subcount", "sub count", "region", "area")) {
      return { text: "The branch serves these sub-counties: " + (W.SUB_COUNTIES || []).join(", ") + "." };
    }
    if (has(q, "vision", "mission", "value", "what do you do", "what does kuppet", "about", "mandate")) {
      return { text: (B.mission ? "Our mission: " + B.mission + "\n" : "") + "The union focuses on " + (W.MANDATES || []).map((m) => m.title.toLowerCase()).join(", ") + "." };
    }
    return { text: "I'm not sure about that one. I can help with joining KUPPET, getting help, the BBF, officials and how the branch is run. " + contactLine() };
  }

  /* ---------- AI request ---------- */
  async function askAI(history) {
    const url = W.ASSISTANT_ENDPOINT;
    if (!url) return null;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // Apps Script: avoids a blocked preflight
      body: JSON.stringify({ kind: "chat", facts: FACTS, messages: history }),
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (data.ok && data.reply) return data;
    const err = new Error(data.error || "unavailable");
    err.code = data.error;
    throw err;
  }

  /* ---------- UI ---------- */
  const root = document.createElement("div");
  root.className = "chat";
  root.innerHTML = `
    <button class="chat-fab" type="button" aria-expanded="false" aria-controls="chat-panel">
      <span class="chat-fab-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>
      </span>
      <span class="chat-fab-label">Ask us</span>
    </button>
    <section class="chat-panel glass-strong" id="chat-panel" role="dialog" aria-label="KUPPET Mombasa assistant" hidden>
      <header class="chat-head">
        <img src="assets/logo.jpg" alt="">
        <div>
          <strong>KUPPET Mombasa Assistant</strong>
          <span class="chat-status"><i></i> Here to help</span>
        </div>
        <button class="chat-close" type="button" aria-label="Close chat">×</button>
      </header>
      <div class="chat-log" aria-live="polite"></div>
      <div class="chat-suggest"></div>
      <form class="chat-form">
        <label class="sr-only" for="chat-input">Your question</label>
        <textarea id="chat-input" rows="1" maxlength="600" placeholder="Ask about BBF, officials, joining…" autocomplete="off"></textarea>
        <button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
      <p class="chat-note">Answers may contain mistakes. Please confirm important matters with the branch office.</p>
    </section>`;
  document.body.appendChild(root);

  const fab = root.querySelector(".chat-fab");
  const panel = root.querySelector(".chat-panel");
  const log = root.querySelector(".chat-log");
  const suggest = root.querySelector(".chat-suggest");
  const form = root.querySelector(".chat-form");
  const input = root.querySelector("textarea");
  const sendBtn = form.querySelector("button");
  const history = []; // { role, content } for the AI
  let busy = false;

  // Light formatting: **bold**, "- " bullets, line breaks. Everything else escaped.
  function format(text) {
    const lines = esc(text).split(/\n/);
    let html = "", inList = false;
    lines.forEach((line) => {
      const b = line.match(/^\s*[-•*]\s+(.*)$/);
      if (b) { if (!inList) { html += "<ul>"; inList = true; } html += `<li>${b[1]}</li>`; return; }
      if (inList) { html += "</ul>"; inList = false; }
      if (line.trim()) html += `<p>${line}</p>`;
    });
    if (inList) html += "</ul>";
    return html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }

  const ACTIONS = {
    register: { label: "Register now", run: () => { close(); document.querySelector("[data-open-register]").click(); } },
    officials: { label: "See officials", run: () => { close(); location.hash = "#officials"; } },
    events: { label: "See events", run: () => { close(); location.hash = "#events"; } },
    resources: { label: "See documents", run: () => { close(); location.hash = "#resources"; } },
    help: { label: "Open Get help", run: () => { close(); location.hash = "#help"; } },
  };

  function addMessage(role, text, action) {
    const el = document.createElement("div");
    el.className = "msg msg-" + role;
    el.innerHTML = role === "user" ? `<p>${esc(text)}</p>` : format(text);
    if (action && ACTIONS[action]) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "msg-action"; b.textContent = ACTIONS[action].label;
      b.addEventListener("click", ACTIONS[action].run);
      el.appendChild(b);
    }
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function showSuggestions() {
    suggest.innerHTML = "";
    (W.ASSISTANT_SUGGESTIONS || []).forEach((s) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = s;
      b.addEventListener("click", () => send(s));
      suggest.appendChild(b);
    });
  }

  // Did the visitor ask to register? Then also offer the button with an AI reply.
  const wantsToJoin = (q) => /\b(register|join|jiunga|membership|become a member|sign ?up)\b/i.test(q);

  async function send(text) {
    text = text.trim();
    if (!text || busy) return;
    busy = true; sendBtn.disabled = true;
    suggest.innerHTML = "";
    addMessage("user", text);
    history.push({ role: "user", content: text });
    input.value = ""; autosize();

    const typing = document.createElement("div");
    typing.className = "msg msg-bot typing";
    typing.innerHTML = "<span></span><span></span><span></span>";
    typing.setAttribute("aria-label", "Assistant is typing");
    log.appendChild(typing); log.scrollTop = log.scrollHeight;

    let reply, action;
    try {
      const ai = await askAI(history);
      if (ai) {
        reply = ai.reply;
        action = wantsToJoin(text) ? "register" : undefined;
      }
    } catch (err) {
      // AI not set up, over its daily limit, or offline: use quick answers instead
      if (err.code === "daily_limit") reply = null;
    }
    if (!reply) {
      const local = localAnswer(text);
      reply = local.text; action = local.action;
    }
    typing.remove();
    addMessage("bot", reply, action);
    history.push({ role: "assistant", content: reply });
    if (history.length > 20) history.splice(0, history.length - 20);
    busy = false; sendBtn.disabled = false;
    input.focus();
  }

  function open() {
    panel.hidden = false;
    fab.setAttribute("aria-expanded", "true");
    root.classList.add("is-open");
    if (!log.children.length) {
      addMessage("bot", "Habari! I'm the KUPPET Mombasa assistant. Ask me about the branch officials, the Burial & Benevolent Fund, events, or how to join.");
      showSuggestions();
    }
    setTimeout(() => input.focus(), 50);
  }
  function close() {
    panel.hidden = true;
    fab.setAttribute("aria-expanded", "false");
    root.classList.remove("is-open");
    fab.focus();
  }
  function autosize() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 120) + "px"; }

  fab.addEventListener("click", () => (panel.hidden ? open() : close()));
  root.querySelector(".chat-close").addEventListener("click", close);
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  form.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input.value); } });
  input.addEventListener("input", autosize);

  // For testing in the browser console
  W.KuppetAssistant = { facts: FACTS, localAnswer, open, close, send };
})();
