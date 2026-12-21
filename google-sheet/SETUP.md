# Google Apps Script setup

Part A sends registrations to a Google Sheet. Part B (optional) switches
the chat assistant on to AI answers. Both use the same script project and
the same web-app link.

# Part A: Sending registrations to a Google Sheet

About 10 minutes, free, no server needed. Do it with a **branch Google
account** (not a personal one), so the sheet stays with the branch when
officials change.

## 1. Create the sheet

1. Sign in to the branch Google account and open <https://sheets.new>.
2. Name it **KUPPET Mombasa – Registrations**.

## 2. Add the script

1. In the sheet: **Extensions → Apps Script**.
2. Delete the sample code, paste in all of `registrations.gs`, and press **Save**.
3. Optional: to get an email for each new member, put a branch address
   between the quotes in `NOTIFY_EMAIL = ""`, then save again.
4. In the function list at the top choose **setup** and press **Run**.
   Google asks for permission the first time: choose the branch account,
   then **Advanced → Go to project → Allow**. (It's asking because the
   script writes to this sheet.)
   A **Registrations** tab with a green header row appears.

## 3. Publish it as a web app

1. **Deploy → New deployment**, click the gear and pick **Web app**.
2. Set:
   - Description: `Website registrations`
   - Execute as: **Me**
   - Who has access: **Anyone**
3. **Deploy**, and copy the **Web app URL** (it ends in `/exec`).

"Anyone" only means the website can send registrations in. Nobody can
read the sheet unless you share it.

## 4. Connect the website

Open `data.js` and paste the URL:

```js
window.REGISTER_ENDPOINT = "https://script.google.com/macros/s/XXXX/exec";
```

Upload the updated `data.js` to wherever the site is hosted.

## 5. Test it

Register once on the live site with your own details. A row should
appear in the sheet within a few seconds. Delete the test row after.

## Day to day

- **Status** column: change *New* to *Contacted*, *Approved* or *Rejected*
  as the office works through them. Use **Notes** for anything else.
- The same TSC number can't register twice; the person is told to contact
  the branch office instead.
- **File → Download → Microsoft Excel** gives the office a copy.

## Keep members' details safe

Phone and TSC numbers are personal data under the Data Protection Act, 2019.

- Share the sheet only with the officials who process registrations, and
  give them **Viewer** or **Editor** access by name. Never "Anyone with
  the link".
- Remove access when an official leaves office.
- Don't paste the sheet into WhatsApp groups.

## If you change the script later

**Deploy → Manage deployments → edit (pencil) → Version: New version →
Deploy.** This keeps the same URL, so the website needs no change.

---

# Part B: AI answers for the chat assistant (optional)

