/* =========================================================
   KUPPET Mombasa Branch: site content
   Edit this file to update the website. No other file needs to
   change for names, contacts, events, photos or BBF figures.

   Left blank on purpose, to be filled in by the branch:
   - officials' names (positions are listed)
   - contact details and office hours
   - events and gatherings
   - BBF benefit amounts and expenditure
   Anything left blank shows a neat "to be announced" message.
   ========================================================= */

window.BRANCH = {
  name: "Mombasa",
  county: "Mombasa County",
  region: "Coast",
  // Contact details: fill in when confirmed. Blank ones are hidden.
  email: "",
  phones: [],          // e.g. ["07XX XXX XXX", "07XX XXX XXX"]
  whatsapp: "",        // e.g. "2547XXXXXXXX"
  location: "",        // e.g. "Building name, street, Mombasa"
  hours: "",           // e.g. "Monday to Friday, 8:00 am to 5:00 pm"
  nationalSite: "https://kuppet-kenya.org/",
  vision: "A strong National progressive post primary teachers' Union in Kenya where justice, service and integrity are upheld to enhance cohesion and conciliation.",
  mission: "To unite all teachers in post primary institutions in Kenya by advocating for ethical and professional policies that guarantee job security and fair solutions to grievances.",
  values: "Service, Justice, Integrity: the pillars that guide our every action and decision."
};

/* Union-wide core values (from KUPPET national, kuppet-kenya.org) */
window.CORE_VALUES = [
  "Member centrism", "Ethics and integrity", "Democracy and justice",
  "Solidarity and unity", "Transparency and accountability",
  "Equity and inclusivity", "Social dialogue and industrial harmony"
];

/* ---------- WHAT WE DO (the union's three mandates) ---------- */
window.MANDATES = [
  { title: "Advocacy & representation",
    text: "We speak for post-primary teachers and trainers before the TSC, the Ministry and other education stakeholders: for fair pay, safe workplaces and sound policies that serve teachers and learners alike." },
  { title: "Collective bargaining",
    text: "We negotiate on members' behalf for better salaries, allowances and working conditions, so that every teacher has a strong, united voice at the bargaining table." },
  { title: "Community building",
    text: "We bring teachers together through sport, seminars and celebrations, from sports days to retirement send-offs, so no member stands alone." }
];

/* ---------- RESOURCES ----------
   Links go to the national union's pages, which hold the documents. */
window.RESOURCES = [
  { title: "KUPPET Constitution", tag: "Governance",
    text: "How the union is organised and run: membership, the national and branch organs, officials' duties, elections, finances and discipline.",
    url: "https://kuppet-kenya.org/kuppet-constitution/" },
  { title: "CBA 2025-2029: KUPPET's demands", tag: "Pay & benefits",
    text: "The union's proposals for the current bargaining cycle: basic salary increases, improved and new allowances, medical cover and better career progression.",
    url: "https://kuppet-kenya.org/kuppet-cba-2025/" },
  { title: "BBF Guidelines", tag: "Welfare",
    text: "The NGC guidelines that govern Burial & Benevolent Fund claims and payments. Copies are available from the branch office.",
    url: "" }
];

/* ---------- HERO SLIDESHOW ----------
   Wide photos of branch members and events (landscape, about
   1920 x 1080, under 400 KB each). Save them in assets/hero/.
   Any missing file is skipped; with none, a green backdrop shows. */
window.HERO_PHOTOS = [
  { src: "assets/hero/mombasa-tusks.jpg", caption: "The Mombasa Tusks, Moi Avenue" }
];

/* ---------- SERVICES (cards under the slideshow) ----------
   icon: one of shield, heart, growth, people */
window.SERVICES = [
  { icon: "shield", title: "Teacher representation",
    text: "Advocacy before the TSC on transfers, promotions, discipline and every employment matter affecting members." },
  { icon: "heart", title: "BBF support",
    text: "Burial & Benevolent Fund benefits when a member, spouse, child or parent passes on, and on retirement." },
  { icon: "growth", title: "Professional growth",
    text: "Workshops, retooling and CBE implementation support for continuous professional development." },
  { icon: "people", title: "Member welfare",
    text: "Guidance on terms of service and career progression, plus sports and wellness events." }
];

/* Branch figures shown under the hero */
window.STATS = [
  { value: "6",  label: "Sub-counties served" },
  { value: "14", label: "Elected branch positions" },
  { value: "47", label: "KUPPET branches nationwide" },
  { value: "3",  label: "Core mandates" }
];

/* ---------- ELECTED OFFICIALS ----------
   The 14 positions of the Branch Executive Committee. Remaining names will be
   added once confirmed; until then each card shows "To be announced".
   name:  official's full name
   photo: image path, e.g. "assets/officials/firstname-lastname.jpg"
   featured: true shows a large card (the top three), with optional
             phone, email and a short personal message */
