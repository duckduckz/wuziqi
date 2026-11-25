import { Outlet, useLocation } from 'react-router';

import { Header } from '@/components/navigation/Header';
import { PageBackground } from './PageBackground';

import { getInkScene, getInkTheme } from './inkScene';

export function AppLayout() {
    const location = useLocation();

    const scene = getInkScene(location.pathname);
    const theme = getInkTheme(scene);

    return (
        <PageBackground
            variant={scene}
            appearance="ink"
        >
            <div className="arena-content ink-layout">
                <a
                    href="#main-content"
                    className="ink-skip-link"
                >
                    Skip to main content
                </a>

                <Header theme={theme} />

                <main
                    id="main-content"
                    className="ink-layout__main"
                >
                    <Outlet />
                </main>
            </div>
        </PageBackground>
    );
}
