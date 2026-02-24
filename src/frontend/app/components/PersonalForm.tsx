'use client';

import { useState, useEffect } from 'react';
import { Users, Plus, CheckSquare, Calendar, UserCheck } from 'lucide-react';

interface Empleado {
  id?: string;
  nombre: string;
  apellido: string;
  dni?: string;
  telefono?: string;
  email?: string;
  rol: string;
  sueldo_mensual?: number;
  fecha_ingreso: string;
}

interface Checklist {
  fecha: string;
  turno: string;
  empleado_id: string;
  apertura_horno_limpio: boolean;
  apertura_pollo_temperatura: boolean;
  apertura_guarniciones_listas: boolean;
  apertura_baño_limpio: boolean;
  apertura_cajon_cambio: boolean;
  cierre_horno_apagado: boolean;
  cierre_sobrantes_refrigerados: boolean;
  cierre_caja_contada: boolean;
  cierre_local_limpio: boolean;
  cierre_puertas_cerradas: boolean;
  llegada_puntual: boolean;
}

export default function PersonalForm() {
  const [activeTab, setActiveTab] = useState<'empleados' | 'checklist'>('empleados');
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [loading, setLoading] = useState(false);

  // Form empleado
  const [empleadoForm, setEmpleadoForm] = useState<Empleado>({
    nombre: '',
    apellido: '',
    dni: '',
    telefono: '',
    email: '',
    rol: 'cocinero',
    sueldo_mensual: undefined,
    fecha_ingreso: new Date().toISOString().split('T')[0]
  });

  // Form checklist
  const [checklistForm, setChecklistForm] = useState<Partial<Checklist>>({
    fecha: new Date().toISOString().split('T')[0],
    turno: 'mañana',
    empleado_id: '',
    apertura_horno_limpio: false,
    apertura_pollo_temperatura: false,
    apertura_guarniciones_listas: false,
    apertura_baño_limpio: false,
    apertura_cajon_cambio: false,
    cierre_horno_apagado: false,
    cierre_sobrantes_refrigerados: false,
    cierre_caja_contada: false,
    cierre_local_limpio: false,
    cierre_puertas_cerradas: false,
    llegada_puntual: false
  });

  useEffect(() => {
    cargarEmpleados();
  }, []);

  const cargarEmpleados = async () => {
    try {
      const response = await fetch('/api/personal/empleados?sucursal_id=default');
      if (response.ok) {
        const data = await response.json();
        setEmpleados(data);
      }
    } catch (error) {
      console.error('Error cargando empleados:', error);
    }
  };

  const handleSubmitEmpleado = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/personal/empleados', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...empleadoForm,
          sucursal_id: 'default'
        })
      });

      if (response.ok) {
        alert('Empleado registrado correctamente');
        cargarEmpleados();
        setEmpleadoForm({
          nombre: '',
          apellido: '',
          dni: '',
          telefono: '',
          email: '',
          rol: 'cocinero',
          sueldo_mensual: undefined,
          fecha_ingreso: new Date().toISOString().split('T')[0]
        });
      }
    } catch (error) {
      alert('Error al registrar empleado');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitChecklist = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/personal/checklists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...checklistForm,
          sucursal_id: 'default'
        })
      });

      if (response.ok) {
        alert('Checklist registrado correctamente');
        setChecklistForm({
          fecha: new Date().toISOString().split('T')[0],
          turno: 'mañana',
          empleado_id: '',
          apertura_horno_limpio: false,
          apertura_pollo_temperatura: false,
          apertura_guarniciones_listas: false,
          apertura_baño_limpio: false,
          apertura_cajon_cambio: false,
          cierre_horno_apagado: false,
          cierre_sobrantes_refrigerados: false,
          cierre_caja_contada: false,
          cierre_local_limpio: false,
          cierre_puertas_cerradas: false,
          llegada_puntual: false
        });
      }
    } catch (error) {
      alert('Error al registrar checklist');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { value: 'encargado', label: 'Encargado' },
    { value: 'cocinero', label: 'Cocinero' },
    { value: 'cajero', label: 'Cajero' },
    { value: 'repartidor', label: 'Repartidor' },
    { value: 'limpieza', label: 'Limpieza' }
  ];

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('empleados')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'empleados'
              ? 'bg-blue-500 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          <Users className="w-4 h-4" />
          Empleados
        </button>
        <button
          onClick={() => setActiveTab('checklist')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'checklist'
              ? 'bg-blue-500 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          Checklist Diario
        </button>
      </div>

      {/* Formulario Empleados */}
      {activeTab === 'empleados' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <form onSubmit={handleSubmitEmpleado} className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <UserCheck className="w-5 h-5 text-blue-500" />
              <h3 className="text-lg font-semibold">Registrar Empleado</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  value={empleadoForm.nombre}
                  onChange={(e) => setEmpleadoForm({...empleadoForm, nombre: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                <input
                  type="text"
                  required
                  value={empleadoForm.apellido}
                  onChange={(e) => setEmpleadoForm({...empleadoForm, apellido: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">DNI</label>
                <input
                  type="text"
                  value={empleadoForm.dni}
                  onChange={(e) => setEmpleadoForm({...empleadoForm, dni: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                <input
                  type="text"
                  value={empleadoForm.telefono}
                  onChange={(e) => setEmpleadoForm({...empleadoForm, telefono: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                <select
                  value={empleadoForm.rol}
                  onChange={(e) => setEmpleadoForm({...empleadoForm, rol: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {roles.map((rol) => (
                    <option key={rol.value} value={rol.value}>{rol.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sueldo Mensual ($)</label>
                <input
                  type="number"
                  value={empleadoForm.sueldo_mensual}
                  onChange={(e) => setEmpleadoForm({...empleadoForm, sueldo_mensual: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Ingreso</label>
                <input
                  type="date"
                  required
                  value={empleadoForm.fecha_ingreso}
                  onChange={(e) => setEmpleadoForm({...empleadoForm, fecha_ingreso: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              {loading ? 'Guardando...' : 'Registrar Empleado'}
            </button>
          </form>

          {/* Lista de empleados */}
          {empleados.length > 0 && (
            <div className="mt-6">
              <h4 className="font-semibold mb-3">Empleados Registrados</h4>
              <div className="space-y-2">
                {empleados.map((emp) => (
                  <div key={emp.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{emp.nombre} {emp.apellido}</p>
                      <p className="text-sm text-gray-500 capitalize">{emp.rol}</p>
                    </div>
                    {emp.sueldo_mensual && (
                      <span className="text-sm font-medium text-gray-700">
                        ${emp.sueldo_mensual.toLocaleString()}/mes
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Formulario Checklist */}
      {activeTab === 'checklist' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <form onSubmit={handleSubmitChecklist} className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <CheckSquare className="w-5 h-5 text-blue-500" />
              <h3 className="text-lg font-semibold">Checklist Diario</h3>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={checklistForm.fecha}
                  onChange={(e) => setChecklistForm({...checklistForm, fecha: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Turno</label>
                <select
                  value={checklistForm.turno}
                  onChange={(e) => setChecklistForm({...checklistForm, turno: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="mañana">Mañana</option>
                  <option value="tarde">Tarde</option>
                  <option value="noche">Noche</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Empleado</label>
                <select
                  value={checklistForm.empleado_id}
                  onChange={(e) => setChecklistForm({...checklistForm, empleado_id: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                >
                  <option value="">Seleccionar...</option>
                  {empleados.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.nombre} {emp.apellido}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Apertura */}
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium text-green-800 mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Checklist Apertura
                </h4>
                <div className="space-y-2">
                  {[
                    { key: 'apertura_horno_limpio', label: 'Horno limpio y funcionando' },
                    { key: 'apertura_pollo_temperatura', label: 'Pollos en temperatura ambiente' },
                    { key: 'apertura_guarniciones_listas', label: 'Guarniciones preparadas' },
                    { key: 'apertura_baño_limpio', label: 'Baño limpio' },
                    { key: 'apertura_cajon_cambio', label: 'Cajón con cambio' }
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checklistForm[item.key as keyof Checklist] as boolean}
                        onChange={(e) => setChecklistForm({...checklistForm, [item.key]: e.target.checked})}
                        className="w-4 h-4 text-green-600 rounded"
                      />
                      <span className="text-sm">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Cierre */}
              <div className="p-4 bg-orange-50 rounded-lg">
                <h4 className="font-medium text-orange-800 mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Checklist Cierre
                </h4>
                <div className="space-y-2">
                  {[
                    { key: 'cierre_horno_apagado', label: 'Horno apagado y limpio' },
                    { key: 'cierre_sobrantes_refrigerados', label: 'Sobrantes refrigerados' },
                    { key: 'cierre_caja_contada', label: 'Caja contada' },
                    { key: 'cierre_local_limpio', label: 'Local limpio' },
                    { key: 'cierre_puertas_cerradas', label: 'Puertas cerradas' }
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checklistForm[item.key as keyof Checklist] as boolean}
                        onChange={(e) => setChecklistForm({...checklistForm, [item.key]: e.target.checked})}
                        className="w-4 h-4 text-orange-600 rounded"
                      />
                      <span className="text-sm">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer p-3 bg-blue-50 rounded-lg">
              <input
                type="checkbox"
                checked={checklistForm.llegada_puntual}
                onChange={(e) => setChecklistForm({...checklistForm, llegada_puntual: e.target.checked})}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="font-medium">Llegada Puntual</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              {loading ? 'Guardando...' : 'Registrar Checklist'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
