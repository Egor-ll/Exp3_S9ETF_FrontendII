import { rest } from 'msw';
import { mockDb } from './libraryData';

export const handlers = [
  rest.get(/\/api\/books$/, (req, res, ctx) => {
    const genre = req.url.searchParams.get('genre');
    const books = genre ? mockDb.books.filter(book => book.genre === genre) : mockDb.books;
    return res(ctx.json(books.slice(0, 10)));
  }),
  rest.get(/\/api\/users$/, (_req, res, ctx) => res(ctx.json(mockDb.users))),
  rest.post(/\/graphql$/, async (req, res, ctx) => {
    const { query = '' } = await req.json();
    if (query.includes('Books')) return res(ctx.json({ data: { books: mockDb.books.slice(0, 10) } }));
    if (query.includes('Users')) return res(ctx.json({ data: { users: mockDb.users } }));
    return res(ctx.json({ errors: [{ message: 'Consulta no soportada' }] }));
  }),
];
