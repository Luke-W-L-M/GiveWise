<div align="center">

<img src="og-image.png" alt="GiveWise: senior expertise, every donation to charity" width="720">

# GiveWise

**Senior expertise. Every donation to charity.** Book time with experienced people from every industry. Instead of paying them, your organisation donates to the charity they've chosen.

### [▶ Open the live prototype: luke-w-l-m.github.io/GiveWise](https://luke-w-l-m.github.io/GiveWise)

</div>

---

## What it is

GiveWise is a planned community interest company (CIC): a marketplace that connects people who know their field inside out with firms, investors and organisations looking for that knowledge.

- **Experts** (mostly 40+, still working, retired or specialists in any field) create a profile and choose one UK charity they care about.
- **Firms** search by industry, job or keyword, and send a request with their goals and questions.
- **The donation** goes straight from the firm to the charity's own donation page. **100% reaches the charity. GiveWise never touches the money.**

No contracts, no selling yourself: just your expertise, put to work for a cause you care about.

## How it works

| | Step | What happens |
|---|---|---|
| 1 | **They ask** | A firm requests a call, advisory, mentorship or a talk, and pledges a donation to the expert's charity. |
| 2 | **You share** | The expert accepts or declines. If they accept, they meet and share what they know, on their own terms. |
| 3 | **You send it** | After the meeting, the expert presses **Send** to release the pledged donation. |
| 4 | **Firm paid** | The firm donates directly on the charity's website and uploads its receipt. |
| 5 | **Charity received** | The charity confirms the donation, and both sides get an official **certificate of impact**, optional to share on LinkedIn. |

## Try it

The prototype works like the real site: everything you do is saved in your browser and shows up everywhere it should. Nothing leaves your browser, and no emails or payments are real.

**Sample sign-ins** (use *Sign in* → type the email → *Email me a sign-in link* → *Open the link*, or *Continue with Google / LinkedIn* and pick an account):

| Who | Email | Role |
|---|---|---|
| Inglebert Montgomery-Smythe | `inglebert@example.co.uk` | Expert, with past meetings, donations and certificates |
| James Okafor, Harbourline Capital | `james.okafor@harbourline.example.com` | Firm (investor, Reliable donor) |
| Sarah Lindqvist, Northgate Foods | `sarah.lindqvist@northgatefoods.example.com` | Firm (company) |
| Tom Reyes, Fenwick Events | `tom.reyes@fenwickevents.example.com` | Firm (event organiser) |

The account decides where you land: experts go to the expert dashboard, firms to the firm dashboard.

**The full journey** (about five minutes):

1. **Join as an expert** → *Start your profile* → go through the three steps (You, Your career, Your charity; *Fill from LinkedIn* fills in sample answers) → *Publish my profile* → *You're live!* → *Go to my dashboard*. Then sign out from the account menu.
2. **Find an expert** → *Create a firm account* → one screen (name, job title, work email, organisation, one agreement tick) → *Open the link* → *Find an expert*.
3. Search "harbour" → open the new expert → *Save* → *Request a conversation* → *Prototype only: fill in sample answers* → *Send request*.
4. Sign out, sign in as the expert. The bell shows the new request → *Accept…* → pick a time, tick the declarations → *Confirm and accept*. Send a message on the request.
5. *Join video call* → *Prototype: let them join* → *Leave* → *Mark as done* → *Send to [charity]*.
6. Sign in as the firm → *Donations & receipts* → *Donate to [charity]* (a pretend charity page) → *Donate* → back to GiveWise → *Use a sample receipt* → *Submit receipt*. About 5 seconds later the charity confirms and both sides get a certificate of impact.
7. Open **Emails** in the footer to see every email the journey would have sent.

**Also worth trying:** open questions (firms post them, experts raise a hand), suggesting a different meeting time from either side, *Add to calendar* (downloads a .ics file), the receipts CSV export, pausing a profile, and *See my profile as firms do*.

**Start again:** add `?reset` to any page's address (for example [`index.html?reset`](https://luke-w-l-m.github.io/GiveWise/index.html?reset)) to clear everything you've created and put the sample data back.

## Pages

| Page | File | Purpose |
|---|---|---|
| Homepage | [`index.html`](index.html) | Finder-first homepage: search by sector, speciality or keyword, four headline figures, how it works, featured experts, offers and trust points. Earlier homepages are kept, unlinked, as [`home-2nov.html`](home-2nov.html) and [`home-28nov.html`](home-28nov.html) |
| Mentorship and advisory | [`mentorship.html`](mentorship.html) | Experts who offer mentorship or advisory, in the Find an expert layout |
| Join as an expert | [`join.html`](join.html) | Who it's for, how firms find you, what you'll need, an example and FAQs |
| Create your profile | [`create-profile.html`](create-profile.html) | Three-step expert sign-up on one page (You, Your career, Your charity), then *You're live!* |
| Find an expert | [`find.html`](find.html) | Search by keyword and pick any number of sectors and specialities (also from `?q=`, `?sec=`, `?tag=` and `?offer=` links); full profiles, offers and saving for signed-in firms. Shared code in `find.css` and `find.js` |
| Create a firm account | [`firm-signup.html`](firm-signup.html) | One screen: your details and one agreement, then check your inbox |
| Sign in | [`signin.html`](signin.html) | One sign-in for experts and firms: emailed link, Google or LinkedIn |
| Request a conversation | [`request.html`](request.html) | Goals, questions, format, three times, the donation and a signed pledge |
| Expert dashboard | [`expert-dashboard.html`](expert-dashboard.html) | To do, requests, meetings, open questions, donations and impact, profile and settings |
| Firm dashboard | [`firm-dashboard.html`](firm-dashboard.html) | To do, requests, meetings, open questions, saved experts, donations and receipts, organisation |
| Video call | [`call.html`](call.html) | The GiveWise call room: names, topic, timer, mic and camera, attendance |
| Charity donation page | [`charity.html`](charity.html) | A pretend charity website where the firm donates (no payment is taken) |
| Emails | [`emails.html`](emails.html) | Every email the prototype would have sent, and the email designs |
| Small print | [`legal.html`](legal.html) | Terms, privacy, code of conduct and cookies |

## Design

- **Typefaces:** Barlow Condensed (headings and figures), Barlow (body)
- **Colours:** mint `#CDEBDC` · ink `#0F2A20` · orange `#D9480F` (replaced lemon, 10 Dec) · light orange `#FF7A45` on dark · coral `#FFB7A1` · hero pistachio `#E3F1D2`; sign-up pages use sky `#DCEAF6`
- **Style:** bold ink outlines, flat colour blocks and large, readable text.

## Built with

Plain HTML, CSS and JavaScript with no build step, hosted on [GitHub Pages](https://pages.github.com/). The shared data (sample experts, firms, requests, messages, alerts and emails) lives in [`store.js`](store.js), saved in the browser's local storage. Shared header, footer, bell, account menu and donation tracker live in [`site.js`](site.js); the dashboards are [`expert-dashboard.js`](expert-dashboard.js) and [`firm-dashboard.js`](firm-dashboard.js); design tokens and components live in [`styles.css`](styles.css).

## Status

This is a **working click-through prototype with invented sample data**. Everything is saved only in your own browser. The people, firms and charities shown are fictional, and no sign-ins, payments, video calls or emails are real. The full site (accounts, database and email sending) is planned next. On the homepage, the expert count is live from the sample data; charities funded, hours of advice and the amount donated are made-up demo figures.

---

<div align="center">
<sub>© 2026 GiveWise CIC (in formation) · Made by <a href="https://github.com/Luke-W-L-M">Luke Melville</a></sub>
</div>
