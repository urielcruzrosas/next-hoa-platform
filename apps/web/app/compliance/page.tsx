import { headers } from 'next/headers';
import { complianceService } from '@hoa/domain-compliance';
import { handleCreateComplianceItem } from './actions';

export default async function CompliancePage() {
    const headerList = await headers();
    const tenantId = headerList.get('x-hoa-tenant-id') ?? 'Desconocido';

    const items = await complianceService.listComplianceAudits();

    return (
        <main className="p-8 max-w-6xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Módulo de Cumplimiento (Compliance)</h1>
                <p className="text-gray-600">
                    Auditorías y normativas multi-tenant para el condominio:{' '}
                    <span className="font-semibold text-blue-600">{tenantId}</span>
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Formulario para Registrar Auditoría */}
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <h2 className="text-xl font-semibold mb-4">Nueva Auditoría / Norma</h2>
                    <form action={handleCreateComplianceItem} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Título</label>
                            <input
                                name="title"
                                type="text"
                                required
                                placeholder="Ej. Revisión de Protección Civil"
                                className="w-full border p-2 rounded"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Tipo de Auditoría (Audit Type)</label>
                            <select
                                name="auditType"
                                required
                                className="w-full border p-2 rounded bg-white"
                            >
                                <option value="internal">Interna</option>
                                <option value="regulatory">Regulatoria</option>
                                <option value="financial">Financiera</option>
                                <option value="safety">Seguridad</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Fecha Programada</label>
                            <input
                                name="scheduledDate"
                                type="date"
                                required
                                className="w-full border p-2 rounded"
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 font-medium"
                        >
                            Registrar Auditoría
                        </button>
                    </form>
                </div>

                {/* Listado de Registros */}
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <h2 className="text-xl font-semibold mb-4">Auditorías Registradas</h2>
                    {items.length === 0 ? (
                        <p className="text-gray-500 italic">No hay registros de cumplimiento todavía.</p>
                    ) : (
                        <ul className="space-y-3 max-h-96 overflow-y-auto">
                            {items.map((item: any) => (
                                <li
                                    key={item.id}
                                    className="border p-3 rounded flex justify-between items-center text-sm"
                                >
                                    <div>
                                        <p className="font-semibold">{item.title}</p>
                                        <p className="text-gray-500 text-xs">Tipo: {item.auditType}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-semibold uppercase">
                                            {item.status ?? 'Programada'}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </main>
    );
}