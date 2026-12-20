import { setupWorker } from 'msw';
import { handlers } from './handlers';

// MSW registra estos handlers en el navegador durante el desarrollo.
export const worker = setupWorker(...handlers);
