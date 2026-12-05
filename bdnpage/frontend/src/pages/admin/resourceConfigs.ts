export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "email"
  | "url"
  | "date"
  | "boolean"
  | "select"
  | "image"
  | "multiselect";

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  help?: string;
};

export type ResourceConfig = {
  key: string;
  title: string;
  endpoint: string;
  fields: FieldConfig[];
  columns: string[];
  titleField: string;
  canCreate?: boolean;
};

export const resources: Record<string, ResourceConfig> = {
  packages: {
    key: "packages",
    title: "Packages",
    endpoint: "packages",
    titleField: "name",
    columns: ["name", "most_pop", "added_date"],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image", label: "Image", type: "image" },
      { name: "most_pop", label: "Most popular", type: "boolean" },
      { name: "sort_order", label: "Sort order", type: "number", help: "Lower number shows first (Starter=1, Professional=2, Advanced=3, Premium=4)." },
      { name: "features", label: "Features", type: "multiselect", help: "Select the features included in this package." },
    ],
  },
  projects: {
    key: "projects",
    title: "Projects",
    endpoint: "projects",
    titleField: "title",
    columns: ["title", "category_name", "date", "added_date"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image", label: "Image", type: "image" },
      { name: "link", label: "Link", type: "url" },
      {
        name: "category",
        label: "Category",
        type: "select",
        options: [
          { value: "2", label: "Branding" },
          { value: "3", label: "Web Development" },
          { value: "4", label: "Digital Marketing" },
        ],
      },
      { name: "date", label: "Date", type: "date" },
      { name: "is_logo", label: "Show as logo card", type: "boolean", help: "Fits the image inside the card instead of cropping it." },
    ],
  },
  personnel: {
    key: "personnel",
    title: "Team",
    endpoint: "personnel",
    titleField: "name",
    columns: ["name", "position", "location"],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "position", label: "Position", type: "text", required: true },
      { name: "location", label: "Location", type: "text" },
      { name: "image", label: "Image", type: "image" },
      { name: "facebook", label: "Facebook URL", type: "url" },
      { name: "instagram", label: "Instagram URL", type: "url" },
      { name: "linkedin", label: "LinkedIn URL", type: "url" },
    ],
  },
  vacancies: {
    key: "vacancies",
    title: "Vacancies",
    endpoint: "vacancies",
    titleField: "title",
    columns: ["title", "company", "location", "job_type", "application_deadline"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "location", label: "Location", type: "text" },
      { name: "company", label: "Company", type: "text" },
      { name: "salary", label: "Salary", type: "number" },
      {
        name: "job_type",
        label: "Job type",
        type: "select",
        options: [
          { value: "Full-time", label: "Full-time" },
          { value: "Part-time", label: "Part-time" },
          { value: "Contract", label: "Contract" },
        ],
      },
      { name: "application_deadline", label: "Deadline", type: "date" },
    ],
  },
  testimonials: {
    key: "testimonials",
    title: "Testimonials",
    endpoint: "testimonials",
    titleField: "person",
    columns: ["person", "position", "added_date"],
    fields: [
      { name: "person", label: "Person", type: "text", required: true },
      { name: "position", label: "Position", type: "text" },
      { name: "testimonial", label: "Testimonial", type: "textarea" },
      { name: "image", label: "Image", type: "image" },
    ],
  },
  categories: {
    key: "categories",
    title: "Categories",
    endpoint: "categories",
    titleField: "name",
    columns: ["name", "description"],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image", label: "Image", type: "image" },
    ],
  },
  features: {
    key: "features",
    title: "Features",
    endpoint: "features",
    titleField: "name",
    columns: ["name", "category_name", "price"],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "price", label: "Price", type: "number" },
      { name: "category", label: "Category", type: "select", help: "Group this feature under a category." },
    ],
  },
  comments: {
    key: "comments",
    title: "Comments",
    endpoint: "comments",
    titleField: "name",
    columns: ["name", "email", "phone", "added_date"],
    fields: [],
  },
  subscribers: {
    key: "subscribers",
    title: "Subscribers",
    endpoint: "subscribers",
    titleField: "email",
    columns: ["email", "added_date"],
    fields: [],
  },
  orders: {
    key: "orders",
    title: "Orders",
    endpoint: "orders",
    titleField: "name",
    columns: ["id", "name", "company", "phone", "email", "package", "added_date"],
    fields: [],
  },
  notifications: {
    key: "notifications",
    title: "Notifications",
    endpoint: "notifications",
    titleField: "message",
    columns: ["user", "order", "message", "is_read", "created_at"],
    fields: [{ name: "is_read", label: "Read", type: "boolean" }],
    canCreate: false,
  },
};