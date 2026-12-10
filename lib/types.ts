// เงินทุกฟิลด์เป็น string (Prisma Decimal ถูกส่งมาเป็น string)

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  price: string;
  stock: number;
  reorderLevel: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Supplier = {
  id: string;
  supplierCode: string;
  name: string;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PurchaseOrderStatus =
  | "DRAFT"
  | "ORDERED"
  | "PARTIALLY_RECEIVED"
  | "RECEIVED"
  | "CANCELLED";

export type PurchaseOrderItem = {
  id: string;
  productId: string;
  quantity: number;
  receivedQuantity: number;
  unitCost: string;
  lineTotal: string;
  product: { sku: string; name: string };
};

export type PurchaseOrder = {
  id: string;
  orderNumber: string;
  supplierId: string;
  status: PurchaseOrderStatus;
  note: string | null;
  total: string;
  createdAt: string;
  updatedAt: string;
  supplier: { supplierCode: string; name: string };
  items: PurchaseOrderItem[];
};

export type SalesOrderStatus = "COMPLETED" | "CANCELLED";

export type SalesItem = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
};

export type SalesOrder = {
  id: string;
  orderNumber: string;
  status: SalesOrderStatus;
  total: string;
  note: string | null;
  cancelledAt: string | null;
  createdAt: string;
  items: SalesItem[];
};

export type StockMovementType = "RECEIPT" | "SALE" | "ADJUSTMENT" | "RETURN";

export type StockMovement = {
  id: string;
  productId: string;
  type: StockMovementType;
  quantity: number;
  note: string | null;
  salesOrderId: string | null;
  purchaseOrderId: string | null;
  createdAt: string;
  product: { sku: string; name: string };
};

export type LowStockAlert = {
  id: string;
  productId: string;
  stock: number;
  reorderLevel: number;
  createdAt: string;
  acknowledgedAt: string | null;
  product: { id: string; sku: string; name: string; stock: number };
};

export type AuditLog = {
  id: string;
  clientName: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  method: string;
  path: string;
  statusCode: number;
  createdAt: string;
};

export type StockReport = {
  productCount: number;
  totalUnits: number;
  lowStockCount: number;
  lowStock: {
    id: string;
    sku: string;
    name: string;
    stock: number;
    reorderLevel: number;
  }[];
};
