import { headers } from 'next/headers';
import { maintenanceService } from '@hoa/domain-maintenance';
import { handleCreateMaintenance } from './actions';

export default async function MaintenancePage() {
  // 1. Obtenemos el contexto visual del tenant actual para mostrarlo en pantalla
  const headerList = await headers();
  const tenantId = headerList.get('x-hoa-tenant-id') ?? 'Desconocido';

  // 2. Consumimos el servicio del dominio para listar los elementos existentes
  const requests = await maintenanceService.listMaintenanceRequests();

  return (
    <main className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Módulo de Mantenimiento</h1>
        <p className="text-gray-600">
          Gestión de reportes y reparaciones del condominio: 
          <span className="font-semibold text-blue-600"> {tenantId}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Formulario conectado a la Server Action */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">Nueva Solicitud</h2>
          <form action={handleCreateMaintenance} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Título del Reporte</label>
              <input name="title" type="text" required className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Descripción</label>
              <textarea name="description" required className="w-full border p-2 rounded" rows={3}></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Prioridad</label>
              <select name="priority" className="w-full border p-2 rounded bg-white">
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
                <option value="urgent">Urgente</option>
              </select>
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 font-medium">
              Registrar Solicitud
            </button>
          </form>
        </div>

        {/* Listado dinámico de registros con estado vacío controlado */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">Reportes Activos</h2>
          {requests.length === 0 ? (
            <p className="text-gray-500 italic">No hay solicitudes de mantenimiento registradas.</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {requests.map((item: any) => (
                <div key={item.id} className="border p-3 rounded flex justify-between items-center text-sm">
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-gray-500 text-xs">{item.description}</p>
                  </div>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-semibold uppercase">
                    {item.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}