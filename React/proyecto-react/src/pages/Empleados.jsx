// src/pages/Empleados.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Empleados() {
  const [empleados, setEmpleados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    const fetchEmpleados = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000';
        const response = await fetch(`${apiUrl}/empleados`, {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        setEmpleados(data || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Error al cargar los empleados');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchEmpleados();

    // Cleanup function
    return () => {
      controller.abort();
    };
  }, []);

  const handleVerReporte = (idEmpleado) => {
    navigate(`/reporte/${idEmpleado}`);
  };

  if (loading) {
    return (
      <div className="container text-center mt-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-3">Cargando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">Error!</h4>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (empleados.length === 0) {
    return (
      <div className="container text-center mt-5">
        <h3>Sin registros.</h3>
        <p>No se encontraron empleados.</p>
      </div>
    );
  }

  return (
    <div className="container">
      <style>
        {`
          .empleados-grid {
            display: grid;
            gap: 1.5rem;
            grid-template-columns: 1fr;
          }

          /* Small devices (>=640px) */
          @media (min-width: 640px) {
            .empleados-grid {
              grid-template-columns: repeat(3, 1fr);
            }
          }

          /* Medium devices (>=992px) */
          @media (min-width: 992px) {
            .empleados-grid {
              grid-template-columns: repeat(4, 1fr);
            }
          }

          /* Large devices (>=1200px) */
          @media (min-width: 1200px) {
            .empleados-grid {
              grid-template-columns: repeat(6, 1fr);
            }
          }

          .empleado-card {
            transition: transform 0.2s ease-in-out;
          }

          .empleado-card:hover {
            transform: translateY(-2px);
          }
        `}
      </style>

      <div className="row mb-4">
        <div className="col">
          <h2>Lista de Empleados</h2>
          <p className="text-muted">Total: {empleados.length} empleado{empleados.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="empleados-grid">
        {empleados.map((empleado, index) => (
          <div key={empleado.IdEmpleado} className="card empleado-card h-100">
            <div className="card-body d-flex flex-column">
              {/* Imagen placeholder */}
              <div className="text-center mb-3">
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(empleado.Nombre)}&background=6c757d&color=fff&size=80&rounded=true`}
                  alt={`Avatar de ${empleado.Nombre}`}
                  className="rounded-circle"
                  width="80"
                  height="80"
                />
              </div>
              
              {/* Información del empleado */}
              <h5 className="card-title text-center mb-2">{empleado.Nombre}</h5>
              <p className="card-subtitle text-muted text-center mb-2">
                Doc: {empleado.NumeroDocumento}
              </p>
              <p className="card-text text-center small mb-3 flex-grow-1">
                {empleado.Correo}
              </p>
              
              {/* Botón centrado */}
              <div className="text-center mt-auto">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleVerReporte(empleado.IdEmpleado)}
                >
                  Ver reporte
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Empleados;