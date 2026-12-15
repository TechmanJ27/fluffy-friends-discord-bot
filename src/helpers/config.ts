import path from "node:path";
import {readFileSync, writeFileSync} from "node:fs";

export function loadXpConfig(): Promise<XpConfig> {
    const raw = readFileSync(path.join(__dirname, '../../config/xp.json'), 'utf8');
    return JSON.parse(raw);
}

export function updateXpConfig(field: keyof XpConfig, value: any) {
    const raw = readFileSync(path.join(__dirname, '../../config/xp.json'), 'utf8');
    let parsed: XpConfig = JSON.parse(raw);
    parsed[field] = value;
    try {
        writeFileSync(path.join(__dirname, '../../config/xp.json'), parsed.toString());
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
}

export function loadMainConfig(): Config {
    const raw = readFileSync(path.join(__dirname, '../../config/main_config.json'), 'utf8');
    return JSON.parse(raw);
}