'use client';

import { useState, useEffect } from 'react';
import { Package, Plus, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';

interface InventarioData {
  id?: string;
  semana_inicio: string;
  stock_inicial_pollo_kg: number;
  compras_semana_kg: number;
  consumo_real_kg: number;
  stock_final_pollo_kg: number;
  consumo_teorico_kg: number;
  costo_kilo_pollo: number;
  notas?: string;
  diferencia_porcentaje?: number;
}

export default function InventarioForm() {
  const [loading, setLoading] = useState(false);
  const [registros, setRegistros] = useState<InventarioData[]>([]);
  const [formData, setFormData] = useState<InventarioData>({
    semana_inicio: getMonday(new Date()),
    stock_inicial_pollo_kg: 0,
    compras_semana_kg: 0,
    consumo_real_kg: 0,
    stock_final_pollo_kg: 0,
    consumo_teorico_kg: 0,
    costo_kilo_pollo: 0,
    notas: ''
  });

  useEffect(() => {
    cargarInventario();
  }, []);

  function getMonday(date: Date): string {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    return d.toISOString().split('T')[0];
  }

  const cargarInventario = async () => {
    try {
      const response = await fetch('/api/inventario/?sucursal_id=default');
      if (response.ok) {
        const data = await response.json();
        setRegistros(data);
      }
    } catch (error) {
      console.error('Error cargando inventario:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/inventario/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          sucursal_id: 'default'
        })
      });

      if (response.ok) {
        alert('Inventario registrado correctamente');
        cargarInventario();
        setFormData({
          semana_inicio: getMonday(new Date()),
          stock_inicial_pollo_kg: 0,
          compras_semana_kg: 0,
          consumo_real_kg: 0,
          stock_final_pollo_kg: 0,
          consumo_teorico_kg: 0,
          costo_kilo_pollo: 0,
          notas: ''
        });
      } else {
        alert('Error al registrar inventario');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const calcularDiferencia = () => {
    const teorico = formData.consumo_teorico_kg;
    const real = formData.consumo_real_kg;
    if (teorico > 0) {
      return ((real - teorico) / teorico * 100).toFixed(1);
    }
    return '0.0';
  };

  const calcularCostoTotal = () => {
    return (formData.compras_semana_kg * formData.costo_kilo_pollo).toFixed(2);
  };

  return (
    <div className="space-y-6">
      {/* Formulario */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border">
        <div className="flex items-center gap-2 mb-6">
          <Package className="w-5 h-5 text-purple-500" />
          <h3 className="text-lg font-semibold">Control de Inventario Semanal</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Semana (Lunes)</label>
            <input
              type="date"
              required
              value={formData.semana_inicio}
              onChange={(e) => setFormData({...formData, semana_inicio: e.target.value})}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock Inicial (kg)</label>
            <input
              type="number"
              step="0.001"
              required
              value={formData.stock_inicial_pollo_kg}
              onChange={(e) => setFormData({...formData, stock_inicial_pollo_kg: parseFloat(e.target.value) || 0})}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Compras Semana (kg)</label>
            <input
              type="number"
              step="0.001"
              required
              value={formData.compras_semana_kg}
              onChange={(e) => setFormData({...formData, compras_semana_kg: parseFloat(e.target.value) || 0})}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Consumo Real (kg)</label>
            <input
              type="number"
              step="0.001"
              required
              value={formData.consumo_real_kg}
              onChange={(e) => setFormData({...formData, consumo_real_kg: parseFloat(e.target.value) || 0})}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock Final (kg)</label>
            <input
              type="number"
              step="0.001"
              required
              value={formData.stock_final_pollo_kg}
              onChange={(e) => setFormData({...formData, stock_final_pollo_kg: parseFloat(e.target.value) || 0})}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Consumo Teórico (kg)</label>
            <input
              type="number"
              step="0.001"
              value={formData.consumo_teorico_kg}
              onChange={(e) => setFormData({...formData, consumo_teorico_kg: parseFloat(e.target.value) || 0})}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
              placeholder="Calculado de producción"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Costo por Kilo ($)</label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.costo_kilo_pollo}
              onChange={(e) => setFormData({...formData, costo_kilo_pollo: parseFloat(e.target.value) || 0})}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Costo Total Compras:</span>
              <span className="text-xl font-bold text-gray-900">
                ${parseFloat(calcularCostoTotal()).toLocaleString()}
              </span>
            </div>
          </div>

          <div className={`p-4 rounded-lg ${
            Math.abs(parseFloat(calcularDiferencia())) > 5 ? 'bg-red-50' : 'bg-green-50'
          }`}>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Diferencia Teórico vs Real:</span>
              <span className={`text-xl font-bold ${
                Math.abs(parseFloat(calcularDiferencia())) > 5 ? 'text-red-600' : 'text-green-600'
              }`}>
                {calcularDiferencia()}%
              </span>
            </div>
            {Math.abs(parseFloat(calcularDiferencia())) > 5 && (
              <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                Diferencia &gt; 5% - Investigar
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
            <textarea
              rows={2}
              value={formData.notas}
              onChange={(e) => setFormData({...formData, notas: e.target.value})}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
              placeholder="Observaciones..."
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full bg-purple-500 text-white py-3 rounded-lg font-medium hover:bg-purple-600 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          {loading ? 'Guardando...' : 'Registrar Inventario'}
        </button>
      </form>

      {/* Historial */}
      {registros.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h4 className="font-semibold mb-4">Historial de Inventario</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left">Semana</th>
                  <th className="px-3 py-2 text-right">Stock Inicial</th>
                  <th className="px-3 py-2 text-right">Compras</th>
                  <th className="px-3 py-2 text-right">Consumo Real</th>
                  <th className="px-3 py-2 text-right">Diferencia</th>
                </tr>
              </thead>
              <tbody>
                {registros.slice(0, 5).map((reg) => (
                  <tr key={reg.id} className="border-t">
                    <td className="px-3 py-2">{reg.semana_inicio}</td>
                    <td className="px-3 py-2 text-right">{reg.stock_inicial_pollo_kg} kg</td>
                    <td className="px-3 py-2 text-right">{reg.compras_semana_kg} kg</td>
                    <td className="px-3 py-2 text-right">{reg.consumo_real_kg} kg</td>
                    <td className={`px-3 py-2 text-right font-medium ${
                      Math.abs(reg.diferencia_porcentaje || 0) > 5 
                        ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {(reg.diferencia_porcentaje || 0).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
