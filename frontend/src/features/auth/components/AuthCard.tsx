import type {ReactNode} from 'react';
import { BrandLogo } from '@/components/branding/BrandLogo';

interface AuthCardProps {
    title: string;
    subtitle: string;
    children: ReactNode;
}

export function AuthCard({
    title,
    subtitle,
    children,
}: AuthCardProps) {
    return (
        <section
            className="
                rounded-3xl
                border border-cyan-300/60
                bg-gradient-to-b
                from-[#10244b]/95
                via-[#0b1c3c]/95
                to-[#08152f]/95
                px-5 py-8
                shadow-[0_0_35px_rgba(0,220,245,0.22),0_24px_80px_rgba(0,0,0,0.5)]
                backdrop-blur-xl
                sm:px-10 sm:py-10                
            "
        >
            <div className='mb-7 text-center'>
                <div className='mx-auto w-full max-w-[300px]'>
                    <BrandLogo variant="full" />
                </div>

                <p className='mt-3 text-sm text-slate-300'>
                    Play Gomoku Online · Challenge Friends · Climb the Rankings
                </p>
            </div>

            <div className='mb-7 border-t border-cyan-300/20 pt-6'>
                <h2 className='text-center text-2xl font-bold text-white sm:text-3xl'>
                    {title}
                </h2>

                <p className='mt-2 text-center text-sm text-slate-300'>
                    {subtitle}
                </p>
            </div>

            {children}
        </section>
    );
}