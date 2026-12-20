import { configureStore, createSlice } from '@reduxjs/toolkit';

const initialState = { books: [], users: [], graphBooksCount: 0, graphUsersCount: 0, status: 'idle', restStatus: 'idle', graphqlStatus: 'idle', error: null, genre: 'Todos', search: '' };
const librarySlice = createSlice({
  name: 'library', initialState,
  reducers: {
    setGenre: (state, action) => { state.genre = action.payload; },
    setSearch: (state, action) => { state.search = action.payload; },
    loadStart: state => { state.status = 'loading'; state.restStatus = 'loading'; state.graphqlStatus = 'loading'; state.error = null; },
    loadSuccess: (state, action) => { state.books = action.payload.books; state.users = action.payload.users; state.graphBooksCount = action.payload.graphBooksCount || 0; state.graphUsersCount = action.payload.graphUsersCount || 0; state.status = 'succeeded'; state.restStatus = 'succeeded'; state.graphqlStatus = 'succeeded'; },
    loadError: (state, action) => { state.status = 'failed'; state.restStatus = 'failed'; state.graphqlStatus = 'failed'; state.error = action.payload; },
  },
});
export const { setGenre, setSearch, loadStart, loadSuccess, loadError } = librarySlice.actions;
export const store = configureStore({ reducer: { library: librarySlice.reducer } });
