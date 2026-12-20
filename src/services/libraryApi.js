import { apiPath } from '../appBase';

async function request(path, options) {
  const response = await fetch(path, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || `Error al consultar ${path}`);
  return body;
}
const graphRequest = query => request(apiPath('/graphql'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query }) });
export const getBooks = () => request(apiPath('/api/books'));
export const getUsers = () => request(apiPath('/api/users'));
export async function getBooksGraphQL() {
  const result = await graphRequest('query Books { books { id title author isbn genre copies loans } }');
  if (result.errors) throw new Error(result.errors[0].message);
  return result.data.books;
}
export async function getUsersGraphQL() {
  const result = await graphRequest('query Users { users { name loans { book borrowedAt dueAt } } }');
  if (result.errors) throw new Error(result.errors[0].message);
  return result.data.users;
}
