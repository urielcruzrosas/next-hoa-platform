/**
 * Maintenance domain tables live in @hoa/db (packages/db/src/schema/
 * vendors.ts, vendor-contracts.ts, maintenance-requests.ts, work-orders.ts,
 * maintenance-assets.ts, work-order-assets.ts) so migrations stay
 * centralized — see domains/shared/README.md. Re-exported here under the
 * domain's own namespace.
 */
export {
  vendors,
  vendorStatusEnum,
  vendorServiceTypeEnum,
  vendorContracts,
  vendorContractStatusEnum,
  maintenanceRequests,
  maintenanceRequestCategoryEnum,
  maintenanceRequestPriorityEnum,
  maintenanceRequestStatusEnum,
  workOrders,
  workOrderStatusEnum,
  maintenanceAssets,
  maintenanceAssetStatusEnum,
  workOrderAssets,
} from '@hoa/db';
