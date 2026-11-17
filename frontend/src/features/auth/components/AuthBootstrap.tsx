
import { useEffect } from 'react';

import { restoreAuthSession } from '../hooks/useAuth';


export function AuthBootstrap() {
    useEffect(() => {
        void restoreAuthSession();
    }, []);

    return null;
}
