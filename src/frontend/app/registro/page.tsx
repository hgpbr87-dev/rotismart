'use client';

import { useState } from 'react';
import { ChefHat, ShoppingCart, DollarSign, Package, Users, ArrowLeft, CheckCircle } from 'lucide-react';
import ProduccionForm from '../components/ProduccionForm';
import VentasForm from '../components/VentasForm';
import FinanzasForm from '../components/FinanzasForm';
import InventarioForm from '../components/InventarioForm';
import PersonalForm from '../components/PersonalForm';

export default function RegistroPage() {
  const [activeTab, setActiveTab] = useState<'produccion' | 'ventas' | 'finanzas' | 'inventario' | 'personal'>('produccion');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <a href="/" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Volver al Dashboard</span>
              </a>
            </div>
            <h1 className="text-xl font-bold text-gray-900">Registro de Datos</h1>
            <div className="w-24">{/* Spacer */}</div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-green-800">
            <CheckCircle className="w-5 h-5" />
            {successMessage}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setActiveTab('produccion')}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'produccion'
                ? 'bg-orange-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <ChefHat className="w-5 h-5" />
            Producción
          </button>
          <button
            onClick={() => setActiveTab('ventas')}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'ventas'
                ? 'bg-blue-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <ShoppingCart className="w-5 h-5" />
            Ventas
          </button>
          <button
            onClick={() => setActiveTab('finanzas')}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'finanzas'
                ? 'bg-green-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <DollarSign className="w-5 h-5" />
            Finanzas
          </button>
          <button
            onClick={() => setActiveTab('inventario')}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'inventario'
                ? 'bg-purple-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Package className="w-5 h-5" />
            Inventario
          </button>
          <button
            onClick={() => setActiveTab('personal')}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'personal'
                ? 'bg-indigo-500 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Users className="w-5 h-5" />
            Personal
          </button>
        </div>

        {/* Forms */}
        {activeTab === 'produccion' && (
          <ProduccionForm onSuccess={() => handleSuccess('Producción registrada exitosamente')} />
        )}
        {activeTab === 'ventas' && (
          <VentasForm onSuccess={() => handleSuccess('Ventas registradas exitosamente')} />
        )}
        {activeTab === 'finanzas' && (
          <FinanzasForm onSuccess={() => handleSuccess('Datos financieros registrados exitosamente')} />
        )}
        {activeTab === 'inventario' && (
          <InventarioForm />
        )}
        {activeTab === 'personal' && (
          <PersonalForm />
        )}
      </main>
    </div>
  );
}
