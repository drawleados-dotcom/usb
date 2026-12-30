import type { SectionKey } from "./defaults";
import { alt, area, findSection, image, link, number, text, title, yesNo, type Field, type Section } from "./schema";

/** One editing screen. Its parts are saved together. */
export type Panel = {
  id: string;
  title: string;
  description: string;
  /** Where to see the result on the website. */
  view?: string;
  parts: Section[];
};

/** A group of screens. `path` is its address in the admin panel. */
export type Area = { path: string; title: string; description: string; panels: Panel[] };

const list = (key: SectionKey) => findSection(key)!;

/** Edits some fields of a section and leaves the rest as they are. */
const part = (key: SectionKey, fields: Field[], heading = ""): Section => ({ key, title: heading, description: "", fields });

const photo = (name: string, label: string, extra: Partial<Field> = {}) => image({ name, label, ...extra });
const photoAlt = (name: string) => ({ ...alt, name });
const button = (name: string, label = "Button") => text(name, label, { max: 40 });

const linkFields = {
  consultation: link("consultation", "Book a Consultation", {
    help: "#enquiry opens the popup form. For WhatsApp, use https://wa.me/ and your number with country code.",
  }),
  contact: link("contact", "Contact Us", { help: "#contact goes to the contact form on the homepage." }),
  youtube: link("youtube", "Subscribe (YouTube channel)"),
  tour: link("tour", "Videos without their own link"),
  joinTeam: link("joinTeam", "Join Our Team"),
  teamMoments: link("teamMoments", "See More Team Moments"),
  interiors: link("interiors", "View Interior Works"),
  projects: link("projects", "View Project (default)"),
  knowMore: link("knowMore", "Know More"),
};

const links = (...names: (keyof typeof linkFields)[]): Section => ({
  key: "links",
  title: "Where the buttons go",
  description: "Each link is shared by every button of the same name on the website.",
  fields: names.map((name) => linkFields[name]),
});

