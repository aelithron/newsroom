import { access, constants, copyFile, mkdir, readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import * as z from "zod"; 
import yaml from "yaml";
 
export const Config = z.strictObject({
  lengthLimits: z.strictObject({
    names: z.number().positive().default(128),
    titles: z.number().positive().default(256),
    emails: z.number().positive().default(320),
    contents: z.number().positive().default(4096)
  }),
  features: z.strictObject({
    createPapers: z.boolean().default(true),
    signUps: z.boolean().default(true)
  }),
  terms: z.string().nullable(),
  privacyPolicy: z.string().nullable()
});

export async function loadConfig(): Promise<z.output<typeof Config>> {
  const configFile = path.join(path.dirname(process.env.CONFIG_PATH || (path.dirname(fileURLToPath(import.meta.url)) + "../")), "config/config.yaml");
  try {
    await access(configFile, constants.F_OK);
  } catch {
    console.warn("Couldn't find the config, copying default!");
    await mkdir(path.dirname(configFile));
    await copyFile(path.join(path.dirname(fileURLToPath(import.meta.url)), "../example.config.yaml"), configFile);
  }
  const file = await readFile(configFile, "utf8");
  try {
    return await Config.parseAsync(yaml.parse(file));
  } catch (e) {
    throw new Error(`Error loading config from "${configFile}": ${e}`);
  }
}