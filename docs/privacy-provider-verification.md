# Privacy provider verification note

This note belongs to the privacy notice in `site/pages/privacy.mjs`. It says what the notice is based on.

- **Providers last reviewed: 21 July 2026.** The public privacy material linked from the clinic notice was checked for Fresha, Cloudflare, Google and WhatsApp.
- **Compared with our own notice: 22 December 2026.** No provider's page was read again on that day.
- **Brevo** came into the notice on 22 December 2026. Read its privacy page at the next review.

The notice reports those providers' published arrangements and does not claim that one transfer mechanism applies to every service or destination.

## Before you change the notice

- Ask the owner before the controller or a retention time changes.
- The notice gives no number of years. Do not add one without the owner.
- Change these together:
  - `data/business.json`. `company` and `centre` also feed the footer, the team page, the schema and `llms.txt`.
  - the words and the "Last updated" date in `site/pages/privacy.mjs`
  - the privacy tests in `tests/publishing-quality.test.mjs`
  - this note
- The centre's name is typed in many sentences too. Search `site/` for "Sincerity Ruqyah".

## What the notice says now

| Question | What the notice says |
|---|---|
| Who is the controller? | Sincerity Ruqyah Ltd, company number 14557083, 330 Streatham High Rd, London SW16 6HH. It runs Sincerity Ruqyah Centre |
| What is Sincerity Cupping Clinic? | A trading name of Sincerity Ruqyah Centre (the owner, 22 December 2026) |
| Where do bookings go? | Into our Fresha account, under the name Sincerity Ruqyah Centre. A copy is kept in our own booking system and office records |
| Who sends offers and news? | We do, by email or text, as the clinic or the centre, to people who said yes to marketing on Fresha. Brevo sends the messages |

| What | Kept until |
|---|---|
| Email, WhatsApp and phone enquiries, and call notes | the enquiry is answered and any follow-up is complete |
| Bookings, on Fresha and in our own copy | the client asks us to delete it, or we no longer need it |
| Offers and news | the client unsubscribes or tells us to stop. The address or number then stays on a stop list |
| Health information from the consultation | the appointment and any safety follow-up are complete |
| Financial records | the legal period for financial records has ended |
| Complaints | the answer and any agreed follow-up are complete |
| Legal claims and advice | the record is no longer needed for advice, a case or legal rights, and any legal period has ended |
| Cloudflare security logs | the security event is closed and the log is no longer needed |

Provider backups can finish later, on the provider's own schedule.

## Operational facts not established in this repository

- Account-specific contracts and DPAs were not inspected or verified.
- The repository does not establish whether the clinic email is consumer Gmail or a Google Workspace account.
- The repository does not establish which WhatsApp product or account terms apply.
- Cloudflare publishes customer data-processing terms, but their incorporation into this clinic's account was not verified here.
- The telephone or telecom provider used by the clinic was not identified or verified.
- Provider dashboard retention settings were not inspected.

These are operational and legal follow-ups before making stronger controller-processor or transfer-mechanism claims. They do not prevent a cautious notice that names actual provider categories, links their current published information, describes the clinic's legal policy and gives people a contact route for safeguard details.

Fresha's public data-protection addendum is not used as evidence of a current UK transfer mechanism. Health information must not be entered into Fresha or sent through ordinary email or WhatsApp; necessary information is requested privately during the consultation or through a private channel specifically approved by the clinic.
