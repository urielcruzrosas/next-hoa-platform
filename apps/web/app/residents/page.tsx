import { headers } from 'next/headers';
import { residentsService } from '@hoa/domain-residents';
import { handleCreateResident } from './actions';

export default async function ResidentsPage() {
  // 1. Obtenemos el contexto visual del tenant actual
  const headerList = await headers();
  const tenantId = headerList.get('x-hoa-tenant-id') ?? 'Desconocido';

  // 2. Obtenemos el listado de perfiles de residentes del dominio
  const residents = await residentsService.listResidentProfiles();

  return (
    <main className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Módulo de Residentes</h1>
        <p className="text-gray-600">
          Directorio de ocupantes del condominio: 
          <span className="font-semibold text-blue-600"> {tenantId}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Formulario de Registro */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">Registrar Residente</h2>
          <form action={handleCreateResident} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">ID de Unidad (Unit ID)</label>
              <input name="unitId" type="text" required placeholder="Ej. uuid-de-la-unidad" className="w-full border p-2 rounded" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium mb-1">Nombre</label>
                <input name="firstName" type="text" required className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Apellido</label>
                <input name="lastName" type="text" required className="w-full border p-2 rounded" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Correo Electrónico</label>
              <input name="email" type="email" required className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Teléfono</label>
              <input name="phone" type="text" className="w-full border p-2 rounded" />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 font-medium">
              Guardar Residente
            </button>
          </form>
        </div>

        {/* Listado dinámico */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">Residentes Registrados</h2>
          {residents.length === 0 ? (
            <p className="text-gray-500 italic">No hay residentes registrados en este momento.</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {residents.map((r: any) => (
                <div key={r.id} className="border p-3 rounded flex justify-between items-center text-sm">
                  <div>
                    <p className="font-semibold">{r.firstName} {r.lastName}</p>
                    <p className="text-gray-500 text-xs">{r.email} | {r.phone || 'Sin teléfono'}</p>
                  </div>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded font-semibold uppercase">
                    Activo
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