'use client';

import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Package, 
  Users, 
  AlertTriangle,
  ChefHat,
  ShoppingCart,
  Calendar,
  Plus,
  Download,
  Settings
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface DashboardData {
  fecha: string;
  produccion: {
    pollos_preparados: number;
    pollos_vendidos: number;
    merma_pct: number;
    alerta_merma: boolean;
  };
  ventas: {
    total: number;
    ticket_promedio: number;
    total_pedidos: number;
    porcentaje_directo: number;
  };
  finanzas: {
    margen_bruto_pct: number;
    ingresos: number;
  };
  alertas: Array<{
    tipo: string;
    mensaje: string;
    severidad: string;
  }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [evolucion, setEvolucion] = useState<any[]>([]);
  const [canales, setCanales] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [resumen, evol, cans] = await Promise.all([
        fetch('/api/dashboard/resumen-hoy?sucursal_id=default').then(r => r.json()),
        fetch('/api/dashboard/evolucion-semanal?sucursal_id=default').then(r => r.json()),
        fetch('/api/dashboard/comparativo-canales?sucursal_id=default').then(r => r.json())
      ]);
      
      setData(resumen);
      setEvolucion(evol.ventas || []);
      setCanales(cans);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportarDatos = () => {
    // Exportar datos del dashboard a CSV
    const csvContent = [
      ['Fecha', 'Ventas', 'Ticket Promedio', 'Merma %', 'Margen %'],
      ...evolucion.map((d: any) => [
        d.fecha,
        d.monto,
        d.ticket,
        data?.produccion?.merma_pct || 0,
        data?.finanzas?.margen_bruto_pct || 0
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rotismart-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl font-semibold text-gray-600">Cargando...</div>
      </div>
    );
  }

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const canalData = canales ? [
    { name: 'Rappi', value: canales.rappi?.monto || 0 },
    { name: 'WhatsApp', value: canales.whatsapp?.monto || 0 },
    { name: 'Local', value: canales.local?.monto || 0 },
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ChefHat className="w-8 h-8 text-orange-500" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">RotoSmart</h1>
                <p className="text-sm text-gray-500">
                  {format(new Date(), "EEEE d 'de' MMMM", { locale: es })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a 
                href="/registro" 
                className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Registrar Datos
              </a>
              <a 
                href="/reportes"
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Download className="w-4 h-4" />
                Reportes
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Alertas */}
        {data?.alertas && data.alertas.length > 0 && (
          <div className="mb-6 space-y-2">
            {data.alertas.map((alerta, idx) => (
              <div 
                key={idx}
                className={`p-4 rounded-lg flex items-center gap-3 ${
                  alerta.severidad === 'alta' 
                    ? 'bg-red-50 border border-red-200 text-red-800' 
                    : 'bg-yellow-50 border border-yellow-200 text-yellow-800'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
                <span className="font-medium">{alerta.mensaje}</span>
              </div>
            ))}
          </div>
        )}

        {/* KPIs Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Ventas Hoy */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Ventas Hoy</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatMoney(data?.ventas?.total || 0)}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-600">
              {data?.ventas?.total_pedidos || 0} pedidos
            </div>
          </div>

          {/* Ticket Promedio */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Ticket Promedio</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatMoney(data?.ventas?.ticket_promedio || 0)}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <ShoppingCart className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className={`mt-2 text-sm ${
              (data?.ventas?.ticket_promedio || 0) < 25000 ? 'text-red-600 font-medium' : 'text-gray-600'
            }`}>
              Meta: $30.000
            </div>
          </div>

          {/* Margen */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Margen Bruto</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(data?.finanzas?.margen_bruto_pct || 0).toFixed(1)}%
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className={`mt-2 text-sm ${
              (data?.finanzas?.margen_bruto_pct || 0) < 18 ? 'text-red-600 font-medium' : 'text-gray-600'
            }`}>
              Meta: ≥18%
            </div>
          </div>

          {/* Merma */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">% Merma</p>
                <p className={`text-2xl font-bold ${
                  (data?.produccion?.merma_pct || 0) > 32 ? 'text-red-600' : 'text-gray-900'
                }`}>
                  {(data?.produccion?.merma_pct || 0).toFixed(1)}%
                </p>
              </div>
              <div className={`p-3 rounded-lg ${
                (data?.produccion?.merma_pct || 0) > 32 ? 'bg-red-100' : 'bg-orange-100'
              }`}>
                <Package className={`w-6 h-6 ${
                  (data?.produccion?.merma_pct || 0) > 32 ? 'text-red-600' : 'text-orange-600'
                }`} />
              </div>
            </div>
            <div className={`mt-2 text-sm ${
              (data?.produccion?.merma_pct || 0) > 32 ? 'text-red-600 font-medium' : 'text-gray-600'
            }`}>
              Max: 30%
            </div>
          </div>
        </div>

        {/* Producción y Ventas Directa */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-orange-500" />
              Producción Hoy
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-3xl font-bold text-gray-900">
                  {data?.produccion?.pollos_preparados || 0}
                </p>
                <p className="text-sm text-gray-500">Preparados</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-3xl font-bold text-green-700">
                  {data?.produccion?.pollos_vendidos || 0}
                </p>
                <p className="text-sm text-gray-500">Vendidos</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-3xl font-bold text-blue-700">
                  {((data?.produccion?.pollos_vendidos || 0) / (data?.produccion?.pollos_preparados || 1) * 100).toFixed(0)}%
                </p>
                <p className="text-sm text-gray-500">Eficiencia</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Venta Directa
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-4xl font-bold text-gray-900">
                  {(data?.ventas?.porcentaje_directo || 0).toFixed(1)}%
                </p>
                <p className="text-sm text-gray-500">WhatsApp / Local</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Meta Mes 1</p>
                <p className="text-lg font-medium text-gray-700">20%</p>
                <p className="text-sm text-gray-500 mt-1">Meta Mes 6</p>
                <p className="text-lg font-medium text-gray-700">60%</p>
              </div>
            </div>
            <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(data?.ventas?.porcentaje_directo || 0, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Evolución Ventas */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">Evolución Ventas</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={evolucion}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="fecha" 
                    tickFormatter={(val) => format(new Date(val), 'dd/MM')}
                  />
                  <YAxis 
                    tickFormatter={(val) => `$${(val/1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    formatter={(val: number) => formatMoney(val)}
                    labelFormatter={(label) => format(new Date(label), 'dd/MM/yyyy')}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="monto" 
                    stroke="#0088FE" 
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Distribución Canales */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <h3 className="text-lg font-semibold mb-4">Ventas por Canal</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={canalData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {canalData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => formatMoney(val)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              {canalData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[index] }}
                  />
                  <span className="text-sm text-gray-600">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
