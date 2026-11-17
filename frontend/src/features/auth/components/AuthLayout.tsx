import type {ReactNode} from 'react';
import { PageBackground } from '@/components/layout/PageBackground';

interface AuthLayoutProps {
    children: ReactNode;
}

export function AuthLayout({children,}:AuthLayoutProps) {
    return (
        <PageBackground variant="auth">
            <main
                className="
                    arena-content
                    flex min-h-screen items-center justify-center
                    px-4 py-8 sm:px-6                    
                "
            >
                <div className='w-full max-w-xl'>
                    {children}
                </div>
            </main>
        </PageBackground>
    )
}