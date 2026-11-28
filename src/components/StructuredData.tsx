import React from "react";

/**
 * StructuredData Component
 *
 * Injects a Schema.org LocalBusiness (HomeAndConstructionBusiness & InteriorDesigner)
 * JSON-LD payload into the <head> for local search engines and Answer Engines (AEO).
 */
export default function StructuredData() {
  const logoUrl =
    "https://raw.githubusercontent.com/Ateeqqqq/intho-assets/refs/heads/main/interior_solutions_logo_black_bg_hq.png";

  const businessSchema = {
    "@context": "https://schema.org",
    "@type": ["HomeAndConstructionBusiness", "InteriorDesigner"],
    "@id": "https://www.interiorsolutionsho.com/#business",
    name: "Interior Solutions and Constructions",
    alternateName: "Interior Solutions Hyderabad",
    description:
      "Luxury turnkey interior design, modular kitchens, custom wardrobes, and residential villa construction firm in Hyderabad delivering 45-day turnkey handovers across West Hyderabad.",
    url: "https://www.interiorsolutionsho.com",
    logo: logoUrl,
    image: logoUrl,
    telephone: "+91 9100707409",
    email: "interiorsolutionsho@gmail.com",
    priceRange: "₹₹₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "Cash, Credit Card, Bank Transfer, UPI",
    address: {
      "@type": "PostalAddress",
      streetAddress: "201 West Field Center, Above Domino's, Tolichowki",
      addressLocality: "Hyderabad",
      addressRegion: "Telangana",
      postalCode: "500008",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 17.3995,
      longitude: 78.4124,
    },
    areaServed: [
      { "@type": "City", name: "Hyderabad" },
      { "@type": "AdministrativeArea", name: "Tolichowki" },
      { "@type": "AdministrativeArea", name: "Narsingi" },
      { "@type": "AdministrativeArea", name: "Kokapet" },
      { "@type": "AdministrativeArea", name: "Tellapur" },
      { "@type": "AdministrativeArea", name: "Nallagandla" },
      { "@type": "AdministrativeArea", name: "Gachibowli" },
      { "@type": "AdministrativeArea", name: "Jubilee Hills" },
      { "@type": "AdministrativeArea", name: "Banjara Hills" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "09:30",
        closes: "19:30",
      },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Turnkey Interior Design & Residential Construction Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Turnkey Home Interiors",
            description:
              "End-to-end residential interior design, BWP modular kitchens, bespoke wardrobes, false ceilings, and 45-day turnkey execution in Hyderabad.",
            areaServed: "Hyderabad",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Residential Construction & Villa Renovation",
            description:
              "Turnkey civil construction, architectural elevations, structural renovations, and villa interiors across West Hyderabad.",
            areaServed: "Hyderabad",
          },
        },
      ],
    },
    sameAs: [
      "https://www.instagram.com/interiorsolutionsho?dmpr=MWZ3aTVnM3lhZ2NsNA==",
      "https://www.youtube.com/@interiorsolutions",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(businessSchema),
      }}
    />
  );
}
