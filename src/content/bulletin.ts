import { z } from "zod";
import raw from "./bulletin.json";

const shot = z.strictObject({
  speaker: z.enum(["Presenter", "Hiring manager", "Graduate"]),
  line: z.string().trim().min(1),
  visual: z.string().trim().min(1),
  duration: z.number().int().positive(),
});

export const graduateBulletin = z.tuple([shot, shot, shot, shot]).parse(raw);
