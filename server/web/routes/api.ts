import express, { type Request, type Response } from "express";
import { readSetting, updateSetting, type Setting } from "../../store/settings.js";

const apiRoutes = express.Router();

const VALID_SETTINGS: ReadonlySet<string> = new Set<Setting>(["XpConfig", "Config", "Xp"]);

function isValidSetting(value: unknown): value is Setting {
    return typeof value === "string" && VALID_SETTINGS.has(value);
}

// GET /setting?setting=XpConfig
apiRoutes.get("/setting", (req: Request, res: Response) => {
    const { setting } = req.query;

    if (!isValidSetting(setting)) {
        res.status(400).json({ error: "Invalid or missing 'setting' query parameter." });
        return;
    }

    try {
        const data = readSetting(setting);
        res.json(data);
    } catch (e) {
        res.status(500).json({ error: "Failed to read setting." });
    }
});

// POST /setting
// Expected JSON body: { "setting": "XpConfig", "field": "someKey", "value": 123 }
apiRoutes.post("/setting", (req: Request, res: Response) => {
    const { setting, field, value } = req.body ?? {};

    if (!isValidSetting(setting)) {
        res.status(400).json({ error: "Invalid or missing 'setting' in request body." });
        return;
    }

    if (typeof field !== "string" || !field.trim()) {
        res.status(400).json({ error: "Invalid or missing 'field' in request body." });
        return;
    }

    if (value === undefined) {
        res.status(400).json({ error: "Missing 'value' in request body." });
        return;
    }

    const success = updateSetting(setting, field as never, value as never);

    if (!success) {
        res.status(500).json({ error: "Failed to update setting." });
        return;
    }

    res.json({ success: true, setting, field, value });
});

// GET /xp
apiRoutes.get("/xp", (_req: Request, res: Response) => {
    try {
        const xpData = readSetting("Xp");
        res.json(xpData);
    } catch (e) {
        res.status(500).json({ error: "Failed to load XP data." });
    }
});

export default apiRoutes;