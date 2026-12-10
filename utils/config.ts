import * as z from "zod"; 
 
const Config = z.object({ 
  terms: z.string().optional(),
  privacyPolicy: z.string().optional()
});