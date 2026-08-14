import { headers } from 'next/headers';
import { accountingService } from '@hoa/domain-accounting';
import { handleCreateInvoice } from './actions';

export default async function AccountingPage() {
    const headerList = await headers();
    const tenantId = headerList.get('x-hoa-tenant-id') ?? 'Desconocido';

    const invoices = await accountingService.listInvoices();

    return (
        <main className="p-8 max-w-6xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Módulo de Contabilidad (Accounting)</h1>
                <p className="text-gray-600">
                    Gestión financiera multi-tenant para el condominio:{' '}
                    <span className="font-semibold text-blue-600">{tenantId}</span>
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Formulario para Emitir Factura */}
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <h2 className="text-xl font-semibold mb-4">Emitir Nueva Factura</h2>
                    <form action={handleCreateInvoice} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">ID de Unidad (Unit ID)</label>
                            <input
                                name="unitId"
                                type="text"
                                required
                                placeholder="Ej. unit-101"
                                className="w-full border p-2 rounded"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Monto en Centavos (Ej. 150000 = $1,500.00)
                            </label>
                            <input
                                name="amountCents"
                                type="number"
                                required
                                placeholder="150000"
                                className="w-full border p-2 rounded"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Fecha de Vencimiento</label>
                            <input name="dueDate" type="date" required className="w-full border p-2 rounded" />
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 font-medium"
                        >
                            Registrar Factura
                        </button>
                    </form>
                </div>

                {/* Listado de Facturas */}
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <h2 className="text-xl font-semibold mb-4">Facturas Registradas</h2>
                    {invoices.length === 0 ? (
                        <p className="text-gray-500 italic">No hay facturas registradas todavía.</p>
                    ) : (
                        <ul className="space-y-3 max-h-96 overflow-y-auto">
                            {invoices.map((inv: any) => (
                                <li
                                    key={inv.id}
                                    className="border p-3 rounded flex justify-between items-center text-sm"
                                >
                                    <div>
                                        <p className="font-semibold">{inv.invoiceNumber}</p>
                                        <p className="text-gray-500">Unidad: {inv.unitId}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">${(inv.amountCents / 100).toFixed(2)}</p>
                                        <span
                                            className={`text-xs px-2 py-0.5 rounded uppercase font-semibold ${inv.status === 'paid'
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-amber-100 text-amber-700'
                                                }`}
                                        >
                                            {inv.status}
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