'use client';

import { useState } from 'react';
import { Plus, ShoppingCart } from 'lucide-react';

interface VentasFormProps {
  onSuccess?: () => void;
}

export default function VentasForm({ onSuccess }: VentasFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    total_ventas: '',
    ventas_rappi: '',
    ventas_whatsapp: '',
    ventas_local: '',
    total_pedidos: '',
    combos_vendidos: '',
    pollos_sueltos_vendidos: '',
    guarniciones_vendidas: '',
    bebidas_vendidas: '',
    notas: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/ventas/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          sucursal_id: 'default',
          total_ventas: parseFloat(formData.total_ventas) || 0,
          ventas_rappi: parseFloat(formData.ventas_rappi) || 0,
          ventas_whatsapp: parseFloat(formData.ventas_whatsapp) || 0,
          ventas_local: parseFloat(formData.ventas_local) || 0,
          total_pedidos: parseInt(formData.total_pedidos) || 0,
          combos_vendidos: parseInt(formData.combos_vendidos) || 0,
          pollos_sueltos_vendidos: parseInt(formData.pollos_sueltos_vendidos) || 0,
          guarniciones_vendidas: parseInt(formData.guarniciones_vendidas) || 0,
          bebidas_vendidas: parseInt(formData.bebidas_vendidas) || 0,
        })
      });

      if (response.ok) {
        alert('Ventas registradas correctamente');
        onSuccess?.();
        setFormData({
          fecha: new Date().toISOString().split('T')[0],
          total_ventas: '',
          ventas_rappi: '',
          ventas_whatsapp: '',
          ventas_local: '',
          total_pedidos: '',
          combos_vendidos: '',
          pollos_sueltos_vendidos: '',
          guarniciones_vendidas: '',
          bebidas_vendidas: '',
          notas: ''
        });
      } else {
        alert('Error al registrar ventas');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const calcularTicket = () => {
    const total = parseFloat(formData.total_ventas) || 0;
    const pedidos = parseInt(formData.total_pedidos) || 0;
    if (pedidos > 0) {
      return (total / pedidos).toFixed(0);
    }
    return '0';
  };

  const calcularDirecto = () => {
    const total = parseFloat(formData.total_ventas) || 0;
    const directo = parseFloat(formData.ventas_whatsapp) || 0;
    if (total > 0) {
      return ((directo / total) * 100).toFixed(1);
    }
    return '0.0';
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border">
      <div className="flex items-center gap-2 mb-6">
        <ShoppingCart className="w-5 h-5 text-blue-500" />
        <h3 className="text-lg font-semibold">Registro de Ventas</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
          <input
            type="date"
            required
            value={formData.fecha}
            onChange={(e) => setFormData({...formData, fecha: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Total Ventas ($)</label>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            value={formData.total_ventas}
            onChange={(e) => setFormData({...formData, total_ventas: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <p className="text-sm font-medium text-gray-700 mb-2">Desglose por Canal</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Rappi ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.ventas_rappi}
                onChange={(e) => setFormData({...formData, ventas_rappi: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">WhatsApp ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.ventas_whatsapp}
                onChange={(e) => setFormData({...formData, ventas_whatsapp: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Local ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.ventas_local}
                onChange={(e) => setFormData({...formData, ventas_local: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Total Pedidos</label>
          <input
            type="number"
            required
            min="0"
            value={formData.total_pedidos}
            onChange={(e) => setFormData({...formData, total_pedidos: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Ticket Promedio:</span>
            <span className={`text-xl font-bold ${
              parseInt(calcularTicket()) < 25000 ? 'text-red-600' : 'text-green-600'
            }`}>
              ${parseInt(calcularTicket()).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm text-gray-600">Venta Directa:</span>
            <span className="text-xl font-bold text-blue-600">
              {calcularDirecto()}%
            </span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Combos Vendidos</label>
          <input
            type="number"
            min="0"
            value={formData.combos_vendidos}
            onChange={(e) => setFormData({...formData, combos_vendidos: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Pollos Sueltos</label>
          <input
            type="number"
            min="0"
            value={formData.pollos_sueltos_vendidos}
            onChange={(e) => setFormData({...formData, pollos_sueltos_vendidos: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Guarniciones</label>
          <input
            type="number"
            min="0"
            value={formData.guarniciones_vendidas}
            onChange={(e) => setFormData({...formData, guarniciones_vendidas: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bebidas</label>
          <input
            type="number"
            min="0"
            value={formData.bebidas_vendidas}
            onChange={(e) => setFormData({...formData, bebidas_vendidas: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
          <textarea
            rows={3}
            value={formData.notas}
            onChange={(e) => setFormData({...formData, notas: e.target.value})}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Observaciones del día..."
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-6 w-full bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        <Plus className="w-5 h-5" />
        {loading ? 'Guardando...' : 'Registrar Ventas'}
      </button>
    </form>
  );
}
