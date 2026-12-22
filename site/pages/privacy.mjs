import {biz} from "../lib/kit.mjs";
import {plainOpening} from "../lib/parts.mjs";

// The wording of this notice is legal text. tests/publishing-quality.test.mjs checks every data flow and end date in it.
const us = `${biz.company.legalName} trading as ${biz.name}`, centre = biz.centre;
export default {
  route: "/privacy/", file: "privacy/index.html", crumb: "Privacy", sky: "day", theme: "#f1f5ff",
  title: "Privacy Notice | Sincerity Cupping Clinic",
  description: "How Sincerity Cupping Clinic handles your information when you call, message, email or book on Fresha, why we need it, how long we keep it, and your rights.",
  main: `
${plainOpening({h1: "Privacy notice", lead: "What happens to your information when you contact us or follow a link to book, message or find us."})}
<div class="wrap prose">
<p><strong>Last updated: 22 December 2026.</strong> The controller is <strong>${us}</strong>, 330 Streatham High Rd, London SW16 6HH. Bookings run through ${centre.name}, at the same address. ${centre.legalName}, company number ${centre.number}, runs the centre.</p>
<h2>Personal data we may handle</h2>
<p><strong>Contact and booking information</strong> can include your name, telephone number, email address, chosen service, appointment time, booking details, messages and any clinic note made from a call. <strong>Safety and consultation information</strong> is health information you expressly supply privately for appointment safety. <strong>Financial records</strong> can include payment and invoice information. <strong>Complaint records</strong> contain ordinary correspondence and records needed to investigate and answer a complaint. <strong>Legal-claim records</strong> contain information needed for legal advice or to establish, exercise or defend legal rights. <strong>Technical logs</strong> can include an IP address, browser information, requested page, date and time.</p>
<p>This website has no forms and no database. The email link opens your own email application. If you send a message, your email provider and the clinic's Google/Gmail account handle it.</p>
<h2>What we use, why and our lawful bases</h2>
<div class="scroll">
<table class="flow" id="privacy-flow">
<caption>Actual personal-data flows used by the clinic</caption>
<thead>
<tr><th scope="col">Data flow</th><th scope="col">What happens and why</th><th scope="col">Lawful basis</th></tr>
</thead>
<tbody>
<tr>
<th scope="row">Email enquiries</th>
<td>A <code>mailto</code> link opens your email app. A message you choose to send reaches the clinic's Gmail account so we can answer and take the next steps you request.</td>
<td>Article 6(1)(b): steps at your request before a contract or contract performance.</td>
</tr>
<tr>
<th scope="row">Phone enquiries</th>
<td>Your telephone or telecom provider connects the call and handles the number and call metadata. The clinic uses the call, and any necessary clinic note, to answer an enquiry or for appointment administration.</td>
<td>Article 6(1)(b): steps at your request before a contract or contract performance.</td>
</tr>
<tr>
<th scope="row">Fresha bookings</th>
<td>Fresha receives your contact details, chosen service, appointment time and booking details for booking and appointment administration. They go into the Fresha account of ${centre.name}. We also keep a copy in the centre's own booking system and office records, to run each day, plan ahead and see how the clinic is doing.</td>
<td>Article 6(1)(b): contract steps or contract performance. For planning and reports, Article 6(1)(f): our legitimate interests in running the clinic well, balanced against your rights.</td>
</tr>
<tr>
<th scope="row">Offers and news</th>
<td>If you have said yes to marketing on Fresha, ${centre.name} may email or text you about the clinic. Brevo sends these messages for us. To stop them, press unsubscribe in any email, or call or message us.</td>
<td>Article 6(1)(a): consent. You can withdraw it at any time.</td>
</tr>
<tr>
<th scope="row">Consultation safety information</th>
<td>Health information is handled only when it is expressly supplied for appointment safety during a consultation.</td>
<td>Article 6(1)(b): contract steps or contract performance. As special category data, Article 9(2)(a): explicit consent.</td>
</tr>
<tr>
<th scope="row">Financial records</th>
<td>Payment, invoice and required accounting records are kept to meet tax and accounting duties.</td>
<td>Article 6(1)(c): legal obligation.</td>
</tr>
<tr>
<th scope="row">Complaints</th>
<td>Ordinary contact, booking, payment and correspondence records may be used to investigate and answer a complaint. We do not reuse consultation health information merely because a complaint is made; a separate valid Article 9 condition is required before special category data can be used.</td>
<td>Article 6(1)(f): legitimate interests in fair complaint handling, balanced against your rights.</td>
</tr>
<tr>
<th scope="row">Legal claims and advice</th>
<td>Relevant records are used only where necessary for legal advice, actual or prospective proceedings, or to establish, exercise or defend legal rights.</td>
<td>Article 6(1)(f): legitimate interests in obtaining legal advice and handling legal claims. Where special category information is necessary for that purpose, Article 9(2)(f).</td>
</tr>
<tr>
<th scope="row">Cloudflare security logs</th>
<td>Cloudflare may process IP address, request, browser and time information to deliver and protect the website, detect abuse and investigate security events.</td>
<td>Article 6(1)(f): our legitimate interests in reliable, secure website delivery, balanced against your rights.</td>
</tr>
<tr>
<th scope="row">WhatsApp messages</th>
<td>WhatsApp and Meta handle messages you choose to send so the clinic can answer an enquiry or administer an appointment.</td>
<td>Article 6(1)(b): contract steps or contract performance.</td>
</tr>
</tbody>
</table>
</div>
<h2>What is needed and what is optional</h2>
<p><strong>Contact details, chosen service and appointment time are needed to arrange</strong> and administer an appointment. Offers and news are optional. Saying no to them does not change your booking.</p>
<p><strong>Do not send detailed health information by email, WhatsApp or Fresha.</strong> Provide necessary health information privately during the consultation, or through an approved private channel the clinic identifies to you. You decide whether to provide it and whether to give explicit consent to its use for appointment safety. Declining necessary in-person safety questions may mean the clinic cannot proceed with the appointment safely.</p>
<h2>Special category data and legal claims</h2>
<p>Health information is <strong>special category</strong> data. Appointment-safety processing uses Article 6(1)(b) for contract steps or contract performance and Article 9(2)(a) when you give explicit consent. You may withdraw that consent at any time, without making earlier processing unlawful. <strong>That consultation consent does not cover complaint handling.</strong> An ordinary complaint uses Article 6(1)(f); if its handling genuinely needs health information, we require a separate valid Article 9 condition, such as separate explicit consent under Article 9(2)(a), and otherwise omit, restrict or delete that information. Legal advice, actual or prospective proceedings, and establishing, exercising or defending legal rights use Article 6(1)(f) and, only where special category information is necessary, Article 9(2)(f). Article 9(2)(f) is not the clinic's general basis for consultation information.</p>
<h2>Providers and external links</h2>
<ul>
<li><strong>Fresha</strong> provides booking and appointment administration. Do not enter health information there. Read <a href="https://terms.fresha.com/privacy-policy">Fresha's global privacy policy</a>.</li>
<li><strong>${centre.name}</strong> runs the Fresha account and the booking system we use, and sends our emails and texts.</li>
<li><strong>Brevo</strong> sends emails and texts. Read <a href="https://www.brevo.com/legal/privacypolicy/">Brevo's privacy policy</a>.</li>
<li><strong>Hosting and backup providers</strong> store our office records and their backups.</li>
<li><strong>Google/Gmail</strong> provides the clinic email account. Google Maps is an external directions service; Google Maps receives technical information only when you choose a directions link. Read <a href="https://policies.google.com/privacy?hl=en-GB">Google's UK privacy policy</a> and <a href="https://policies.google.com/privacy/frameworks?hl=en-GB">international data-transfer frameworks</a>.</li>
<li><strong>WhatsApp/Meta</strong> carries messages you choose to send. Do not send health information there. Read the <a href="https://www.whatsapp.com/legal/privacy-policy-uk">WhatsApp privacy policy for the UK</a>.</li>
<li><strong>Cloudflare</strong> provides website delivery and security services and may handle the technical logs described above. Read <a href="https://www.cloudflare.com/policies/privacy/">Cloudflare's privacy policy</a> and its <a href="https://www.cloudflare.com/en-gb/cloudflare-customer-dpa/">published customer data-processing terms</a>.</li>
<li><strong>Telephone or telecom provider</strong> connects calls and handles call-routing data under its own privacy information. The particular provider may depend on the caller and network.</li>
</ul>
<p>Depending on the service and contract, a provider may act as our processor or as a separate controller. We may also disclose relevant data to professional advisers, insurers, regulators, law-enforcement bodies or courts where needed for advice, an actual legal claim or a legal obligation.</p>
<h2>Retention</h2>
<p>We keep each category only until its stated end criterion is met. A record moves to the complaint, legal-claim or financial category only when that separate purpose genuinely applies:</p>
<ul>
<li><strong>Email, WhatsApp and phone enquiries:</strong> until the enquiry is answered and any requested follow-up is complete. A clinic-created call note follows the enquiry criterion. Call-routing records held by a telephone provider follow that provider's published lifecycle.</li>
<li><strong>Fresha booking records:</strong> your booking stays in the Fresha account and in our own copy after your visit, so that we can see your past appointments and answer questions about them. We keep it until you ask us to delete it, or until we no longer need it for that. Payment records follow the financial rule below.</li>
<li><strong>Offers and news:</strong> until you unsubscribe or tell us to stop. We then keep your email address or number on a stop list, so that we do not write to you again.</li>
<li><strong>Consultation safety information:</strong> until the appointment and any directly related safety follow-up are complete. It is not moved into an ordinary complaint record automatically; if separate complaint consent or the legal-claims condition applies, the relevant complaint or legal-claim criterion below governs that necessary copy.</li>
<li><strong>Financial records:</strong> until the statutory financial-record period has ended.</li>
<li><strong>Complaints:</strong> until the complaint response and any agreed follow-up are complete. Special category information received without a valid Article 9 condition is omitted, restricted or deleted.</li>
<li><strong>Legal claims and advice:</strong> until legal advice, proceedings or legal rights no longer require the record and any applicable period for establishing, exercising or defending those rights has ended.</li>
<li><strong>Cloudflare security logs:</strong> until the security event is closed and the log is no longer needed for detection, investigation or defence, subject to Cloudflare's service lifecycle.</li>
</ul>
<p>Provider backup or deletion cycles can finish later under the provider's own documented schedule. You can ask which criterion currently applies to a particular record.</p>
<h2>Security</h2>
<p>This website is static. It has no forms and no database. Booking and message data instead sit in the provider services described above, so <strong>security</strong> also depends on the website hosting environment, those providers, the clinic's service accounts and the devices used to access them. No website, device or communications service can be made completely secure.</p>
<h2>International transfers</h2>
<p><strong>Processing outside the UK may occur under each provider's official notice or terms.</strong> Fresha describes mechanisms including adequacy rules, an IDTA or UK Addendum; Google publishes its international transfer frameworks; WhatsApp's UK notice describes adequacy decisions, an IDTA and UK Addendum; and Cloudflare publishes arrangements including the UK-US Data Bridge where eligible and contractual safeguards otherwise.</p>
<p>A restricted transfer is permitted only where a valid UK transfer mechanism applies. The relevant route depends on the provider, service and destination. Ask us for the relevant safeguard details or a copy that can lawfully be provided.</p>
<h2>Your data protection rights</h2>
<p>Depending on the circumstances, you may have rights of <strong>access</strong>, <strong>rectification</strong>, <strong>erasure</strong>, <strong>restriction</strong>, <strong>portability</strong>, and the right to <strong>object</strong>. Where processing relies on consent, you can <strong>withdraw consent</strong>. A right may be limited by an exemption or by the lawful basis being used. We may need enough information to confirm your identity and understand the request.</p>
<h2>Questions and complaints</h2>
<p>Contact ${us} at <a href="mailto:sincerityruqyah@gmail.com">sincerityruqyah@gmail.com</a>, call <a href="tel:+447552540000">07552 540000</a>, write to 330 Streatham High Rd, London SW16 6HH, or see <a href="/contact/">Find us</a>.</p>
<p>You can also complain to the Information Commissioner's Office. See the ICO's guide to <a href="https://ico.org.uk/for-the-public/how-to-make-a-data-protection-complaint/">making a data protection complaint</a>.</p>
</div>`,
};
