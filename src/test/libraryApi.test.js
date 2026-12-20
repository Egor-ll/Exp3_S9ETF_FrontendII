import { getBooks, getUsers, getBooksGraphQL, getUsersGraphQL } from '../services/libraryApi';
import { apiPath } from '../appBase';

test('recupera el catálogo por REST con detalles bibliográficos', async () => {
  const books = await getBooks();
  expect(books).toHaveLength(8);
  expect(books[0]).toMatchObject({ title: 'Cien años de soledad', author: 'Gabriel García Márquez', isbn: '9780307474728' });
});
test('recupera lectores y préstamos activos por REST', async () => {
  const users = await getUsers();
  expect(users).toHaveLength(6);
  expect(users.find(user => user.name === 'Camila Rojas').loans[0]).toMatchObject({ book: 'Cien años de soledad', borrowedAt: '2026-12-12', dueAt: '2026-12-26' });
});
test('consulta libros y lectores por GraphQL mock', async () => {
  expect(await getBooksGraphQL()).toHaveLength(8);
  expect(await getUsersGraphQL()).toHaveLength(6);
});
test('el endpoint REST admite filtrar el catálogo por género', async () => {
  const response = await fetch('/api/books?genre=Infantil');
  const books = await response.json();
  expect(books).toHaveLength(2);
  expect(books.every(book => book.genre === 'Infantil')).toBe(true);
});
test('propaga errores de respuesta y errores de GraphQL', async () => {
  const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValueOnce({ ok: false, json: async () => ({ message: 'Servicio no disponible' }) });
  await expect(getBooks()).rejects.toThrow('Servicio no disponible');
  fetchSpy.mockResolvedValueOnce({ ok: true, json: async () => ({ errors: [{ message: 'Consulta fallida' }] }) });
  await expect(getBooksGraphQL()).rejects.toThrow('Consulta fallida');
  fetchSpy.mockRestore();
});
test('construye las rutas mock bajo la subcarpeta del sitio publicado', () => {
  const base = document.createElement('base');
  base.setAttribute('href', '/Exp3_S9ETF_FrontendII/');
  document.head.append(base);
  expect(apiPath('/api/books')).toBe('/Exp3_S9ETF_FrontendII/api/books');
  expect(apiPath('/graphql')).toBe('/Exp3_S9ETF_FrontendII/graphql');
  base.remove();
  expect(apiPath('/api/users')).toBe('/api/users');
});
