const books = [
  { id: 'b1', title: 'Cien años de soledad', author: 'Gabriel García Márquez', isbn: '9780307474728', genre: 'Ficción', copies: 5, loans: [{ user: 'Camila Rojas', borrowedAt: '2026-12-12', dueAt: '2026-12-26' }] },
  { id: 'b2', title: 'La casa de los espíritus', author: 'Isabel Allende', isbn: '9788401352836', genre: 'Ficción', copies: 4, loans: [{ user: 'Valentina Soto', borrowedAt: '2026-12-10', dueAt: '2026-12-17' }] },
  { id: 'b3', title: 'El principito', author: 'Antoine de Saint-Exupéry', isbn: '9780156012195', genre: 'Infantil', copies: 6, loans: [{ user: 'Martín Pérez', borrowedAt: '2026-12-16', dueAt: '2026-12-30' }] },
  { id: 'b4', title: 'Sapiens: De animales a dioses', author: 'Yuval Noah Harari', isbn: '9780062316097', genre: 'Historia', copies: 3, loans: [] },
  { id: 'b5', title: 'El nombre del viento', author: 'Patrick Rothfuss', isbn: '9780756404741', genre: 'Fantasía', copies: 1, loans: [{ user: 'Antonia Díaz', borrowedAt: '2026-12-11', dueAt: '2026-12-25' }] },
  { id: 'b6', title: 'Orgullo y prejuicio', author: 'Jane Austen', isbn: '9780141439518', genre: 'Romance', copies: 3, loans: [] },
  { id: 'b7', title: 'Fahrenheit 451', author: 'Ray Bradbury', isbn: '9781451673319', genre: 'Ciencia ficción', newArrival: true, copies: 4, loans: [{ user: 'Javiera León', borrowedAt: '2026-12-14', dueAt: '2026-12-28' }] },
  { id: 'b8', title: 'El jardín secreto', author: 'Frances Hodgson Burnett', isbn: '9780141321066', genre: 'Infantil', newArrival: true, copies: 5, loans: [] },
];
const profiles = [
  ['Camila Rojas', '18.245.631-7', 'camila.rojas@lectores.cl', '+56 9 4567 1001'],
  ['Diego Muñoz', '17.854.220-3', 'diego.munoz@lectores.cl', '+56 9 4567 1002'],
  ['Valentina Soto', '19.102.345-6', 'valentina.soto@lectores.cl', '+56 9 4567 1003'],
  ['Martín Pérez', '20.334.567-8', 'martin.perez@lectores.cl', '+56 9 4567 1004'],
  ['Antonia Díaz', '18.766.543-2', 'antonia.diaz@lectores.cl', '+56 9 4567 1005'],
  ['Javiera León', '21.045.678-9', 'javiera.leon@lectores.cl', '+56 9 4567 1006'],
];
const users = profiles.map(([name, rut, email, phone]) => ({
  name, rut, email, phone, status: 'Activo',
  loans: books.flatMap(book => book.loans.filter(loan => loan.user === name).map(loan => ({ book: book.title, author: book.author, isbn: book.isbn, bookId: book.id, borrowedAt: loan.borrowedAt, dueAt: loan.dueAt }))),
}));
export const mockDb = { books, users };