const home: Area = {
  path: "pages/home",
  title: "Home",
  description: "Sections in the order they appear on the page.",
  panels: [
    {
      id: "hero",
      title: "Hero",
      description: "The first thing visitors see.",
      view: "/#home",
      parts: [
        part("text", [
          text("heroBadge", "Badge"),
          title("heroTitle"),
          button("heroButton", "Yellow button"),
          button("heroButton2", "White button"),
          photo("heroImage", "Background photo", { help: "Use a wide photo with open space on the left for the text." }),
          photoAlt("heroImageAlt"),
        ]),
        list("heroPoints"),
        links("consultation", "knowMore"),
      ],
    },
    {
      id: "numbers",
      title: "Project numbers",
      description: "The three large numbers below the hero.",
      view: "/#home",
      parts: [list("projectStats"), part("text", [photo("statsImage", "Background photo")], "Background")],
    },
    {
      id: "videos",
      title: "YouTube videos",
      description: "The channel banner and the video cards.",
      view: "/#videos",
      parts: [
        part(
          "channel",
          [
            text("name", "Channel name", { max: 60 }),
            button("button"),
            image({ label: "Channel picture" }),
            text("subscribers", "First number", { max: 12 }),
            text("subscribersLabel", "First label", { max: 24 }),
            text("stories", "Second number", { max: 12 }),
            text("storiesLabel", "Second label", { max: 24 }),
            text("views", "Third number", { max: 12 }),
            text("viewsLabel", "Third label", { max: 24 }),
          ],
          "Channel banner",
        ),
        list("stories"),
        links("youtube", "tour"),
      ],
    },
    {
      id: "about",
      title: "About",
      description: "Who you are, above the street illustration.",
      view: "/#about",
      parts: [
        part("text", [
          text("aboutBadge", "Badge"),
          title("aboutTitle"),
          area("aboutText", "Paragraph"),
          button("aboutButton"),
          photo("aboutImage", "Illustration"),
          photoAlt("aboutImageAlt"),
        ]),
        links("projects"),
      ],
    },
    {
      id: "chennai",
      title: "Chennai banner",
      description: "The yellow stamp illustration.",
      view: "/#about",
      parts: [
        part("text", [
          text("bannerTitle", "Hidden heading", { help: "Not visible on the page. Search engines and screen readers use it." }),
          photo("bannerImage", "Picture"),
          photoAlt("bannerImageAlt"),
        ]),
      ],
    },
    {
      id: "residential",
      title: "Residential construction",
      description: "Your main service and the company numbers.",
      view: "/#residential",
      parts: [
        part("text", [
          text("residentialTitleBold", "Heading, bold part"),
          title("residentialTitle", "Heading, rest"),
          area("residentialText", "Paragraph"),
          photo("residentialImage", "Picture", { help: "A PNG with a clear background looks best." }),
          photoAlt("residentialImageAlt"),
          photo("residentialBackground", "Background photo"),
        ]),
        list("companyStats"),
      ],
    },
    {
      id: "projects",
      title: "Projects",
      description: "Heading and project cards.",
      view: "/#projects",
      parts: [
        part("text", [
          text("projectsBadge", "Badge"),
          title("projectsTitle"),
          area("projectsText", "Paragraph"),
          button("projectsCardButton", "Link on each card"),
          button("projectsButton", "Button below the cards"),
        ]),
        list("projects"),
        links("projects"),
      ],
    },
    {
      id: "app",
      title: "My Home app",
      description: "The app section with the phone.",
      view: "/#app",
      parts: [
        part("text", [
          text("appBadge", "Badge"),
          title("appTitle"),
          text("appHighlight", "Heading, yellow part"),
          area("appText", "Paragraph"),
          photo("appImage", "Phone picture", { help: "A PNG with a clear background looks best." }),
          photoAlt("appImageAlt"),
          photo("appBackground", "Background photo"),
        ]),
        list("appFeatures"),
      ],
    },
    {
      id: "company",
      title: "Leading company",
      description: "The section with the engineer.",
      view: "/#company",
      parts: [
        part("text", [
          text("companyLabel", "Label"),
          title("companyTitle"),
          area("companyText", "Paragraph"),
          button("companyButton"),
          photo("companyImage", "Picture"),
          photoAlt("companyImageAlt"),
        ]),
        list("companyPoints"),
        links("consultation"),
      ],
    },
    {
      id: "interiors",
      title: "Interiors",
      description: "Interior design heading and photos.",
      view: "/#interiors",
      parts: [
        part("text", [
          text("interiorsBadge", "Badge"),
          title("interiorsTitle"),
          area("interiorsText", "Paragraph"),
          button("interiorsButton", "Grey button"),
          button("interiorsButton2", "Yellow button"),
        ]),
        list("interiors"),
        links("interiors", "consultation"),
      ],
    },
    {
      id: "why",
      title: "Why choose us",
      description: "Heading and the four photo cards.",
      view: "/#why",
      parts: [
        part("text", [text("whyBadge", "Badge"), title("whyTitle"), area("whyText", "Paragraph")]),
        list("reasons"),
      ],
    },
    {
      id: "careers",
      title: "Careers",
      description: "Why people should join you.",
      view: "/#careers",
      parts: [
        part("text", [
          text("careersBadge", "Badge"),
          title("careersTitle"),
          area("careersText", "Paragraph"),
          button("careersButton"),
          photo("careersImage", "Picture"),
          photoAlt("careersImageAlt"),
        ]),
        list("careerPerks"),
        links("joinTeam"),
      ],
    },
    {
      id: "team",
      title: "Team",
      description: "Heading and team photos.",
      view: "/#team",
      parts: [
        part("text", [text("teamBadge", "Badge"), title("teamTitle"), area("teamText", "Paragraph"), button("teamButton")]),
        list("team"),
        links("teamMoments"),
      ],
    },
    {
      id: "packages",
      title: "Packages",
      description: "The pricing card.",
      view: "/#packages",
      parts: [
        part("text", [text("packagesBadge", "Badge"), title("packagesTitle")]),
        list("package"),
        list("packageFeatures"),
      ],
    },
    {
      id: "faq",
      title: "FAQs",
      description: "Questions and answers.",
      view: "/#faq",
      parts: [part("text", [title("faqTitle")]), list("faqs")],
    },
  ],
};

const calculator: Area = {
  path: "pages/calculator",
  title: "Construction calculator",
  description: "Text, rates and settings for the cost calculator.",
  panels: [
    { id: "calculator-settings", title: "Text and settings", description: "Page text, timeline and loan settings.", view: "/calculator", parts: [list("calculator")] },
    ...(["calculatorPackages", "calculatorAddons", "calculatorPhases"] as const).map((key) => ({
      id: key.replace("calculator", "calculator-").toLowerCase(),
      title: list(key).title.replace("Calculator ", "").replace(/^./, (letter) => letter.toUpperCase()),
      description: list(key).description,
      view: "/calculator",
      parts: [list(key)],
    })),
  ],
};

