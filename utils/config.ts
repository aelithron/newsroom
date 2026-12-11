import { access, constants, copyFile, mkdir, readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import * as z from "zod"; 
 
const Config = z.strictObject({ 
  terms: z.string().nullable(),
  privacyPolicy: z.string().nullable()
});

export async function loadConfig(): Promise<z.output<typeof Config>> {
  const configFile = path.join(path.dirname(process.env.CONFIG_PATH || (path.dirname(fileURLToPath(import.meta.url)) + "../")), "config/config.json");
  try {
    await access(configFile, constants.F_OK);
  } catch {
    console.warn("Couldn't find the config, copying default!");
    await mkdir(path.dirname(configFile));
    await copyFile(path.join(path.dirname(fileURLToPath(import.meta.url)), "../example.config.json"), configFile);
  }
  const file = await readFile(configFile, "utf8");
  try {
    return await Config.parseAsync(JSON.parse(file));
  } catch (e) {
    throw new Error(`Error loading config from "${configFile}": ${e}`);
  }
}