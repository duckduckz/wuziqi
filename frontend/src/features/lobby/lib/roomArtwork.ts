import {
    CloudMoon,
    Flower2,
    Landmark,
    MountainSnow,
    Trees,
    Waves,
    type LucideIcon,
} from 'lucide-react';

interface RoomArtwork {
    gradient: string;
    icon: LucideIcon;
    imageUrl: string | null;
}

const ARTWORK: RoomArtwork[] = [
    {
        gradient: 'from-indigo-800 via-blue-700 to-cyan-950',
        icon: Landmark,
        imageUrl: null,
    },
    {
        gradient: 'from-fuchsia-700 via-violet-800 to-slate-950',
        icon: CloudMoon,
        imageUrl: null,
    },
    {
        gradient: 'from-sky-500 via-blue-700 to-indigo-950',
        icon: MountainSnow,
        imageUrl: null,
    },
    {
        gradient: 'from-rose-600 via-orange-700 to-indigo-950',
        icon: Landmark,
        imageUrl: null,
    },
    {
        gradient: 'from-emerald-600 via-teal-700 to-blue-950',
        icon: Trees,
        imageUrl: null,
    },
    {
        gradient: 'from-blue-500 via-cyan-700 to-slate-950',
        icon: Waves,
        imageUrl: null,
    },
    {
        gradient: 'from-pink-600 via-purple-700 to-indigo-950',
        icon: Flower2,
        imageUrl: null,
    },
];


export function getRoomArtwork(
    roomId: string
): RoomArtwork {
    let hash = 2166136261;

    for (let index = 0; index < roomId.length; index++) {
        hash ^= roomId.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }

    const artworkIndex = (hash >>> 0) % ARTWORK.length;

    return ARTWORK[artworkIndex];
}