const blog: Area = {
  path: "pages/blog",
  title: "Blog",
  description: "Text around your articles. Write the articles themselves under Blogs.",
  panels: [
    {
      id: "blog-page",
      title: "Blog page text",
      description: "The heading above the articles and the box below each one.",
      view: "/blog",
      parts: [
        part("blogPage", [
          text("badge", "Badge"),
          title("title"),
          area("text", "Paragraph", { max: 300 }),
          text("empty", "Message while there are no articles"),
        ]),
        part(
          "blogPage",
          [text("ctaTitle", "Heading"), button("ctaButton"), area("ctaText", "Paragraph", { max: 300 })],
          "Box below each article",
        ),
      ],
    },
  ],
};

export const pageAreas = [home, calculator, blog];

const success = area("success", "Message after sending", { max: 200 });
const note = area("note", "Small print under the button", { max: 300, optional: true });

const forms: Area = {
  path: "forms",
  title: "Forms",
  description: "Everything visitors send arrives under Leads.",
  panels: [
    {
      id: "contact",
      title: "Contact form",
      description: "The form at the bottom of the homepage.",
      view: "/#contact",
      parts: [
        part("contactForm", [text("badge", "Badge"), title("title"), area("text", "Paragraph", { max: 300 }), button("button"), note, success]),
        list("contactFields"),
      ],
    },
    {
      id: "popup",
      title: "Popup form",
      description: "Opens from every button that links to #enquiry. It can also open by itself.",
      view: "/#enquiry",
      parts: [
        part("popup", [
          text("title", "Heading", { max: 80 }),
          button("button"),
          area("text", "Paragraph", { max: 300 }),
          image({ optional: true, help: "Shown beside the form on larger screens." }),
          { ...alt, name: "imageAlt", optional: true },
          note,
          success,
        ]),
        part(
          "popup",
          [
            {
              name: "auto",
              label: "Open by itself",
              type: "select",
              options: [
                { value: "off", label: "No, only from buttons" },
                { value: "on", label: "Yes, after a delay" },
              ],
            },
            number("delay", "Delay (seconds)", 1, 600),
            {
              name: "repeat",
              label: "Show the same visitor again",
              type: "select",
              options: [
                { value: "visit", label: "On their next visit" },
                { value: "day", label: "After a day" },
                { value: "week", label: "After a week" },
                { value: "month", label: "After a month" },
              ],
            },
          ],
          "Opening",
        ),
        list("popupFields"),
      ],
    },
    {
      id: "calculator",
      title: "Calculator form",
      description: "Opens when a visitor calculates a cost. The cost shows after they send it.",
      view: "/calculator",
      parts: [
        part("calculatorForm", [text("title", "Heading", { max: 80 }), button("button"), area("text", "Paragraph", { max: 300 }), note]),
        list("calculatorFields"),
      ],
    },
  ],
};

const headerFooter: Area = {
  path: "header-footer",
  title: "Header & footer",
  description: "Shown on every page.",
  panels: [
    {
      id: "header",
      title: "Header",
      description: "Logo, menu and contact button.",
      view: "/",
      parts: [
        part("header", [image({ name: "logo", label: "Logo" }), { ...alt, name: "logoAlt", label: "Logo description" }, button("button")]),
        list("nav"),
        links("contact"),
      ],
    },
    {
      id: "footer",
      title: "Footer",
      description: "Phone, email and address come from Settings, Business details.",
      view: "/#footer",
      parts: [
        part("footer", [
          image({ name: "logo", label: "Logo" }),
          area("text", "Paragraph", { max: 300 }),
          text("linksTitle", "Links heading", { max: 40 }),
          text("contactTitle", "Contact heading", { max: 40 }),
          text("socialTitle", "Social heading", { max: 40 }),
          text("copyright", "Copyright line", { help: "{year} becomes the current year." }),
        ]),
        list("footerLinks"),
        list("socials"),
      ],
    },
  ],
};

