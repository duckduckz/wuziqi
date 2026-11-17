import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

import { TextField } from '@/components/ui';
import type { ComponentPropsWithRef } from 'react';

type PasswordFieldProps = Omit<ComponentPropsWithRef<typeof TextField>, 'type'>;

export function PasswordField(props:PasswordFieldProps) {
    const [visible, setVisible] = useState(false);

    return (
        <div className='relative'>
            <TextField 
                {...props} 
                type={visible ? 'text' : 'password'}
                className='pr-14'
            />
            <button
                type='button'
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}
                onClick={() => setVisible((previous) => !previous)}
                className="
                    absolute right-3 top-9
                    flex h-10 w-10 items-center justify-center
                    rounded-lg text-slate-300
                    hover:text-arena-cyan
                    focus-visible:outline-2
                    focus-visible:outline-arena-cyan
                "
            >
                {visible ? (<EyeOff size={20} />) : (<Eye size={20} />)}
            </button>
        </div>
    );
}