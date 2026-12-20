import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import { store, setGenre, setSearch } from '../store';

beforeEach(() => { window.history.replaceState({}, '', '/'); store.dispatch(setGenre('Todos')); store.dispatch(setSearch('')); });
test('abre Inicio y ofrece navegación a Catálogo y Usuarios', async () => {
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Biblioteca Lecturas para Todos' })).toBeInTheDocument();
  await waitFor(() => expect(document.querySelector('.integration-status')).toHaveTextContent('REST · Conectado'));
  expect(document.querySelector('.integration-status')).toHaveTextContent('GraphQL · Conectado');
  fireEvent.click(screen.getByRole('link', { name: 'Usuarios' }));
  expect(await screen.findByRole('heading', { name: 'Socios registrados' })).toBeInTheDocument();
});
test('carga catálogo con datos REST y GraphQL', async () => {
  render(<App />); fireEvent.click(await screen.findByRole('link', { name: 'Catálogo' }));
  expect(await screen.findByRole('heading', { name: 'Explorar catálogo' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Cien años de soledad' })).toBeInTheDocument();
  await waitFor(() => expect(store.getState().library.graphBooksCount).toBe(8));
  expect(store.getState().library.graphUsersCount).toBe(6);
});
test('filtra por género y busca por autor', async () => {
  render(<App />); fireEvent.click(await screen.findByRole('link', { name: 'Catálogo' }));
  fireEvent.click(screen.getByRole('button', { name: 'Infantil' }));
  expect(screen.getByRole('heading', { name: 'El principito' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Sapiens: De animales a dioses' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Todos' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Buscar libros' }), { target: { value: 'Jane Austen' } });
  expect(screen.getByRole('heading', { name: 'Orgullo y prejuicio' })).toBeInTheDocument();
});
test('presenta las copias y los lectores actuales en el catálogo', async () => {
  render(<App />); fireEvent.click(await screen.findByRole('link', { name: 'Catálogo' }));
  expect(await screen.findByText('4 disponibles')).toBeInTheDocument();
  fireEvent.click(screen.getAllByText('Ver lectores con préstamo')[0]);
  expect(screen.getByText(/Camila Rojas/)).toBeInTheDocument();
});
test('presenta socios, datos bibliográficos y fechas en Usuarios', async () => {
  render(<App />); fireEvent.click(await screen.findByRole('link', { name: 'Usuarios' }));
  expect(await screen.findByText('camila.rojas@lectores.cl')).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: 'Buscar préstamos por persona o libro' }), { target: { value: 'Camila' } });
  expect(screen.getByRole('heading', { name: 'Cien años de soledad' })).toBeInTheDocument();
  expect(screen.getByText(/9780307474728/)).toBeInTheDocument();
});
test('filtra préstamos desde el calendario', async () => {
  render(<App />); fireEvent.click(await screen.findByRole('link', { name: 'Usuarios' }));
  fireEvent.click(await screen.findByRole('button', { name: /12 diciembre de 2026/ }));
  expect(screen.getByRole('heading', { name: /Préstamos ·/ })).toBeInTheDocument();
  expect(screen.getAllByText('Camila Rojas').length).toBeGreaterThan(0);
});
test('consulta y filtra préstamos por persona, título e ISBN', async () => {
  render(<App />); fireEvent.click(await screen.findByRole('link', { name: 'Préstamos' }));
  expect(await screen.findByText('Gabriel García Márquez · ISBN 9780307474728')).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: 'Buscar préstamos' }), { target: { value: 'Valentina' } });
  expect(screen.getByText('La casa de los espíritus')).toBeInTheDocument();
  expect(screen.queryByText('Cien años de soledad')).not.toBeInTheDocument();
});
test('limita el catálogo a un máximo de diez resultados', async () => {
  render(<App />); fireEvent.click(await screen.findByRole('link', { name: 'Catálogo' }));
  await screen.findByRole('heading', { name: 'Explorar catálogo' });
  expect(document.querySelectorAll('.book')).toHaveLength(8);
});
