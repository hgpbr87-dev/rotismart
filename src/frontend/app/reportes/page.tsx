'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Download, FileText, Calendar } from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ReportesPage() {
  const [dateRange, setDateRange] = useState({
    desde: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    hasta: format(new Date(), 'yyyy-MM-dd')
  });
  const [loading, setLoading] = useState(false);

  const exportarProduccion = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/produccion/?fecha_desde=${dateRange.desde}&fecha_hasta=${dateRange.hasta}&sucursal_id=default`);
      const data = await response.json();
      
      const csv = [
        ['Fecha', 'Pollos Prep', 'Pollos Vend', 'Merma %', 'Tiempo Horno', 'Peso Crudo', 'Peso Cocido'],
        ...data.map((d: any) => [
          d.fecha,
          d.pollos_preparados,
          d.pollos_vendidos,
          d.merma_porcentaje?.toFixed(2),
          d.tiempo_horno_minutos,
          d.peso_crudo_total,
          d.peso_cocido_total
        ])
      ].map(row => row.join(',')).join('\n');

      downloadCSV(csv, `produccion-${dateRange.desde}-al-${dateRange.hasta}.csv`);
    } catch (error) {
      alert('Error al exportar');
    } finally {
      setLoading(false);
    }
  };

  const exportarVentas = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/ventas/?fecha_desde=${dateRange.desde}&fecha_hasta=${dateRange.hasta}&sucursal_id=default`);
      const data = await response.json();
      
      const csv = [
        ['Fecha', 'Total', 'Rappi', 'WhatsApp', 'Local', 'Ticket Prom', 'Pedidos'],
        ...data.map((d: any) => [
          d.fecha,
          d.total_ventas,
          d.ventas_rappi,
          d.ventas_whatsapp,
          d.ventas_local,
          d.ticket_promedio?.toFixed(2),
          d.total_pedidos
        ])
      ].map(row => row.join(',')).join('\n');

      downloadCSV(csv, `ventas-${dateRange.desde}-al-${dateRange.hasta}.csv`);
    } catch (error) {
      alert('Error al exportar');
    } finally {
      setLoading(false);
    }
  };

  const exportarFinanzas = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/finanzas/?fecha_desde=${dateRange.desde}&fecha_hasta=${dateRange.hasta}&sucursal_id=default`);
      const data = await response.json();
      
      const csv = [
        ['Fecha', 'Ingresos', 'Costo Pollo', 'Costos Var', 'Costos Fijos', 'Margen Neto %'],
        ...data.map((d: any) => [
          d.fecha,
          d.ingresos_brutos,
          d.costo_pollo,
          d.costo_pollo + d.costo_gas + d.costo_insumos + d.costo_comisiones,
          d.costo_alquiler + d.costo_servicios + d.costo_laboral,
          d.margen_neto_porcentaje?.toFixed(2)
        ])
      ].map(row => row.join(',')).join('\n');

      downloadCSV(csv, `finanzas-${dateRange.desde}-al-${dateRange.hasta}.csv`);
    } catch (error) {
      alert('Error al exportar');
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <a href="/" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Volver al Dashboard</span>
            </a>
            <h1 className="text-xl font-bold text-gray-900">Reportes y Exportación</h1>
            <div className="w-24" />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Filtros */}
        <div className="bg-white p-6 rounded-xl shadow-sm border mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-gray-500" />
            <h3 className="font-semibold">Rango de Fechas</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Desde</label>
              <input
                type="date"
                value={dateRange.desde}
                onChange={(e) => setDateRange({...dateRange, desde: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Hasta</label>
              <input
                type="date"
                value={dateRange.hasta}
                onChange={(e) => setDateRange({...dateRange, hasta: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Reportes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={exportarProduccion}
            disabled={loading}
            className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow text-left"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-orange-100 rounded-lg">
                <FileText className="w-6 h-6 text-orange-600" />
              </div>
              <Download className="w-5 h-5 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900">Producción</h3>
            <p className="text-sm text-gray-500 mt-1">Exportar datos de producción diaria</p>
          </button>

          <button
            onClick={exportarVentas}
            disabled={loading}
            className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow text-left"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <Download className="w-5 h-5 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900">Ventas</h3>
            <p className="text-sm text-gray-500 mt-1">Exportar ventas por canal</p>
          </button>

          <button
            onClick={exportarFinanzas}
            disabled={loading}
            className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow text-left"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
              <Download className="w-5 h-5 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900">Finanzas</h3>
            <p className="text-sm text-gray-500 mt-1">Exportar reporte financiero</p>
          </button>
        </div>

        {/* Resumen rápido */}
        <div className="mt-6 bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="font-semibold mb-4">Reportes Predefinidos</h3>
          <div className="space-y-2">
            <button 
              onClick={() => {
                setDateRange({
                  desde: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
                  hasta: format(endOfMonth(new Date()), 'yyyy-MM-dd')
                });
              }}
              className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 flex items-center gap-3"
            >
              <Calendar className="w-4 h-4 text-gray-400" />
              <span>Este mes</span>
            </button>
            <button 
              onClick={() => {
                setDateRange({
                  desde: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
                  hasta: format(new Date(), 'yyyy-MM-dd')
                });
              }}
              className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 flex items-center gap-3"
            >
              <Calendar className="w-4 h-4 text-gray-400" />
              <span>Última semana</span>
            </button>
            <button 
              onClick={() => {
                setDateRange({
                  desde: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
                  hasta: format(new Date(), 'yyyy-MM-dd')
                });
              }}
              className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-50 flex items-center gap-3"
            >
              <Calendar className="w-4 h-4 text-gray-400" />
              <span>Últimos 30 días</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
