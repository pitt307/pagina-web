import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function Reporte() {
  const API = import.meta?.env?.VITE_API_URL || "http://127.0.0.1:3000";
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const cargar = async () => {
      try {
        setCargando(true);
        setError(null);
        const res = await fetch(`${API}/reporte/empleado/${id}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error(await res.text());
        const json = await res.json();
        setData(json);
      } catch (e) {
        if (e.name !== "AbortError") setError("No se pudo cargar el reporte");
      } finally {
        setCargando(false);
      }
    };
    cargar();
    return () => ctrl.abort();
  }, [API, id]);

  return (
    <>
      <h2>Reporte de Empleado #{id}</h2>
      {cargando && <p>Cargando…</p>}
      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {/* a) Tabla con la fila filtrada por Id */}
      {data && (
        <div style={{ overflowX: "auto" }}>
          <table className="table table-striped" style={{ minWidth: 520 }}>
            <thead>
              <tr>
                <th>IdEmpleado</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>NumeroDocumento</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{data.IdEmpleado}</td>
                <td>{data.Nombre}</td>
                <td>{data.Correo}</td>
                <td>{data.NumeroDocumento}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {!cargando && !error && !data && <p>No hay datos para mostrar.</p>}

      <button className="btn btn-secondary" onClick={() => navigate(-1)} style={{ marginTop: 12 }}>
        Volver
      </button>
    </>
  );
}

export default Reporte;
