import { Inngest } from "inngest";
import { env } from "@/lib/env";

export const inngest = new Inngest({
  id: "saas-boilerplate",
  eventKey: env.INNGEST_EVENT_KEY,
});
