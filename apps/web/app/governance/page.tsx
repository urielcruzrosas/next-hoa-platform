import { headers } from 'next/headers';
import { governanceService } from '@hoa/domain-governance';
import { handleCreateMeeting } from './actions';

export default async function GovernancePage() {
  const headerList = await headers();
  const tenantId = headerList.get('x-hoa-tenant-id') ?? 'Desconocido';

  // Obtenemos los registros usando el método correcto del servicio
  const meetings = await governanceService.listBoardMeetings();

  return (
    <main className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Módulo de Gobernanza (Governance)</h1>
        <p className="text-gray-600">
          Asambleas y resoluciones del condominio: 
          <span className="font-semibold text-blue-600"> {tenantId}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Formulario de Nueva Junta */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">Programar Asamblea</h2>
          <form action={handleCreateMeeting} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Título de la Junta</label>
              <input name="title" type="text" required className="w-full border p-2 rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipo</label>
              <select name="type" className="w-full border p-2 rounded bg-white">
                <option value="ordinary">Ordinaria</option>
                <option value="extraordinary">Extraordinaria</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Fecha</label>
              <input name="meetingDate" type="date" required className="w-full border p-2 rounded" />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
              Programar
            </button>
          </form>
        </div>

        {/* Listado */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">Próximas Asambleas</h2>
          {meetings.length === 0 ? (
            <p className="text-gray-500 italic">No hay asambleas programadas todavía.</p>
          ) : (
            meetings.map((m: any) => (
              <div key={m.id} className="border-b p-3 last:border-0">
                <p className="font-semibold">{m.title}</p>
                <p className="text-xs text-gray-500 uppercase">Tipo: {m.type}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}