window.OFFICIALS_TERM = "";
window.OFFICIALS = [
  { role: "Executive Secretary", name: "Shireku Edwin", featured: true, photo: "assets/officials/shireku-edwin.jpg", phone: "", email: "", message: "" },
  { role: "Chairperson",         name: "", featured: true, photo: "", phone: "", email: "", message: "" },
  { role: "Treasurer",           name: "", featured: true, photo: "", phone: "", email: "", message: "" },
  { role: "Vice Chairperson",              name: "", photo: "" },
  { role: "Assistant Executive Secretary", name: "", photo: "" },
  { role: "Assistant Treasurer",           name: "", photo: "" },
  { role: "Secretary Secondary",           name: "", photo: "" },
  { role: "Secretary Tertiary",            name: "", photo: "" },
  { role: "Secretary Gender",              name: "", photo: "" },
  { role: "Organising Secretary",          name: "Nelson Mandela", photo: "assets/officials/nelson-mandela.jpg" },
  { role: "1st Assistant Gender Secretary", name: "", photo: "" },
  { role: "2nd Assistant Gender Secretary (PWD)", name: "", photo: "" },
  { role: "3rd Assistant Gender Secretary (Youth)", name: "", photo: "" },
  { role: "Assistant Secretary Junior Schools", name: "", photo: "" }
];

/* ---------- SUB-COUNTIES (registration form) ---------- */
window.SUB_COUNTIES = ["Changamwe", "Jomvu", "Kisauni", "Likoni", "Mvita", "Nyali"];

/* ---------- EVENTS ----------
   date:   YYYY-MM-DD (upcoming / past is worked out automatically),
           or just a year such as "2025" when the exact day isn't known
   photos: image paths or URLs; a missing one shows a coloured placeholder */
window.EVENTS = [
  /* Example:
  {
    id: "agm-2027",
    title: "Branch Annual General Meeting",
    type: "Meeting",
    date: "2027-03-14",
    time: "9:00 am",
    venue: "Venue, Mombasa",
    summary: "One or two sentences about the event.",
    details: ["Programme item", "Programme item"],
    photos: ["assets/events/agm-2027-1.jpg"],
    colors: ["#009a4e", "#05612f"]
  }
  */
];

/* ---------- BBF (Burial & Benevolent Fund) ----------
   rate: benefit amount in KSh. Leave null until confirmed; the card
   then shows "Amount to be announced". */
window.BBF_INFO = "The Burial & Benevolent Fund stands with members and their families at a time of loss, and on retirement. It runs under the NGC BBF Guidelines. Benefit amounts and expenditure reports will be published here once confirmed by the branch.";
window.BBF_CATEGORIES = {
  member:     { label: "Loss of member", rate: null, color: "#05612f" },
  spouse:     { label: "Loss of spouse", rate: null, color: "#009a4e" },
  child:      { label: "Loss of child",  rate: null, color: "#c9a568" },
  parent:     { label: "Loss of parent", rate: null, color: "#111410" },
  retirement: { label: "Retirement",     rate: null, color: "#9c7a3c" }
};

/* BBF expenditure register: empty until the treasurer supplies it.
   One line per payment, for example:
   { date: "2027-03-17", ref: "BBF/27/001", category: "parent", subCounty: "Likoni", amount: 0 }, */
window.BBF_PERIOD = "";
window.BBF = [];

/* ---------- MEMBERSHIP ----------
   fees: left empty on purpose until the branch confirms them; the
   card then says fees will be published. To show them, add e.g.
   { label: "Entry fee", value: "KSh ...", note: "Paid once" } */
window.MEMBERSHIP = {
  benefits: [
    "Collective bargaining for better salaries, allowances and terms of service",
    "Representation before the TSC on transfers, promotions and disciplinary cases",
    "Legal advice and protection in workplace disputes",
    "BBF benefits when a member, spouse, child or parent passes on, and on retirement",
    "Seminars, workshops and CBE support for professional growth",
    "Counselling and welfare support, plus sports and wellness events"
  ],
  whoCanJoin: "All teachers and trainers in secondary schools, junior schools and tertiary institutions who are registered with the TSC and agree to abide by the KUPPET Constitution.",
  fees: []
};

/* ---------- HOW THE BRANCH IS RUN ---------- */
window.STRUCTURE = {
  national: [
    { name: "Annual Delegates' Conference", short: "ADC", text: "The supreme authority of KUPPET. Branch decisions must align with it." },
    { name: "National Governing Council", short: "NGC", text: "Runs the union between conferences and sets policies such as the BBF guidelines." }
  ],
  region: "Coast",
  regionBranches: ["Mombasa", "Kilifi", "Kwale", "Lamu", "Taita Taveta", "Tana River"],
  branch: [
    { name: "Branch General Assembly", short: "BGA", text: "All members of the branch. Elects the officials and receives their reports." },
    { name: "Branch Governing Council", short: "BGC", text: "Members' representatives who oversee the branch's work and finances." },
    { name: "Branch Executive Committee", short: "BEC", text: "The 14 elected officials who run the branch day to day and meet at least once a month." }
  ]
};

