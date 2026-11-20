export type InkScene = 'lobby' | 'waiting' | 'game';

export function getInkScene(pathname: string): InkScene {
    //multiplayer and AI matches use the dark ink scene.
    if (
        pathname.startsWith('/games/') ||
        pathname.startsWith('/ai/')
    ) {
        return 'game';
    }

    // room waiting and room spectator waiting pages use the light pavilion scene.
    if (pathname.startsWith('/rooms/')) {
        return 'waiting';
    }

    // standard pages use the light lobby scene.
    return 'lobby';
}

export function getInkTheme(
    scene: InkScene
): 'light' | 'dark' {
    return scene === 'game' ? 'dark' : 'light';
}
