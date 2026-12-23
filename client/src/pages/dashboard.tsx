import { useEffect, useState } from 'react';
import './dashboard.css';

type SectionName = 'Config' | 'XpConfig' | 'Xp';
type SettingValue = string | number | boolean;
type FlatSettings = Record<string, SettingValue>;

function flattenObject(
    obj: Record<string, unknown>,
    prefix = ''
): FlatSettings {
  const result: FlatSettings = {};

  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;

    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value as Record<string, unknown>, path));
    } else if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
    ) {
      result[path] = value;
    }
  }

  return result;
}

export function Dashboard() {
  const [initialConfig, setInitialConfig] = useState<FlatSettings>({});
  const [config, setConfig] = useState<FlatSettings>({});
  const [dirtyConfig, setDirtyConfig] = useState<FlatSettings>({});

  const [status, setStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const hasChanges = Object.keys(dirtyConfig).length > 0;

  const handleLogout = async () => {
    try {
      await fetch('/auth/logout', { method: 'POST', credentials: 'include' });
    } finally {
      window.location.href = '/login';
    }
  };

  async function fetchSection(section: SectionName) {
    const params = new URLSearchParams({ section });
    const res = await fetch(`/api/section?${params.toString()}`, {
      method: 'GET',
      credentials: 'include',
    });

    if (res.status === 401 || res.status === 403) {
      window.location.href = '/login';
      return null;
    }

    if (!res.ok) throw new Error('Failed to load settings');
    return res.json();
  }

  useEffect(() => {
    fetchSection('Config')
        .then((data) => {
          if (data && typeof data === 'object') {
            const flat = flattenObject(data);
            setInitialConfig(flat);
            setConfig(flat);
            setDirtyConfig({});
          }
        })
        .catch(() => setStatus('Error loading settings'))
        .finally(() => setIsLoading(false));
  }, []);

  function updateSetting(key: string, value: SettingValue) {
    setConfig((prev) => ({ ...prev, [key]: value }));

    setDirtyConfig((prev) => {
      const next = { ...prev };

      if (initialConfig[key] === value) {
        delete next[key];
      } else {
        next[key] = value;
      }
      return next;
    });
  }

  async function saveSection(section: SectionName, settings: FlatSettings) {
    if (Object.keys(settings).length === 0) return;

    setIsSaving(true);
    setStatus('Saving...');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, settings }),
      });

      if (res.status === 401 || res.status === 403) {
        window.location.href = '/login';
        return;
      }

      if (!res.ok) throw new Error('Failed to save');

      setInitialConfig((prev) => ({ ...prev, ...settings }));
      setDirtyConfig({});
      setStatus('Saved!');
      setTimeout(() => setStatus(null), 3000);
    } catch {
      setStatus('Error saving settings');
    } finally {
      setIsSaving(false);
    }
  }

  return (
      <div>
        <h1>Dashboard</h1>
        <section id={"main.config"}>
          <label htmlFor="xp-switch">
            <input
                type="checkbox"
                id="xp-switch"
                disabled={isLoading || isSaving}
                checked={Boolean(config['switches.xpSwitch'])}
                onChange={(e) => updateSetting('switches.xpSwitch', e.target.checked)}
            />
            Enable XP Switch
          </label>
          <button
              disabled={isLoading || isSaving || !hasChanges}
              onClick={() => saveSection('Config', dirtyConfig)}
          >
            {isSaving ? 'Saving...' : 'Save settings'}
          </button>
        </section>
        <section id={"xp.config"}></section>
        <button onClick={handleLogout}>Log out</button>
        {status && <p role="status">{status}</p>}
      </div>
  );
}