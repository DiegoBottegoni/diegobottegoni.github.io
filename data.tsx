import { nanoid } from "nanoid";

export const projects = [
  {
    id: nanoid(),
    img: "/userSphare-API.webp",
    github: "https://github.com/DiegoBottegoni/UserSphere",
    titleKey: "projects.userSphere.title",
    textKey: "projects.userSphere.text",
  },
  {
    id: nanoid(),
    img: "/ecommerce-img.webp",
    url: "https://13-comfy-store.netlify.app/",
    github: "https://github.com/DiegoBottegoni/13-comfy-store",
    titleKey: "projects.ecommerce.title",
    textKey: "projects.ecommerce.text",
  },
  {
    id: nanoid(),
    img: "/color-generator.webp",
    url: "https://009-color-generator.netlify.app/",
    github:
      "https://github.com/DiegoBottegoni/react-course-projects/tree/main/09-color-generator",
    titleKey: "projects.colorGenerator.title",
    textKey: "projects.colorGenerator.text",
  },
];
