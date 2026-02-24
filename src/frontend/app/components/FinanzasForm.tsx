'use client';

import { useState } from 'react';
import { Plus, DollarSign } from 'lucide-react';

interface FinanzasFormProps {
  onSuccess?: () => void;
}

export default function FinanzasForm({ onSuccess }: FinanzasFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    ingresos_brutos: '',
    ingresos_rappi: '',
    ingresos_directos: '',
    costo_pollo: '',
    costo_gas: '',
    costo_insumos: '',
    costo_comisiones: '',
    costo_alquiler: '',
    costo_servicios: '',
    costo_laboral: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/finanzas/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          sucursal_id: 'default',
          ingresos_brutos: parseFloat(formData.ingresos_brutos) || 0,
          ingresos_rappi: parseFloat(formData.ingresos_rappi) || 0,
          ingresos_directos: parseFloat(formData.ingresos_directos) || 0,
          costo_pollo: parseFloat(formData.costo_pollo) || 0,
          costo_gas: parseFloat(formData.costo_gas) || 0,
          costo_insumos: parseFloat(formData.costo_insumos) || 0,
          costo_comisiones: parseFloat(formData.costo_comisiones) || 0,
          costo_alquiler: parseFloat(formData.costo_alquiler) || 0,
          costo_servicios: parseFloat(formData.costo_servicios) || 0,
          costo_laboral: parseFloat(formData.costo_laboral) || 0,
        })
      });

      if (response.ok) {
        alert('Datos financieros registrados correctamente');
        onSuccess?.();
        setFormData({
          fecha: new Date().toISOString().split('T')[0],
          ingresos_brutos: '',
          ingresos_rappi: '',
          ingresos_directos: '',
          costo_pollo: '',
          costo_gas: '',
          costo_insumos: '',
          costo_comisiones: '',
          costo_alquiler: '',
          costo_servicios: '',
          costo_laboral: ''
        });
      } else {
        alert('Error al registrar datos financieros');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const calcularMargen = () => {
    const ingresos = parseFloat(formData.ingresos_brutos) || 0;
    const costos = (
      (parseFloat(formData.costo_pollo) || 0) +
      (parseFloat(formData.costo_gas) || 0) +
      (parseFloat(formData.costo_insumos) || 0) +
      (parseFloat(formData.costo_comisiones) || 0) +
      (parseFloat(formData.costo_alquiler) || 0) +
      (parseFloat(formData.costo_servicios) || 0) +
      (parseFloat(formData.costo_laboral) || 0)
    );
    if (ingresos > 0) {
      return ((ingresos - costos) / ingresos * 100).toFixed(1);
    }
    return '0.0';
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border">
      <div className="flex items-center gap-2 mb-6">
        <DollarSign className="w-5 h-5 text-green-500" />
        <h3 className="text-lg font-semibold">Registro Financiero</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
          <input
            type="date"
            required
            value={formData.fecha}
            onChange={(e) => setFormData({...formData, fecha: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ingresos Brutos ($)</label>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            value={formData.ingresos_brutos}
            onChange={(e) => setFormData({...formData, ingresos_brutos: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div className="md:col-span-2">
          <p className="text-sm font-medium text-gray-700 mb-2">Costos Variables</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Pollo ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.costo_pollo}
                onChange={(e) => setFormData({...formData, costo_pollo: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Gas ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.costo_gas}
                onChange={(e) => setFormData({...formData, costo_gas: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Insumos ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.costo_insumos}
                onChange={(e) => setFormData({...formData, costo_insumos: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Comisiones ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.costo_comisiones}
                onChange={(e) => setFormData({...formData, costo_comisiones: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm font-medium text-gray-700 mb-2">Costos Fijos (diarios)</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Alquiler ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.costo_alquiler}
                onChange={(e) => setFormData({...formData, costo_alquiler: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Servicios ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.costo_servicios}
                onChange={(e) => setFormData({...formData, costo_servicios: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Laboral ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.costo_laboral}
                onChange={(e) => setFormData({...formData, costo_laboral: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        </div>

        <div className="md:col-span-2 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Margen Neto Estimado:</span>
            <span className={`text-2xl font-bold ${
              parseFloat(calcularMargen()) < 18 ? 'text-red-600' : 'text-green-600'
            }`}>
              {calcularMargen()}%
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Meta: ≥18%</p>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-6 w-full bg-green-500 text-white py-3 rounded-lg font-medium hover:bg-green-600 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <Plus className="w-5 h-5" />
        {loading ? 'Guardando...' : 'Registrar Finanzas'}
      </button>
    </form>
  );
}
