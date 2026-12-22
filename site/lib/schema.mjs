// One linked description of the clinic. Home and Find us carry the full record; every other page carries a short one with the same @id.
import {biz, hours, wet, ORIGIN, book} from "./kit.mjs";

export const CLINIC = `${ORIGIN}/#clinic`;
export const SITE = `${ORIGIN}/#website`;
const plain = (url) => url.replace(/&amp;/g, "&");

const open = hours.map(({days, opens, closes}) => ({"@type": "OpeningHoursSpecification", dayOfWeek: days, opens, closes}));

export const personNode = (p) => ({
  "@type": "Person",
  "@id": `${ORIGIN}/about/#${p.id}`,
  name: p.name,
  ...(p.honorificPrefix ? {honorificPrefix: p.honorificPrefix} : {}),
  jobTitle: p.jobTitle,
  gender: p.gender,
  knowsAbout: p.knowsAbout,
  worksFor: {"@id": CLINIC},
  url: `${ORIGIN}/about/#${p.id}`,
  ...(p.profileUrl ? {sameAs: [p.profileUrl]} : {}),
});

const offerPage = {"women-10": "/womens-hijama/", "men-10": "/mens-hijama/", "women-full": "/full-body-cupping/", "men-full": "/full-body-cupping/"};
export const offers = (...ids) => biz.services.filter((s) => !ids.length || ids.includes(s.id)).map((s) => ({
  "@type": "Offer",
  "@id": `${ORIGIN}/services/#${s.id}`,
  price: s.price.replace("£", ""),
  priceCurrency: "GBP",
  availability: "https://schema.org/InStock",
  url: plain(book(s.id)),
  itemOffered: {
    "@type": "Service",
    name: s.name === "Full body cupping" ? `${s.name} for ${s.audience.toLowerCase()}` : s.name,
    serviceType: "Wet cupping (hijama)",
    description: `${s.cups ? `${s.cups}, ` : ""}${s.durationMinutes} minutes, for ${s.audience.toLowerCase()}.`,
    audience: {"@type": "PeopleAudience", suggestedGender: s.audience === "Women" ? "female" : "male"},
    provider: {"@id": CLINIC},
    url: `${ORIGIN}${offerPage[s.id]}`,
  },
}));

export const clinicNode = () => ({
  "@type": "HealthAndBeautyBusiness",
  "@id": CLINIC,
  name: biz.name,
  alternateName: "Sincerity Cupping",
  description: `Hijama (wet cupping) clinic in Streatham, South London. Women see women and men see men. From ${wet.price}.`,
  url: `${ORIGIN}/`,
  logo: {"@type": "ImageObject", url: `${ORIGIN}/assets/img/sincerity-cupping-logo.svg`},
  image: [`${ORIGIN}/assets/img/share.jpg`],
  legalName: biz.company.legalName,
  parentOrganization: {"@type": "Organization", name: biz.centre.name, url: biz.centre.url},
  telephone: biz.telephone,
  priceRange: biz.priceRange,
  currenciesAccepted: "GBP",
  address: {"@type": "PostalAddress", streetAddress: biz.address.street, addressLocality: biz.address.locality, postalCode: biz.address.postcode, addressCountry: biz.address.country},
  containedInPlace: {"@type": "Place", name: biz.centre.name, url: biz.centre.url},
  geo: {"@type": "GeoCoordinates", latitude: biz.geo.latitude, longitude: biz.geo.longitude},
  hasMap: biz.googleMapsUrl,
  openingHoursSpecification: open,
  specialOpeningHoursSpecification: biz.closedDates.map((day) => ({"@type": "OpeningHoursSpecification", validFrom: day, validThrough: day, opens: "00:00", closes: "00:00"})),
  areaServed: biz.serviceAreas.map((name) => ({"@type": "Place", name: `${name}, London`})),
  knowsAbout: ["Hijama", "Wet cupping", "Cupping therapy", "Sunnah days for hijama"],
  employee: biz.practitioners.map((p) => ({"@id": `${ORIGIN}/about/#${p.id}`})),
  hasOfferCatalog: {"@type": "OfferCatalog", name: "Wet cupping appointments", itemListElement: offers()},
  potentialAction: {"@type": "ReserveAction", target: {"@type": "EntryPoint", urlTemplate: `${ORIGIN}/#book`, actionPlatform: ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"]}, result: {"@type": "Reservation", name: "Cupping appointment"}},
  sameAs: biz.sameAs,
});

const shortClinic = () => { const {"@type": type, "@id": id, name, alternateName, url, logo, image, telephone, priceRange, address, geo, hasMap, sameAs} = clinicNode(); return {"@type": type, "@id": id, name, alternateName, url, logo, image, telephone, priceRange, address, geo, hasMap, sameAs}; };

/** A guide written by the clinic. `published` is the day its web address first went live. */
export const articleNode = (page) => ({
  "@type": "Article",
  "@id": `${ORIGIN}${page.route}#article`,
  headline: page.guide.headline,
  description: page.description,
  inLanguage: "en-GB",
  datePublished: page.guide.published,
  dateModified: page.modified,
  author: {"@id": CLINIC},
  publisher: {"@id": CLINIC},
  image: [`${ORIGIN}/assets/img/share.jpg`],
  mainEntityOfPage: {"@id": `${ORIGIN}${page.route}#page`},
  ...(page.guide.sources.length ? {citation: page.guide.sources.map(([name, url]) => ({"@type": "WebPage", name, url}))} : {}),
});

export const websiteNode = () => ({"@type": "WebSite", "@id": SITE, url: `${ORIGIN}/`, name: biz.name, inLanguage: "en-GB", publisher: {"@id": CLINIC}});

export const pageNode = (page) => ({
  "@type": page.schemaType || "WebPage",
  "@id": `${ORIGIN}${page.route}#page`,
  url: `${ORIGIN}${page.route}`,
  name: page.title,
  description: page.description,
  inLanguage: "en-GB",
  isPartOf: {"@id": SITE},
  about: {"@id": CLINIC},
  dateModified: page.modified,
  primaryImageOfPage: {"@type": "ImageObject", url: `${ORIGIN}/assets/img/share.jpg`},
  ...(page.route === "/" ? {} : {breadcrumb: {"@id": `${ORIGIN}${page.route}#crumbs`}}),
});

export const crumbsNode = (page) => ({
  "@type": "BreadcrumbList",
  "@id": `${ORIGIN}${page.route}#crumbs`,
  itemListElement: [["Home", "/"], ...(page.parent ? [page.parent] : []), [page.crumb || page.nav || page.h1Text, page.route]]
    .map(([name, route], index) => ({"@type": "ListItem", position: index + 1, name, item: `${ORIGIN}${route}`})),
});

export const graph = (page) => ({
  "@context": "https://schema.org",
  "@graph": [
    ["/", "/contact/"].includes(page.route) ? clinicNode() : shortClinic(),
    websiteNode(),
    ...(["/", "/about/", "/contact/"].includes(page.route) ? biz.practitioners.map(personNode) : []),
    pageNode(page),
    ...(page.route === "/" ? [] : [crumbsNode(page)]),
    ...(page.guide ? [articleNode(page)] : []),
    ...(page.nodes ? page.nodes() : []),
  ],
});
