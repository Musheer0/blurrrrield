import { createBlurfieldClient } from "@blurfield/js";

export const blurfield = createBlurfieldClient({
  baseUrl: process.env.BURRFIELD_URL,
  apiKey: process.env.BLURFIELD_API_KEY,
});