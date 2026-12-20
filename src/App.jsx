import { useEffect } from 'react';
import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { Provider, useDispatch } from 'react-redux';
import { store, loadStart, loadSuccess, loadError } from './store';
import { getBooks, getUsers, getBooksGraphQL, getUsersGraphQL } from './services/libraryApi';
import { getBasePath } from './appBase';
import LibraryPage from './pages/LibraryPage';
import ReadersPage from './pages/ReadersPage';
import { DashboardPage, LoansPage } from './pages/ModulePages';
import './library.css';

const modules = [['/', 'Inicio'], ['/catalogo', 'Catálogo'], ['/usuarios', 'Usuarios'], ['/prestamos', 'Préstamos']];

function DataRoutes() {
  const dispatch = useDispatch();
  useEffect(() => {
    let active = true;
    dispatch(loadStart());
    Promise.all([getBooks(), getUsers(), getBooksGraphQL(), getUsersGraphQL()])
      .then(([books, users, graphBooks, graphUsers]) => {
        if (!active) return;
        dispatch(loadSuccess({ books, users, graphBooksCount: graphBooks.length, graphUsersCount: graphUsers.length }));
      })
      .catch(error => active && dispatch(loadError(error.message)));
    return () => { active = false; };
  }, [dispatch]);

  return <Routes>
    <Route path="/" element={<DashboardPage />} />
    <Route path="/catalogo" element={<LibraryPage />} />
    <Route path="/usuarios" element={<ReadersPage />} />
    <Route path="/prestamos" element={<LoansPage />} />
    <Route path="/lectores" element={<Navigate to="/usuarios" replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}

function Layout() {
  return <div className="min-h-screen bg-stone-50 text-slate-800">
    <header className="top border-b border-stone-200 bg-white shadow-sm">
      <NavLink className="brand" to="/"><span className="logo">B</span><span>Biblioteca<br/><b>Tacataca</b></span></NavLink>
      <span className="open"><i/> Biblioteca abierta</span>
    </header>
    <nav className="modules-nav" aria-label="Módulos de biblioteca">
      {modules.map(([to, label]) => <NavLink className="rounded-xl px-4 py-3 font-medium transition-colors hover:bg-emerald-50" key={to} to={to} end={to === '/'}>{label}</NavLink>)}
    </nav>
    <DataRoutes />
    <footer className="site-footer border-t border-stone-200 bg-white">Biblioteca Tacataca <span>Un espacio para leer, aprender y compartir.</span></footer>
  </div>;
}

export default function App() { return <Provider store={store}><BrowserRouter basename={getBasePath()}><Layout /></BrowserRouter></Provider>; }
