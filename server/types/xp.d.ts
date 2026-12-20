export interface UserXp {
    level: number;
    fromLevel: number;
    total: number;
    rank: number;
}

export type Xp = Record<string, UserXp | undefined>;