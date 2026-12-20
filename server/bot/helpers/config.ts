import path from "node:path";
import {readFileSync} from "node:fs";

export function loadXpConfig(): XpConfig {
    const raw = readFileSync(path.join(import.meta.dirname, '../../config/XpConfig.json'), 'utf8');
    return JSON.parse(raw);
}

export function loadMainConfig(): Config {
    const raw = readFileSync(path.join(import.meta.dirname, '../../config/Config.json'), 'utf8');
    return JSON.parse(raw);
}