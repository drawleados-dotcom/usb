/** Original homepage content. Anything saved in the admin panel overrides it. */
const YOUTUBE = "https://www.youtube.com/@UrbanspaceBuilders";

const video = (title: string, image: number, id: string) => ({
  title,
  image: `/images/video-${image}.webp`,
  link: `https://www.youtube.com/watch?v=${id}`,
});

const project = (name: string, image: number, status: string) => ({
  name,
  status,
  location: "Perumbakkam, Chennai",
  plot: "6,200 Sq.Ft Plot Area",
  buildUp: "6,200 Sq.Ft Build Up",
  image: `/images/project-${image}.webp`,
  link: "",
});

export const defaultContent = {
  text: {
    heroBadge: "19+ Years of Trusted Experience",
    heroTitle: "Premium Home Construction\nSimplified for Chennai’s Working\nProfessionals",
    aboutBadge: "About Urban Space Builders",
    aboutTitle: "Premium Home Construction for Chennai’s Working Professionals",
    aboutText:
      "Urban Space Builders was founded to make premium home construction simple and stress-free for Chennai’s working professionals. With over 19 years of industry experience, we are recognized among the trusted construction companies in Chennai for our transparent process, quality workmanship and customer-focused approach. Our architects and engineers manage every stage.",
    residentialTitleBold: "Residential Construction",
    residentialTitle: "Services\nDesigned Around You",
    residentialText:
      "Your home should suit your lifestyle, family needs, and future plans. Our residential construction services in Chennai include house planning, structural design, material selection, construction, & interior work. From compact homes to large residential buildings, our team manages every stage with clear communication, quality workmanship and expert supervision, from the first plan to final handover.",
    projectsBadge: "Our Completed Projects",
    projectsTitle: "Premium Residential Construction",
    projectsText:
      "A collection of thoughtfully designed homes built through our residential home construction expertise.\nEvery home tells a unique story. Explore the spaces where our client’s dreams became reality",
    appBadge: "My Home App | Urban Space Builders",
    appTitle: "Track Your Home\nConstruction in Chennai",
    appHighlight: "Live, From Anywhere",
    appText:
      "Stay Connected To Your Residential Home Construction Journey Through The My Home App. Track Progress, View Updates, Monitor Project Details, & Stay Informed From Planning To Handover.",
    companyLabel: "Urban Space Builders",
    companyTitle: "Leading Construction\nCompany in Chennai",
    companyText:
      "Urban Space Builders is a trusted Chennai construction company delivering well-planned, quality homes with skilled engineers and architects. From design to handover, we ensure quality, clear communication, on-time delivery, and budget control.",
    interiorsBadge: "About Urban Space Builders",
    interiorsTitle:
      "Transform Your Residential Space with Functional\nInterior Design and Turnkey Solutions in Chennai",
    interiorsText:
      "Our expert team of interior designers Chennai, works closely with you to create living spaces that are both beautiful and functional.",
    whyBadge: "Why Choose Us",
    whyTitle: "Your Residential Construction Dreams?",
    whyText:
      "At Urban Space Builders, one of the top construction companies in Chennai, we combine expertise, dedication, and a personal touch to bring your residential construction dreams to life.",
    careersBadge: "Careers at Urban Space Builders",
    careersTitle: "Join Our Urban Space\nBuilders Family & Build Homes,\nBuild Futures",
    careersText:
      "At Urban Space Builders, we believe our greatest asset is our talented team. As leading building contractors in Chennai, we’re dedicated to creating an environment that fosters collaboration, innovation, and excellence. Together, we build more than just homes we build lasting relationships and a stronger future.",
    careersButton: "Joint Our Team",
    teamBadge: "The Urbanspace Lifestyle",
    teamTitle: "More Than a Workplace, We’re a Team",
    teamText:
      "A supportive workplace where people collaborate, grow, celebrate, and build meaningful careers together.",
    packagesBadge: "Pricing Package",
    packagesTitle: "Explore Our Home Construction Packages",
    reviewsBadge: "Real Homes, Real Stories",
    reviewsTitle: "Hear from Our\nSatisfied Homeowners",
    faqTitle: "Frequently Asked Question",
  },
  heroPoints: [
    { line1: "Stress-Free", line2: "Construction" },
    { line1: "On-Time &", line2: "Within Budget" },
    { line1: "Quality", line2: "Materials" },
  ],
  projectStats: [
    { value: "70+", label: "Projects Completed" },
    { value: "25+", label: "Ongoing Projects" },
    { value: "20+", label: "Upcoming Projects" },
  ],
  companyStats: [
    { value: "70+", label: "Happy Clients" },
    { value: "50+", label: "Employees" },
    { value: "150+", label: "Contractors" },
    { value: "200,000+", label: "Sq.ft Projects" },
  ],
  channel: { name: "Urbanspace Builders", subscribers: "109K", stories: "445", views: "28M" },
  stories: [
    video("A glimpse of Urban Space Builders’ Ayudha Pooja Celebration.", 1, "Li0oSRe2N24"),
    video("Mr. Suresh’s Home Construction Experience", 2, "j9VXIHDY0DY"),
    video("Mr. Kalyanasundaram Home Interior", 3, "RrPCqDj56Y4"),
    video("Complete Home Walkthrough of Mr. Jaysun", 4, "Q9X5pT5FXBA"),
  ],
  projects: [
    project("Compact Villa", 1, "delivered"),
    {
      ...project("Mr. Balaji", 2, "delivered"),
      location: "Manivakkam, Chennai",
      plot: "1,163 Sq.Ft Plot Area",
      buildUp: "1,997 Sq.Ft Build Up",
    },
    {
      ...project("Mr. Jawahar Babu", 3, "delivered"),
      location: "Kolathur, Chennai",
      plot: "2,603 Sq.Ft Plot Area",
      buildUp: "3,521 Sq.Ft Build Up",
    },
    {
      ...project("Mr. Jaysun Rajan", 4, "delivered"),
      location: "Kelambakkam, Chennai",
      plot: "1,100 Sq.Ft Plot Area",
      buildUp: "1,100 Sq.Ft Build Up",
    },
    project("Anitha", 2, "under-construction"),
    project("Compact Villa", 3, "under-construction"),
    project("Compact Villa", 1, "under-construction"),
    project("Compact Villa", 3, "coming-soon"),
    project("Compact Villa", 1, "coming-soon"),
    project("Anitha", 2, "coming-soon"),
  ],
  appFeatures: [
    { title: "Project Timeline", text: "Known Each Stage In Real-Time" },
    { title: "Daily Updates", text: "Get Live Site Photos And Progress." },
    { title: "Stress- Free Construction", text: "Complete Transparency To Handover" },
    { title: "Seamless Communication", text: "Get Quick Responses Whenever Needed." },
  ],
  companyPoints: [
    { line1: "Experienced", line2: "Engineers", image: "/images/icon-engineer.png" },
    { line1: "Quality Home", line2: "Construction", image: "/images/icon-home.png" },
    { line1: "Architect-Led", line2: "Planning", image: "/images/icon-planning.png" },
  ],
  interiors: [
    { image: "/images/interior-1.jpg", alt: "Living room with a cove-lit ceiling and staircase" },
    { image: "/images/interior-2.jpg", alt: "Hall with a wooden display partition" },
    { image: "/images/interior-3.jpg", alt: "Bedroom with a full-height wardrobe" },
    { image: "/images/interior-4.jpg", alt: "Landing with a glass and steel railing" },
  ],
  reasons: [
    {
      accent: "Skilled",
      title: "Engineers",
      text: "With experienced engineers, we deliver high-quality craftsmanship & reliable construction solutions.",
      image: "/images/why-1.png",
    },
    {
      accent: "On-Time",
      title: "Delivery",
      text: "Our team ensures your project is completed on schedule, delivering your dream home as promised.",
      image: "/images/why-2.png",
    },
    {
      accent: "Real-Time",
      title: "Updates",
      text: "Stay informed with real-time project tracking, giving you full visibility into the construction progress.",
      image: "/images/why-3.png",
    },
    {
      accent: "Client-Centric",
      title: "Approach",
      text: "Stay informed with real-time project tracking, giving you full visibility into the construction progress.",
      image: "/images/why-4.png",
    },
  ],
  careerPerks: [
    { text: "Collaborative Environment" },
    { text: "Career Growth Opportunities" },
    { text: "Innovative Projects" },
    { text: "Supportive Culture" },
    { text: "Work-Life Balance" },
  ],
  team: [
    { image: "/images/team-1.jpg", alt: "Team meeting around a conference table" },
    { image: "/images/team-2.jpg", alt: "Team member receiving a gift" },
    { image: "/images/team-3.jpg", alt: "Office meeting room" },
    { image: "/images/team-4.jpg", alt: "Colleagues at a team outing" },
    { image: "/images/team-5.jpg", alt: "Team dinner" },
    { image: "/images/team-6.jpg", alt: "Urban Space reception desk" },
    { image: "/images/team-7.jpg", alt: "Group photo at a team event" },
  ],
  package: {
    label: "Architectural Signature",
    name: "Builder's Choice",
    description:
      "The ideal balance of luxury aesthetics, high-grade structural reinforcement, and designer finishes engineered for lasting value.",
    price: "₹2,299",
    unit: "/ sq.ft",
    oldPrice: "₹2,699",
    note: "SAVE ₹400 / SQ. FT. • LIMITED SLOTS",
  },
  packageFeatures: [
    { title: "Premium Flooring", text: "Double-charged finish with anti-skid bathroom tiles" },
    { title: "Premium Bath Fittings", text: "Concealed diverters, rain showers & soft-close fittings" },
    { title: "Electrical & Safety", text: "Flame-retardant wiring with MCB protection" },
    { title: "Windows & Frames", text: "Saint-Gobain glass with integrated mosquito mesh" },
    { title: "Teak Main Frame & UPVC 3-Track Windows", text: "Saint-Gobain glass & mosquito mesh integrated throughout" },
    { title: "10-Year Comprehensive Structural Warranty", text: "Secured with 100% Escrow milestone verification guarantee" },
  ],
  calculator: {
    badge: "Free Estimate Tool",
    title: "House Construction Cost Calculator",
    text: "Get a phase-wise budget for your home in under a minute.",
    baseMonths: 11,
    monthsPerFloor: 4,
    maxFloors: 4,
    parkingBay: 200,
    rangePercent: 8,
    loanRate: 8.5,
    loanYears: 20,
    disclaimer:
      "All figures are approximate estimates. Actual costs depend on site conditions, soil type, material price fluctuations, and contractor negotiations. Government approval charges, architect fees, EB/water connection charges, and interior furnishing are excluded.",
  },
  calculatorPackages: [
    { name: "Basic", rate: 1899, parkingRate: 1800, badge: "" },
    { name: "Standard", rate: 2199, parkingRate: 1900, badge: "" },
    { name: "Premium", rate: 2549, parkingRate: 2000, badge: "Popular" },
    { name: "Luxury", rate: 2899, parkingRate: 2100, badge: "" },
  ],
  calculatorAddons: [
    { name: "Waste Water Recycling Tank", unit: "fixed", price: 30000, quantity: 1 },
    { name: "Solar Panels (3kW)", unit: "fixed", price: 150000, quantity: 1 },
    { name: "Main Gate (MS / Sliding)", unit: "fixed", price: 125000, quantity: 1 },
    { name: "CCTV & Security System", unit: "fixed", price: 30000, quantity: 1 },
    { name: "Smart Home Automation", unit: "fixed", price: 20000, quantity: 1 },
    { name: "Lift (4 Passenger)", unit: "fixed", price: 800000, quantity: 1 },
    { name: "Conventional Septic Tank", unit: "litre", price: 23, quantity: 2000 },
    { name: "Underground Sump", unit: "litre", price: 25, quantity: 10000 },
    { name: "Overhead Concrete Tank", unit: "litre", price: 35, quantity: 2000 },
    { name: "Compound Wall", unit: "foot", price: 2300, quantity: 100 },
  ],
  calculatorPhases: [
    { name: "Foundation & Excavation", percent: 10 },
    { name: "RCC Structure", percent: 23 },
    { name: "Brickwork", percent: 10 },
    { name: "Plumbing", percent: 8 },
    { name: "Electrical", percent: 7 },
    { name: "Plastering", percent: 8 },
    { name: "Flooring", percent: 10 },
    { name: "Painting", percent: 5 },
    { name: "Doors & Windows", percent: 9 },
    { name: "Fixtures & Finishing", percent: 10 },
  ],
  reviews: [
    {
      name: "Liam Scott",
      date: "June 18, 2023",
      rating: 3,
      image: "/images/reviewer-1.jpg",
      text: "Absolutely amazing experience! They exceeded expectations in every way. The project was complex, but they handled it like pros. I would love to collaborate again in the future!",
    },
    {
      name: "Natalie Rodriguez",
      date: "July 30, 2023",
      rating: 3,
      image: "/images/reviewer-2.jpg",
      text: "The team is talented, and their product was good, but communication could be better. I had to follow up multiple times to get updates. If they improve responsiveness, they'd be perfect.",
    },
    {
      name: "James Wilson",
      date: "August 8, 2023",
      rating: 5,
      image: "/images/reviewer-3.jpg",
      text: "Flawless execution from start to finish! Their innovative approach helped us stand out in a competitive market. They even provided post-launch support, which was a great bonus.",
    },
    {
      name: "Olivia Bennett",
      date: "September 20, 2023",
      rating: 4,
      image: "/images/reviewer-4.jpg",
      text: "Their design work was stunning! We received many compliments from clients. However, their response time to emails could be improved. Despite this, I would still recommend them for high-quality work.",
    },
  ],
  faqs: [
    {
      question: "Why choose Urban Space Builders in Velachery?",
      answer:
        "Urban Space Builders is one of the trusted builders in Velachery, offering quality construction, transparent pricing, expert planning, and timely project delivery for residential homes.",
    },
    {
      question: "How much does house construction cost in Velachery?",
      answer:
        "Our Builder's Choice package is priced at ₹2,299 per sq.ft. The final cost depends on your plot, design and choice of materials.",
    },
    {
      question: "Do you provide turnkey home construction in Velachery?",
      answer:
        "Yes. We handle house planning, structural design, material selection, construction and interior work, from the first plan to final handover.",
    },
    {
      question: "How long does it take to build a house in Velachery?",
      answer:
        "The timeline depends on the size, design and site conditions of your home. We share a project schedule with you during planning.",
    },
    {
      question: "Can I track my home's construction progress?",
      answer:
        "Yes. With the My Home app you can track progress, view updates and monitor project details from planning to handover.",
    },
  ],
  links: {
    consultation: "#packages",
    contact: "#faq",
    joinTeam: "#team",
    teamMoments: "#team",
    interiors: "#interiors",
    projects: "#projects",
    knowMore: "#about",
    youtube: YOUTUBE,
    tour: YOUTUBE,
  },
  nav: [
    { label: "Home", href: "#home" },
    { label: "About Us", href: "#about" },
    { label: "Residential Construction", href: "#residential" },
    { label: "Packages", href: "#packages" },
    { label: "Construction Calculator", href: "/calculator" },
    { label: "Projects", href: "#projects" },
    { label: "Careers", href: "#careers" },
    { label: "Blog", href: "#team" },
  ],
};

export type Content = typeof defaultContent;
export type SectionKey = keyof Content;

export const projectStatuses = [
  { value: "delivered", label: "Delivered" },
  { value: "under-construction", label: "Under Construction" },
  { value: "coming-soon", label: "Coming Soon" },
];

export const addonUnits = [
  { value: "fixed", label: "Fixed price" },
  { value: "litre", label: "Per litre" },
  { value: "foot", label: "Per running foot" },
];
