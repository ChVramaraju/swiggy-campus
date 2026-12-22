import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Swiggy Campus"),
  NEXT_PUBLIC_APP_ENV: z.enum(["local", "preview", "production"]).default("local"),
  NEXT_PUBLIC_API_BASE_URL: z.string().url().default("http://localhost:8000/api/v1"),
  NEXT_PUBLIC_DEMO_MODE: z
    .enum(["true", "false"])
    .default("true")
    .transform((value) => value === "true"),
});

const parsedEnv = publicEnvSchema.safeParse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_DEMO_MODE: process.env.NEXT_PUBLIC_DEMO_MODE,
});

export const publicEnv = parsedEnv.success
  ? parsedEnv.data
  : {
      NEXT_PUBLIC_APP_NAME: "Swiggy Campus",
      NEXT_PUBLIC_APP_ENV: "local" as const,
      NEXT_PUBLIC_API_BASE_URL: "http://localhost:8000/api/v1",
      NEXT_PUBLIC_DEMO_MODE: true,
    };

export const siteConfig = {
  name: publicEnv.NEXT_PUBLIC_APP_NAME,
  tagline: "Campus food, intelligently connected.",
  description:
    "AI-powered campus food commerce and operations prototype connecting students, approved campus vendors, and college administrators.",
  disclaimer: "Hackathon prototype concept — not an official Swiggy production service.",
  routes: {
    home: "/",
    campus: "/campus",
    assistant: "/assistant",
    discover: "/discover",
    matching: "/matching",
    groupOrder: "/group-order",
    checkout: "/checkout",
    tracking: "/tracking",
    vendor: "/vendor",
    admin: "/admin",
    integrations: "/integrations",
  },
} as const;
