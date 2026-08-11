import React, { useState, useEffect } from 'react';
import TransportLayout from '../components/TransportLayout';
import { API_BASE_URL, authHeaders, parseApiResponse, getApiError } from '../lib/api';

export default function FlotaPage() {
  const [flotas, setFlotas] = useState([]);
  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  
  const [nuevoVehiculo, setNuevoVehiculo] = useState({ placa: '', tipo_vehiculo: '', capacidad_carga_kg: '' });
  const [vehiculoEditando, setVehiculoEditando] = useState(null);
  
  const [vehiculoParaEliminar, setVehiculoParaEliminar] = useState(null);

  // Estados para la carga masiva con el estilo de RutasPage
  const [archivo, setArchivo] = useState(null);
  const [cargandoCSV, setCargandoCSV] = useState(false);

  const API_URL = `${API_BASE_URL}/usuarios/registro/empresa/flota/`;

  const obtenerFlota = async () => {
    try {
      const response = await fetch(API_URL, { headers: authHeaders() });
      if (!response.ok) throw new Error('Error al obtener la flota');
      const data = await parseApiResponse(response);
      setFlotas(Array.isArray(data) ? data : (data.results || []));
    } catch (err) {
      setError('No se pudo cargar la flota del servidor.');
    }
  };

  useEffect(() => { obtenerFlota(); }, []);

  const handleCrearOEditarVehiculo = async (e) => {
    e.preventDefault();
    setError(''); setMensajeExito('');
    
    const method = vehiculoEditando ? 'PUT' : 'POST';
    const url = vehiculoEditando ? `${API_URL}${vehiculoEditando}/` : API_URL;

    try {
      const response = await fetch(url, {
        method: method,
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          placa: nuevoVehiculo.placa,
          tipo_vehiculo: nuevoVehiculo.tipo_vehiculo,
          capacidad_carga_kg: parseFloat(nuevoVehiculo.capacidad_carga_kg)
        })
      });

      const data = await parseApiResponse(response);

      if (!response.ok) {
         throw new Error(getApiError(data, 'Error al guardar el vehículo. Verifica los datos.'));
      }
      
      setMensajeExito(vehiculoEditando ? 'Vehículo actualizado exitosamente.' : 'Vehículo registrado exitosamente.');
      obtenerFlota();
      setNuevoVehiculo({ placa: '', tipo_vehiculo: '', capacidad_carga_kg: '' });
      setVehiculoEditando(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const cargarParaEdicion = (vehiculo) => {
    setError(''); setMensajeExito('');
    setVehiculoEditando(vehiculo.id);
    setNuevoVehiculo({
      placa: vehiculo.placa,
      tipo_vehiculo: vehiculo.tipo_vehiculo,
      capacidad_carga_kg: vehiculo.capacidad_carga_kg
    });
  };

  const cancelarEdicion = () => {
    setVehiculoEditando(null);
    setNuevoVehiculo({ placa: '', tipo_vehiculo: '', capacidad_carga_kg: '' });
    setError(''); setMensajeExito('');
  };

  const confirmarEliminarVehiculo = async () => {
    if (!vehiculoParaEliminar) return;
    const id = vehiculoParaEliminar;
    setVehiculoParaEliminar(null);

    try {
      const response = await fetch(`${API_URL}${id}/`, { method: 'DELETE', headers: authHeaders() });
      if (!response.ok) throw new Error('No se pudo eliminar el vehículo.');
      setMensajeExito('Vehículo eliminado del sistema.');
      obtenerFlota();
    } catch (err) { setError(err.message); }
  };

  const handleFileChange = (e) => {
    const fileSelected = e.target.files[0];
    setError(''); setMensajeExito('');
    if (fileSelected && !fileSelected.name.endsWith('.csv')) {
      setError('El archivo debe tener extensión .csv válida.');
      setArchivo(null); return;
    }
    setArchivo(fileSelected);
  };

  const handleUploadCSV = async (e) => {
    e.preventDefault();
    if (!archivo) return setError('Selecciona un archivo CSV primero.');
    setCargandoCSV(true); setError(''); setMensajeExito('');
    
    const formData = new FormData();
    formData.append('file', archivo);

    try {
      const response = await fetch(`${API_URL}importar-csv/`, { 
        method: 'POST', 
        headers: authHeaders(),
        body: formData 
      });
      const data = await parseApiResponse(response);
      if (!response.ok) throw new Error(getApiError(data, 'Ocurrió un error procesando el archivo CSV.'));
      
      setMensajeExito(data.status || 'Flota importada exitosamente.');
      setArchivo(null);
      obtenerFlota(); 
    } catch (err) { 
      setError(err.message); 
    } finally { 
      setCargandoCSV(false); 
    }
  };

  return (
    <TransportLayout title="Gestión de Flota Vehicular">
      <div className="w-full max-w-6xl mx-auto space-y-6 relative px-4">
        
        {error && <div className="p-4 text-sm rounded-lg" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{error}</div>}
        {mensajeExito && <div className="p-4 text-sm rounded-lg" style={{ background: 'var(--tf-green-bg)', color: '#16a34a' }}>{mensajeExito}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Formulario Manual */}
          <div className="lg:col-span-2 p-6 rounded-lg bg-white shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold text-gray-800">
                {vehiculoEditando ? 'Editar Vehículo' : 'Agregar Vehículo Manual'}
              </h2>
              {vehiculoEditando && (
                <button onClick={cancelarEdicion} className="text-xs text-gray-500 hover:text-gray-700 underline">
                  Cancelar Edición
                </button>
              )}
            </div>
            
            <form onSubmit={handleCrearOEditarVehiculo} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-600">Tipo de Vehículo</label>
                <input type="text" placeholder="Ej. Camión, Panel" value={nuevoVehiculo.tipo_vehiculo} onChange={e => setNuevoVehiculo({...nuevoVehiculo, tipo_vehiculo: e.target.value})} className="w-full rounded-md p-2 text-sm bg-white border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500" required />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-600">Placa</label>
                <input type="text" value={nuevoVehiculo.placa} onChange={e => setNuevoVehiculo({...nuevoVehiculo, placa: e.target.value})} className="w-full rounded-md p-2 text-sm bg-white border border-gray-300 text-gray-900 uppercase focus:outline-none focus:ring-2 focus:ring-green-500" required />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-600">Capacidad (Kg)</label>
                <input type="number" step="0.01" value={nuevoVehiculo.capacidad_carga_kg} onChange={e => setNuevoVehiculo({...nuevoVehiculo, capacidad_carga_kg: e.target.value})} className="w-full rounded-md p-2 text-sm bg-white border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-500" required />
              </div>
              <div className="md:col-span-3 flex justify-end mt-2">
                <button type="submit" className="px-4 py-2 rounded-lg text-sm font-medium transition-colors" style={{ background: vehiculoEditando ? '#eab308' : 'var(--tf-green)', color: 'white' }}>
                  {vehiculoEditando ? 'Guardar Cambios' : 'Registrar Vehículo'}
                </button>
              </div>
            </form>
          </div>

          {/* Tarjeta de Carga Masiva CSV */}
          <div className="p-6 rounded-lg bg-white shadow-sm border border-gray-200">
            <h2 className="font-semibold mb-2 text-gray-800">Carga Masiva (CSV)</h2>
            <p className="text-xs mb-4 text-gray-500">Columnas: placa, tipo_vehiculo, capacidad_carga_kg</p>
            <form onSubmit={handleUploadCSV} className="space-y-4">
              <label className="flex flex-col items-center justify-center w-full h-24 border border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 p-2 text-center transition-colors">
                <span className="text-xs text-gray-600 font-medium">{archivo ? archivo.name : 'Subir archivo .csv'}</span>
                <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" />
              </label>
              <button type="submit" disabled={cargandoCSV || !archivo} className="w-full px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors" style={{ background: 'var(--tf-green)', color: 'white' }}>
                {cargandoCSV ? 'Importando...' : 'Importar Vehículos'}
              </button>
            </form>
          </div>

        </div>

        {/* Tabla de Flota */}
        <div className="rounded-lg overflow-hidden bg-white shadow-sm border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-gray-600">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3">Tipo</th>
                  <th className="px-6 py-3">Placa</th>
                  <th className="px-6 py-3">Capacidad (Kg)</th>
                  <th className="px-6 py-3">Estado</th>
                  <th className="px-6 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {flotas.map((vehiculo) => (
                  <tr key={vehiculo.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-900 font-medium">{vehiculo.tipo_vehiculo}</td>
                    <td className="px-6 py-4 uppercase">{vehiculo.placa}</td>
                    <td className="px-6 py-4">{vehiculo.capacidad_carga_kg} Kg</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs rounded-full font-medium bg-green-100 text-green-800">Activo</span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button onClick={() => cargarParaEdicion(vehiculo)} className="text-blue-600 hover:text-blue-800 font-medium transition-colors">Editar</button>
                      <button onClick={() => setVehiculoParaEliminar(vehiculo.id)} className="text-red-500 hover:text-red-700 font-medium transition-colors">Eliminar</button>
                    </td>
                  </tr>
                ))}
                {flotas.length === 0 && (
                  <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No hay vehículos registrados en tu flota.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal de Confirmación Estilizado */}
      {vehiculoParaEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl p-6 shadow-xl border mx-4 bg-white border-gray-200 transform transition-all">
            <h3 className="text-base font-bold mb-2 text-gray-900">
              ¿Eliminar vehículo?
            </h3>
            <p className="text-xs mb-5 text-gray-500">
              Esta acción no se puede deshacer. El vehículo será borrado permanentemente de tu flota.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setVehiculoParaEliminar(null)}
                className="rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer border hover:bg-gray-50 transition-colors text-gray-700 border-gray-300"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarEliminarVehiculo}
                className="rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer transition-all active:scale-95 bg-red-600 hover:bg-red-700"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </TransportLayout>
  );
}