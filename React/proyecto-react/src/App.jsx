// src/App.jsx
import React, { useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import Empleados from './pages/Empleados';
import Reporte from './pages/reporte';


// Componente del menú de navegación
function NavigationMenu() {
  const [searchId, setSearchId] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchId.trim()) {
      navigate(`/reporte/${searchId.trim()}`);
      setSearchId('');
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
      <div className="container">
        <Link className="navbar-brand" to="/empleados">Sistema Empleados</Link>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
          <input
            type="number"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            placeholder="Id reporte"
            className="form-control"
            style={{ maxWidth: 140 }}
          />
          <button className="btn btn-outline-primary" type="submit">Ir</button>
        </form>
      </div>
    </nav>
  );
}

function App() {
  return (
    <>
      <NavigationMenu />
      <Routes>
        <Route path="/empleados" element={<Empleados />} />
        <Route path="/reporte/:id" element={<Reporte />} />
      </Routes>
    </>
  );
}

export default App;
