import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export interface SettingMap {
    XpConfig: XpConfig;
    Config: Config;
    Xp: Xp;
}

export type Section = keyof SettingMap;

const DATA_PATH = "../../data/";

export function readNestedSetting<S extends Section>(
    section: S,
    pathKeys: string[]
): unknown {
    let current: unknown = readSection(section);

    for (const key of pathKeys) {
        if (typeof current !== "object" || current === null || !(key in current)) {
            throw new Error(`Setting path not found: ${pathKeys.join(".")}`);
        }
        current = (current as Record<string, unknown>)[key];
    }

    return current;
}

export function readSection<S extends Section>(section: S): SettingMap[S] {
    const VALID_SECTIONS: Section[] = ["XpConfig", "Config", "Xp"];
    if (!VALID_SECTIONS.includes(section)) throw new Error("Invalid section");

    const filePath = path.join(DATA_PATH, `${section}.json`);
    const raw = readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);

    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new Error("Invalid configuration format");
    }

    return parsed as SettingMap[S];
}

export function updateNestedSetting<S extends Section>(
    section: S,
    pathKeys: string[],
    value: unknown
): boolean {
    try {
        const parsed = readSection(section) as Record<string, unknown>;
        let current = parsed;

        for (let i = 0; i < pathKeys.length - 1; i++) {
            const key = pathKeys[i]!;
            if (typeof current[key] !== "object" || current[key] === null) {
                throw new Error(`Invalid path segment: ${key}`);
            }
            current = current[key] as Record<string, unknown>;
        }

        const lastKey = pathKeys[pathKeys.length - 1]!;
        if (!(lastKey in current)) {
            throw new Error(`Unknown setting key: ${lastKey}`);
        }

        current[lastKey] = value;

        const filePath = path.join(DATA_PATH, `${section}.json`);
        writeFileSync(filePath, JSON.stringify(parsed, null, 2), "utf8");
        return true;
    } catch (e) {
        console.error(`Failed to update nested setting "${pathKeys.join(".")}":`, e);
        return false;
    }
}
