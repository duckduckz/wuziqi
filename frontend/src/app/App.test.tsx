import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import App from './App';

describe('App', () => {
  it('renders the CloudBoard Arena heading', () => {
    render(<App />);

    const heading = screen.getByRole('heading', {
      name: 'CloudBoard Arena',
    });

    expect(heading).toBeInTheDocument();
  });

  it('renders the backend connection button', () => {
    render(<App />);

    const button = screen.getByRole('button', {
      name: 'Check Backend Connection',
    });

    expect(button).toBeInTheDocument();
  });
});