const seoFields = [
  text("title", "Title", { max: 70, help: "The blue line in Google. Keep it under about 60 characters." }),
  area("description", "Description", { max: 200, help: "The text under the title in Google. Aim for 120 to 160 characters." }),
  image({ label: "Sharing picture", optional: true, help: "Shown when the page is shared. Leave empty to use the general one." }),
];

const seo: Area = {
  path: "seo",
  title: "SEO",
  description: "How your pages look in Google and when shared. Each blog post has its own SEO fields in its editor.",
  panels: [
    {
      id: "general",
      title: "General",
      description: "Applies to the whole website. The sitemap is made automatically at /sitemap.xml.",
      parts: [
        part("seo", [
          text("siteName", "Website name", { max: 60 }),
          link("siteUrl", "Website address", {
            optional: true,
            absolute: true,
            help: "Your live address, such as https://www.example.com. Needed for the sitemap and sharing pictures.",
          }),
          image({ label: "General sharing picture", optional: true }),
          { name: "visible", label: "Show the website in Google", type: "select", options: yesNo },
          text("verification", "Google Search Console code", {
            optional: true,
            max: 100,
            help: "Only the code inside content=\"…\" of the HTML tag.",
          }),
        ]),
      ],
    },
    { id: "home", title: "Home", description: "Search and sharing details for the homepage.", view: "/", parts: [part("seoHome", seoFields)] },
    { id: "calculator", title: "Construction calculator", description: "Search and sharing details for the calculator.", view: "/calculator", parts: [part("seoCalculator", seoFields)] },
    { id: "blog", title: "Blog page", description: "Search and sharing details for the list of articles.", view: "/blog", parts: [part("seoBlog", seoFields)] },
  ],
};

const settings: Area = {
  path: "settings",
  title: "Settings",
  description: "Website icon and title, business details, buttons and your account.",
  panels: [
    {
      id: "website",
      title: "Website icon, title and description",
      description: "What people see in the browser tab and in Google. Other pages have their own title and description under SEO.",
      view: "/",
      parts: [
        part("seo", [
          image({ name: "favicon", label: "Favicon (browser tab icon)", help: "Use a square picture with a simple symbol. It is shown very small, on white." }),
          text("siteName", "Website name", { max: 60 }),
        ]),
        part("seoHome", [seoFields[0], seoFields[1]], "Homepage title and description"),
      ],
    },
    {
      id: "business",
      title: "Business details",
      description: "Shown in the contact section and the footer. Empty details are hidden.",
      view: "/#contact",
      parts: [
        part("business", [
          text("name", "Business name", { max: 60 }),
          text("phone", "Phone", { max: 24, optional: true, help: "Include the country code, such as +91 98765 43210." }),
          text("whatsapp", "WhatsApp number", { max: 24, optional: true, help: "Include the country code." }),
          text("email", "Email", { max: 100, optional: true }),
          area("address", "Address", { max: 300, optional: true }),
          text("hours", "Opening hours", { max: 80, optional: true }),
          link("map", "Google Maps link", { optional: true, absolute: true }),
        ]),
      ],
    },
    {
      id: "links",
      title: "Buttons and links",
      description:
        "Where each button goes. Use a full address (https://…), a phone (tel:…), an email (mailto:…), a page (/blog), a section (#projects) or #enquiry for the popup.",
      parts: [part("links", Object.values(linkFields))],
    },
  ],
};

export const areas = [...pageAreas, forms, headerFooter, seo, settings];

/** Has its own page, because it also holds the Google connection. */
export const reviewsPanel: Panel = {
  id: "google-reviews",
  title: "Google reviews",
  description: "",
  view: "/#reviews",
  parts: [
    part("text", [
      text("reviewsBadge", "Badge"),
      title("reviewsTitle"),
      button("reviewsButton", "Google button"),
    ], "Section text"),
    list("reviews"),
  ],
};

/** `path` is "pages/home/hero", "seo/general" or "google-reviews". */
export function findPanel(path: string) {
  if (path === reviewsPanel.id) return reviewsPanel;
  const cut = path.lastIndexOf("/");
  return areas.find((area) => area.path === path.slice(0, cut))?.panels.find((panel) => panel.id === path.slice(cut + 1));
}

export const allPanels = [
  ...areas.flatMap((area) => area.panels.map((panel) => ({ path: `${area.path}/${panel.id}`, title: `${area.title}: ${panel.title}`, panel }))),
  { path: reviewsPanel.id, title: reviewsPanel.title, panel: reviewsPanel },
];
