export const homepageCaseStudyCategories = [
  { id: "all", caseIds: ["payem", "maruderm", "pardusDesktop"] },
  { id: "web", caseIds: ["payem"] },
  { id: "commerce", caseIds: ["maruderm"] },
  { id: "ai", caseIds: ["pardusDesktop"] },
] as const;

export const homepageCaseStudyDefinitions = [
  {
    id: "payem",
    image: {
      src: "/projects/payem/homepage.png",
      width: 1440,
      height: 1000,
    },
  },
  {
    id: "maruderm",
    image: {
      src: "/projects/maruderm/homepage.png",
      width: 1440,
      height: 900,
    },
  },
  {
    id: "pardusDesktop",
    image: {
      src: "/projects/pardus-desktop-assistant/dashboard.png",
      width: 1440,
      height: 900,
    },
  },
] as const;

export type HomepageCaseStudyCategoryId = (typeof homepageCaseStudyCategories)[number]["id"];
export type HomepageCaseStudyId = (typeof homepageCaseStudyDefinitions)[number]["id"];
