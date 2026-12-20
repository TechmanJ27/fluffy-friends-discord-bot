import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type {Xp} from "../types/xp.js";

export interface SettingMap {
    XpConfig: XpConfig;
    Config: Config;
    Xp: Xp;
}

export type Setting = keyof SettingMap;

const DATA_PATH = path.join(import.meta.dirname, "../../data/");

export function readSetting<S extends Setting>(setting: S): SettingMap[S] {
    if (!setting) throw new Error("Setting not found");

    const filePath = path.join(DATA_PATH, setting, ".json");
    const raw = readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);

    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new Error("Invalid configuration format");
    }

    return parsed as SettingMap[S];
}

export function updateSetting<S extends Setting, K extends keyof SettingMap[S]>(
    setting: S,
    field: K,
    value: SettingMap[S][K]
): boolean {
    try {
        const parsed = readSetting(setting);
        parsed[field] = value;

        const filePath = path.join(DATA_PATH, setting);
        writeFileSync(filePath, JSON.stringify(parsed, null, 2), "utf8");
        return true;
    } catch (e) {
        console.error(`Failed to update setting "${setting}":`, e);
        return false;
    }
}