The chat button works without this: it gives quick built-in answers.
With this, it uses Claude (Anthropic's AI) to answer in plain English or
Kiswahili, using only the information on the website.

## 1. Get an Anthropic API key

1. At <https://console.anthropic.com> create an account for the branch
   and add billing (pay as you go).
2. In the Console's billing / limits settings, set a **monthly spend
   limit** (for example USD 20) so costs can never run away.
3. Under **API keys**, create a key and copy it. Keep it private: don't
   put it in the website, WhatsApp or email.

## 2. Add the assistant script

1. Open the registrations sheet → **Extensions → Apps Script**.
2. Beside **Files** click **+ → Script**, name it `assistant`, and paste in
   all of `assistant.gs`. Save.
3. Make sure `registrations.gs` is the latest version too (it passes
   chat messages to the assistant).

## 3. Store the key

1. **Project Settings** (gear icon) → **Script properties → Add script property**.
2. Property `ANTHROPIC_API_KEY`, value: the key. **Save script properties**.
3. Optional properties:
   - `DAILY_LIMIT`: most AI replies per day for all visitors together
     (default 300). After that, the chat falls back to quick answers.
   - `MODEL`: the Claude model (default `claude-opus-5-5`). A smaller,
     cheaper model such as `claude-haiku-5-5` also works for this kind of chat.

## 4. Test and publish

1. In the editor choose **testAssistant** and press **Run**. Allow the new
   permission (it lets the script contact the Anthropic API). The log should
   show a reply about the branch office.
2. **Deploy → Manage deployments → edit → Version: New version → Deploy**.
   The link stays the same.
3. In `data.js`, `ASSISTANT_ENDPOINT` already uses `REGISTER_ENDPOINT`, so
   nothing else changes.

## What it costs

Each question sends the website's facts (about 700 words) plus the chat
so far, so a typical answer costs around one US cent with the default
model (less once the facts are cached between visitors). 300 replies a day, every day,
would be at most about USD 3 a day; real use is usually far lower. Check
**Usage** in the Anthropic Console, and keep the monthly limit set.

## Good to know

- The assistant only knows what is on the website. Update `data.js`
  (officials, events, BBF payments) and its answers update too.
- It won't ask for or repeat TSC, ID or phone numbers; joining goes
  through the Register button.
- If the model declines a question, the API automatically retries it on
  another suitable Claude model (Anthropic's "fallback" option, switched on
  in `assistant.gs`).
- Visitors' questions are sent to Anthropic to produce answers. Mention
  this in the site's privacy notice if the branch publishes one.

---

# Part C: Education news feed (optional, free)

The website's **Education News** section shows the latest headlines about
KUPPET, TSC, KNEC and education in Kenya. It stays hidden until this is set.

1. Open the Apps Script project → **Files → + → Script**, name it `news`,
   paste in all of `news.gs`, and save. Make sure `registrations.gs` is the
   latest version (it passes news requests to `news.gs`).
2. Choose **testNews** and press **Run**. Allow the permission (it lets the
   script read Google News). The log should list recent headlines.
3. **Deploy → Manage deployments → edit → Version: New version → Deploy.**
   The link stays the same, and `NEWS_ENDPOINT` in `data.js` already uses it.

Headlines are fetched at most once an hour and kept, so the site stays fast
however many people visit. To change the topics, edit `NEWS_SEARCHES` at the
top of `news.gs`.

---

# Part D: "Get help" forms (grievances, BBF claims, welfare)

The website's **Get help** section has three forms. Each saves to its own tab
and gives the member a reference number such as `GRV-261221-K7Q2`.

| Form | Tab | Spreadsheet |
|---|---|---|
| Report a grievance or harassment | Grievances | **Confidential** spreadsheet |
| Ask for counselling or welfare support | Welfare requests | **Confidential** spreadsheet |
| Notify the branch of a BBF claim | BBF claims | Registrations spreadsheet |

Grievance and welfare reports are sensitive (harassment, health, money
problems). They must **not** sit in the registrations sheet that several
people can open. The website tells members that only the Executive Secretary
and Secretary Gender read them, so set it up that way:

1. Signed in to the branch Google account, create a **new, separate**
   spreadsheet named `KUPPET Mombasa – Confidential reports`. Share it only with
   the Executive Secretary and the Secretary Gender (as Editors). Nobody else.
2. Copy its ID from the address bar: the long part between `/d/` and `/edit`.
3. In the Apps Script project (the one attached to the registrations sheet):
   **Project Settings → Script properties → Add**: `CONFIDENTIAL_SHEET_ID` =
   that ID. Save.
4. **Files → + → Script**, name it `forms`, paste in all of `forms.gs`, save.
   Make sure `registrations.gs` is the latest version (it passes form posts to
   `forms.gs`).
5. Choose **setupForms** and press **Run**. Allow the permission. The log should
   say all three tabs are ready.
6. **Deploy → Manage deployments → edit → Version: New version → Deploy.**
   `FORMS_ENDPOINT` in `data.js` already uses the same link.

Until step 3 is done, the grievance and welfare forms refuse to save and tell
the member to call the branch office, so a report can never end up in the
wrong sheet. Without the web app at all, every form shows that message. The
website never keeps a report in the visitor's browser.

**Email alerts (optional).** In `forms.gs`, `FORM_NOTIFY` takes an address per
form. The email says only that a report arrived and its reference, never the
details, so nothing sensitive sits in an inbox.

**Working the tabs.** Each row has `Status` (New → In progress → Closed),
`Handled by` and `Notes` columns for the officials. When a member calls with
their reference, search the tab for it.

**Limits.** Each form accepts at most 100 submissions a day (`FORM_DAILY_LIMIT`),
which stops someone flooding the sheet.

**Data protection.** Under the Kenya Data Protection Act 2019, health and
harassment details are sensitive personal data. Keep the confidential sheet's
sharing tight, delete rows once a case is closed and no longer needed, and add
a line to the website's privacy notice explaining how these reports are used.
