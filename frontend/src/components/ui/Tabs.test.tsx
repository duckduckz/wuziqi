import '@testing-library/jest-dom/vitest';
import { useState } from 'react';
import {fireEvent,render,screen} from '@testing-library/react';
import {describe,expect,it} from 'vitest';
import { Tabs } from './Tabs';

const items = [
    {
        id: 'online',
        label: 'Online',
        content: <p>Online players content</p>,
    },
    {
        id: 'friends',
        label: 'Friends',
        content: <p>Friends content</p>,
    },
];

function TestTabs() {
    const [value, setValue] = useState('online');

    return (
        <Tabs
            items={items}
            value={value}
            onValueChange={setValue}
            ariaLabel="Player tabs"
        />
    );
}

describe('Tabs', () => {
    it('shows the selected panel', () => {
        render(<TestTabs />);

        expect(
            screen.getByText('Online players content')
            ).toBeInTheDocument();
    });

    it('switches content when clicked', () => {
        render(<TestTabs />);

        fireEvent.click(
            screen.getByRole('tab', {
                name: 'Friends',
            })
        );

        expect(
            screen.getByText('Friends content')
        ).toBeInTheDocument();

        expect(
            screen.getByRole('tab', {
                name: 'Friends',
            })
        ).toHaveAttribute('aria-selected', 'true');
  });

    it('supports arrow-key navigation', () => {
        render(<TestTabs />);

        const onlineTab = screen.getByRole('tab', {
            name: 'Online',
        });

        fireEvent.keyDown(onlineTab, {
            key: 'ArrowRight',
        });

        expect(
            screen.getByRole('tab', {
                name: 'Friends',
            })
        ).toHaveAttribute('aria-selected', 'true');
  });
});
