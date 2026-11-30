/** A schema.org JSON-LD script tag */
export function JsonLdScript({ data }: { data: object }) {
  return (
    <script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
      type="application/ld+json"
    />
  );
}

export default function JsonLd() {
  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": "https://jiaweing.com/#profilepage",
    url: "https://jiaweing.com",
    name: "Jia Wei Ng — Portfolio",
    mainEntity: {
      "@type": "Person",
      "@id": "https://jiaweing.com/#person",
      name: "Jia Wei Ng",
      alternateName: "Jay",
      url: "https://jiaweing.com",
      image: {
        "@type": "ImageObject",
        url: "https://jiaweing.com/images/avatars/jiawei2.png",
        width: 512,
        height: 512,
      },
      sameAs: [
        "https://github.com/jiaweing",
        "https://www.linkedin.com/in/jiaweing/",
        "https://x.com/jiaweihq",
        "https://www.instagram.com/jiaweihq",
        "https://www.threads.net/@jiaweihq",
        "https://www.tiktok.com/@jiaweihq",
        "https://www.youtube.com/@jiaweihq",
        "https://www.youtube.com/@iam_jiawei",
      ],
      jobTitle: "Founder & CEO",
      worksFor: [
        {
          "@type": "Organization",
          "@id": "https://amajor.ai/#organization",
          name: "amajor.ai",
          url: "https://amajor.ai",
        },
        {
          "@type": "Organization",
          name: "ryuhq.com",
          url: "https://ryuhq.com",
        },
        {
          "@type": "Organization",
          name: "supply.tf",
          url: "https://supply.tf",
        },
      ],
      alumniOf: [
        {
          "@type": "EducationalOrganization",
          name: "University of Glasgow",
          url: "https://www.gla.ac.uk",
        },
        {
          "@type": "EducationalOrganization",
          name: "Singapore Institute of Technology",
          url: "https://www.singaporetech.edu.sg",
        },
      ],
      knowsAbout: [
        "Software Engineering",
        "Web Development",
        "Artificial Intelligence",
        "Blockchain",
        "Game Development",
        "Design",
      ],
      nationality: {
        "@type": "Country",
        name: "Singapore",
      },
      address: {
        "@type": "PostalAddress",
        addressCountry: "Singapore",
      },
      description:
        "Founder & CEO at amajor.ai, building AI agent products. Co-founder of ryu. Based in Singapore.",
    },
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Jia Wei Ng - Portfolio",
    url: "https://jiaweing.com",
    author: {
      "@type": "Person",
      "@id": "https://jiaweing.com/#person",
      name: "Jia Wei Ng",
      url: "https://jiaweing.com",
    },
    description:
      "Founder & CEO at amajor.ai, building AI agent products. Co-founder of ryu. Based in Singapore.",
    publisher: {
      "@type": "Person",
      "@id": "https://jiaweing.com/#person",
      name: "Jia Wei Ng",
    },
    inLanguage: "en-US",
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://amajor.ai/#organization",
    name: "amajor.ai",
    url: "https://amajor.ai",
    founder: {
      "@type": "Person",
      "@id": "https://jiaweing.com/#person",
      name: "Jia Wei Ng",
    },
    description: "AI agent products company.",
  };

  const podcastSchema = {
    "@context": "https://schema.org",
    "@type": "PodcastSeries",
    name: "Update Night",
    url: "https://updatenight.com",
    author: {
      "@type": "Person",
      "@id": "https://jiaweing.com/#person",
      name: "Jia Wei Ng",
    },
    description: "Weekly tech podcast hosted by Jia Wei Ng.",
    inLanguage: "en-US",
  };

  const schemas = [
    profilePageSchema,
    websiteSchema,
    organizationSchema,
    podcastSchema,
  ];

  return (
    <>
      {schemas.map((schema, index) => (
        <JsonLdScript data={schema} key={`json-ld-${index}`} />
      ))}
    </>
  );
}
