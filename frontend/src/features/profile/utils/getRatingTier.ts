export function getRatingTier( rating: number, gamesPlayed: number): string {
    if (gamesPlayed === 0) {
        return 'Unranked';
    }

    if (rating >= 2000) return 'Grandmaster';
    if (rating >= 1800) return 'Master';
    if (rating >= 1740) return 'Diamond I';
    if (rating >= 1670) return 'Diamond II';
    if (rating >= 1600) return 'Diamond III';
    if (rating >= 1400) return 'Platinum';
    if (rating >= 1200) return 'Gold';
    if (rating >= 1000) return 'Silver';

    return 'Bronze';
}