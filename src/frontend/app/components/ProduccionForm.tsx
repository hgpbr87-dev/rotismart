'use client';

import { useState } from 'react';
import { Plus, ChefHat } from 'lucide-react';

interface ProduccionFormProps {
  onSuccess?: () => void;
}

export default function ProduccionForm({ onSuccess }: ProduccionFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    pollos_preparados: '',
    pollos_vendidos: '',
    pollos_sobrantes: '',
    peso_crudo_total: '',
    peso_cocido_total: '',
    tiempo_horno_minutos: '',
    temperatura_horno: '',
    gas_consumido_estimado: '',
    notas: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/produccion/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          sucursal_id: 'default',
          pollos_preparados: parseInt(formData.pollos_preparados) || 0,
          pollos_vendidos: parseInt(formData.pollos_vendidos) || 0,
          pollos_sobrantes: parseInt(formData.pollos_sobrantes) || 0,
          peso_crudo_total: parseFloat(formData.peso_crudo_total) || 0,
          peso_cocido_total: parseFloat(formData.peso_cocido_total) || 0,
          tiempo_horno_minutos: parseInt(formData.tiempo_horno_minutos) || 0,
          temperatura_horno: parseFloat(formData.temperatura_horno) || null,
          gas_consumido_estimado: parseFloat(formData.gas_consumido_estimado) || 0,
        })
      });

      if (response.ok) {
        alert('Producción registrada correctamente');
        onSuccess?.();
        setFormData({
          fecha: new Date().toISOString().split('T')[0],
          pollos_preparados: '',
          pollos_vendidos: '',
          pollos_sobrantes: '',
          peso_crudo_total: '',
          peso_cocido_total: '',
          tiempo_horno_minutos: '',
          temperatura_horno: '',
          gas_consumido_estimado: '',
          notas: ''
        });
      } else {
        alert('Error al registrar producción');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const calcularMerma = () => {
    const crudo = parseFloat(formData.peso_crudo_total) || 0;
    const cocido = parseFloat(formData.peso_cocido_total) || 0;
    if (crudo > 0) {
      return ((crudo - cocido) / crudo * 100).toFixed(1);
    }
    return '0.0';
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border">
      <div className="flex items-center gap-2 mb-6">
        <ChefHat className="w-5 h-5 text-orange-500" />
        <h3 className="text-lg font-semibold">Registro de Producción</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
          <input
            type="date"
            required
            value={formData.fecha}
            onChange={(e) => setFormData({...formData, fecha: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Pollos Preparados</label>
          <input
            type="number"
            required
            min="0"
            value={formData.pollos_preparados}
            onChange={(e) => setFormData({...formData, pollos_preparados: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Pollos Vendidos</label>
          <input
            type="number"
            required
            min="0"
            value={formData.pollos_vendidos}
            onChange={(e) => setFormData({...formData, pollos_vendidos: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Pollos Sobrantes</label>
          <input
            type="number"
            min="0"
            value={formData.pollos_sobrantes}
            onChange={(e) => setFormData({...formData, pollos_sobrantes: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Peso Crudo Total (kg)</label>
          <input
            type="number"
            step="0.001"
            required
            value={formData.peso_crudo_total}
            onChange={(e) => setFormData({...formData, peso_crudo_total: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Peso Cocido Total (kg)</label>
          <input
            type="number"
            step="0.001"
            required
            value={formData.peso_cocido_total}
            onChange={(e) => setFormData({...formData, peso_cocido_total: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div className="md:col-span-2 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Merma Calculada:</span>
            <span className={`text-2xl font-bold ${
              parseFloat(calcularMerma()) > 32 ? 'text-red-600' : 'text-green-600'
            }`}>
              {calcularMerma()}%
            </span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tiempo Horno (min)</label>
          <input
            type="number"
            value={formData.tiempo_horno_minutos}
            onChange={(e) => setFormData({...formData, tiempo_horno_minutos: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Temperatura Horno (°C)</label>
          <input
            type="number"
            step="0.1"
            value={formData.temperatura_horno}
            onChange={(e) => setFormData({...formData, temperatura_horno: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
          <textarea
            rows={3}
            value={formData.notas}
            onChange={(e) => setFormData({...formData, notas: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
            placeholder="Observaciones del día..."
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-6 w-full bg-orange-500 text-white py-3 rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <Plus className="w-5 h-5" />
        {loading ? 'Guardando...' : 'Registrar Producción'}
      </button>
    </form>
  );
}
