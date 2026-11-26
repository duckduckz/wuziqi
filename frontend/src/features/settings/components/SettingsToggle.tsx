import { useId } from 'react';

interface SettingsToggleProps {
    label: string;
    description: string;
    checked: boolean;
    disabled?: boolean;
    onChange: (checked: boolean) => void;
}

export function SettingsToggle({
    label,
    description,
    checked,
    disabled = false,
    onChange,
}: SettingsToggleProps) {
    const labelId = useId();
    const descriptionId = useId();

    return (
        <div className="ink-settings__row">
            <span
                id={labelId}
                className="ink-settings__row-label"
            >
                {label}
            </span>

            <span
                id={descriptionId}
                className="ink-settings__row-description"
            >
                {description}
            </span>

            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-labelledby={labelId}
                aria-describedby={descriptionId}
                className="ink-settings__switch"
                data-checked={checked}
                disabled={disabled}
                onClick={() =>
                    onChange(!checked)
                }
            >
                <span aria-hidden="true" />
            </button>
        </div>
    );
}