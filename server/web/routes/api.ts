import express, { type Request, type Response } from "express";
import {
    readNestedSetting,
    updateNestedSetting,
    type Section,
    readSection,
} from "../../store/settings.js";

const apiRoutes = express.Router();

const VALID_SECTIONS: ReadonlySet<string> = new Set<Section>(["XpConfig", "Config", "Xp"]);
const BLOCKED_KEYS = new Set(["__proto__", "prototype", "constructor"]);

function isValidSection(value: unknown): value is Section {
    return typeof value === "string" && VALID_SECTIONS.has(value);
}

function parseFieldPath(raw: unknown): string[] | null {
    if (typeof raw !== "string" || !raw.trim()) return null;
    const keys = raw.split(".").map((k) => k.trim());
    if (keys.some((k) => !k || BLOCKED_KEYS.has(k))) return null;
    return keys;
}

// GET /setting?section=Config&setting=switches.xpSwitch
apiRoutes.get("/setting", (req: Request, res: Response) => {
    const { section, setting } = req.query;

    if (!isValidSection(section)) {
        res.status(400).json({ error: "Invalid or missing 'section' query parameter." });
        return;
    }

    const pathKeys = parseFieldPath(setting);
    if (!pathKeys) {
        res.status(400).json({ error: "Invalid or missing 'setting' query parameter." });
        return;
    }

    try {
        const data = readNestedSetting(section, pathKeys);
        res.json(data);
    } catch {
        res.status(500).json({ error: "Failed to read setting." });
    }
});

// GET /section?section=Config
apiRoutes.get("/section", (req: Request, res: Response) => {
    const { section } = req.query;

    if (!isValidSection(section)) {
        res.status(400).json({ error: "Invalid or missing 'section' query parameter." });
        return;
    }

    try {
        const data = readSection(section);
        res.json(data);
    } catch {
        res.status(500).json({ error: "Failed to read section." });
    }
});

// POST /settings
// Expected JSON body: { "section": "Config", "settings": { "switches.xpSwitch": true } }
apiRoutes.post("/settings", (req: Request, res: Response) => {
    const { section, settings } = req.body ?? {};

    if (!isValidSection(section)) {
        res.status(400).json({ error: "Invalid or missing 'section' in request body." });
        return;
    }

    if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
        res.status(400).json({ error: "Invalid or missing 'settings' object in request body." });
        return;
    }

    for (const [field, value] of Object.entries(settings)) {
        const pathKeys = parseFieldPath(field);
        if (!pathKeys) {
            res.status(400).json({ error: `Invalid setting key: '${field}'` });
            return;
        }

        if (value === undefined) {
            res.status(400).json({ error: `Missing value for setting: '${field}'` });
            return;
        }

        const success = updateNestedSetting(section, pathKeys, value);
        if (!success) {
            res.status(500).json({ error: `Failed to update setting: '${field}'` });
            return;
        }
    }

    res.json({ success: true, section, settings });
});

// GET /xp
apiRoutes.get("/xp", (_req: Request, res: Response) => {
    try {
        const xpData = readSection("Xp");
        res.json(xpData);
    } catch {
        res.status(500).json({ error: "Failed to load XP data." });
    }
});

export default apiRoutes;