/* ---------- GET HELP: online forms ----------
   Each form saves to its own tab of the Google Sheet (forms.gs).
   Keep the field names in step with formSpecs_() in forms.gs.
   type: text, tel, tsc, email, date, select, textarea
   options: a list, or "subCounties" / "bbfCategories" */
window.HELP_FORMS = [
  {
    id: "grievance",
    tag: "Confidential",
    title: "Report a grievance or harassment",
    text: "Problems with a transfer, promotion, disciplinary case, pay, or harassment at work. Only the Executive Secretary and Secretary Gender read these reports.",
    button: "Make a report",
    intro: "Tell us what happened. Your report is confidential: only the Executive Secretary and Secretary Gender can read it. An official will call you.",
    fields: [
      { name: "fullName", label: "Full name", type: "text", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "tscNo", label: "TSC number", type: "tsc" },
      { name: "school", label: "School", type: "text", required: true },
      { name: "subCounty", label: "Sub-county", type: "select", options: "subCounties", required: true },
      { name: "category", label: "What is it about?", type: "select", required: true,
        options: ["Transfer or posting", "Promotion", "Disciplinary case", "Salary or allowances", "Sexual harassment", "Bullying or intimidation", "Discrimination", "Other"] },
      { name: "details", label: "What happened?", type: "textarea", required: true, placeholder: "When and where it happened, who was involved, and what you have already tried." }
    ]
  },
  {
    id: "bbf",
    tag: "BBF",
    title: "Notify the branch of a BBF claim",
    text: "Tell the branch about a bereavement or retirement so the BBF benefit can be processed. Next of kin can fill this in for a member.",
    button: "Start a claim",
    intro: "This notice starts the claim. The branch office will call you to explain which documents to bring.",
    fields: [
      { name: "fullName", label: "Your full name", type: "text", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "relation", label: "You are", type: "select", required: true, options: ["The member", "Next of kin of the member", "Other (explain below)"] },
      { name: "memberName", label: "Member's full name", type: "text", required: true },
      { name: "tscNo", label: "Member's TSC number", type: "tsc", required: true },
      { name: "school", label: "Member's school", type: "text", required: true },
      { name: "category", label: "Claim for", type: "select", options: "bbfCategories", required: true },
      { name: "deceasedName", label: "Name of the deceased (not needed for retirement)", type: "text" },
      { name: "eventDate", label: "Date of death or retirement", type: "date", required: true },
      { name: "details", label: "Anything else we should know", type: "textarea" }
    ]
  },
  {
    id: "welfare",
    tag: "Welfare",
    title: "Ask for counselling or welfare support",
    text: "Stress, illness, money worries or a difficult time at home or work. Talk to the branch in confidence.",
    button: "Ask for support",
    intro: "Tell us a little about what you need. An official will contact you the way you choose, in confidence.",
    fields: [
      { name: "fullName", label: "Full name", type: "text", required: true },
      { name: "phone", label: "Phone number", type: "tel", required: true },
      { name: "subCounty", label: "Sub-county", type: "select", options: "subCounties", required: true },
      { name: "category", label: "Support needed", type: "select", required: true,
        options: ["Counselling or mental health", "Serious illness", "Financial difficulty", "Stress at work", "Family matter", "Other"] },
      { name: "contactBy", label: "How should we contact you?", type: "select", required: true,
        options: ["Phone call", "WhatsApp", "Meet at the branch office"] },
      { name: "details", label: "Tell us more (optional)", type: "textarea" }
    ]
  }
];

/* ---------- GALLERY ----------
   Every event's photos become an album automatically. Add albums
   that aren't events here. Albums with no photo files stay hidden. */
window.GALLERY_ALBUMS = [
  { title: "Branch leadership", text: "Officials of KUPPET Mombasa Branch.",
    photos: ["assets/gallery/leadership-1.jpg", "assets/gallery/leadership-2.jpg", "assets/gallery/leadership-3.jpg"] }
];

/* ---------- REGISTRATION ----------
   Where new-member registrations are sent. Leave "" and the form
   tells people to contact the branch office instead. Set to a
   form endpoint (e.g. Formspree, Google Apps Script or the
   branch's own server) to receive them. */
window.REGISTER_ENDPOINT = "";

/* ---------- AI ASSISTANT ----------
   The chat answers from the content of this file. With no endpoint
   it gives quick built-in answers; once the Google Apps Script is set
   up with an Anthropic API key (google-sheet/SETUP.md, part B), it
   uses Claude through the same web-app URL as registrations. */
window.ASSISTANT_ENDPOINT = window.REGISTER_ENDPOINT;

/* ---------- EDUCATION NEWS ----------
   Headlines collected hourly by the same Apps Script (news.gs).
   The News section stays hidden until this is set. */
window.NEWS_ENDPOINT = window.REGISTER_ENDPOINT;

/* Get-help forms go to the same Apps Script (forms.gs). */
window.FORMS_ENDPOINT = window.REGISTER_ENDPOINT;
window.ASSISTANT_SUGGESTIONS = [
  "How do I join KUPPET?",
  "What does the BBF cover?",
  "Who is the Executive Secretary?",
  "How do I contact the branch?"
];
