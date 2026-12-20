import { store, setGenre, setSearch, loadStart, loadSuccess, loadError } from '../store';

test('actualiza los filtros globales de catálogo', () => {
  store.dispatch(setGenre('Ficción')); store.dispatch(setSearch('Austen'));
  expect(store.getState().library.genre).toBe('Ficción'); expect(store.getState().library.search).toBe('Austen');
});
test('representa carga, éxito y error de consulta', () => {
  store.dispatch(loadStart()); expect(store.getState().library.status).toBe('loading');
  store.dispatch(loadSuccess({ books: [{ id: '1' }], users: [{ name: 'Ana' }] }));
  expect(store.getState().library.status).toBe('succeeded'); expect(store.getState().library.books).toHaveLength(1);
  store.dispatch(loadError('falló')); expect(store.getState().library.status).toBe('failed'); expect(store.getState().library.error).toBe('falló');
});
