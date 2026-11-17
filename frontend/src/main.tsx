
import React from 'react';
import ReactDOM from 'react-dom/client';

import App from '@/app/App';
import '@/styles/index.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/app/queryClient';

const rootElement = document.getElementById('root');

if (!rootElement) {
    throw new Error('React root element was not found.');
}

ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <QueryClientProvider client={queryClient}>
            <App />
        </QueryClientProvider>
    </React.StrictMode>
);
