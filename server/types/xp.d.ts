interface UserXp {
    level: number;
    fromLevel: number;
    total: number;
    rank: number;
}

type Xp = Record<string, UserXp | undefined>;