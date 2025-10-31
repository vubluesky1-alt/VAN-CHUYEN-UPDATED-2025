export const TEAMS = ['Lập', 'Loan', 'Trang', 'Hương', 'Gấm', 'Phương', 'Khác'] as const;
export type Team = typeof TEAMS[number];

export const ITEM_TYPES = ['Hàng Mẫu', 'Hàng POSM', 'Quầy kệ', 'Khác'] as const;
export type ItemType = typeof ITEM_TYPES[number];

export const SHIPPING_TYPES = ['Chậm', 'Hoả Tốc', 'Nhanh', 'Nguyên Chuyến', 'Xe ghép', 'Xe 1 tấn', 'Khác'] as const;
export type ShippingType = typeof SHIPPING_TYPES[number];

export type NoteType = 'fragile' | 'sample' | 'shelf' | 'other' | '';

export interface RequestHistory {
    action: 'created' | 'edited' | 'deleted';
    user: string;
    timestamp: string;
}

export interface ShippingRequest {
  id: string;
  // Project Info
  team: Team;
  otherTeamRequester?: string;
  otherTeamDepartment?: string;
  projectCode: string;
  projectName: string;
  // Pickup Info
  requesterName: string;
  requesterPhone: string;
  pickupDate: string;
  pickupTime: string; // "HH:MM SA/CH"
  pickupAddress: string;
  pickupContactName: string;
  pickupContactPhone: string;
  // Recipient Info
  recipientName: string;
  recipientPhone: string;
  deliveryDate: string;
  deliveryTime: string; // "HH:MM SA/CH"
  deliveryAddress: string;
  // Goods Info
  itemType: ItemType;
  itemTypeOtherDescription?: string;
  dimensions: { length?: string; width?: string; height?: string };
  weight?: string;
  photo?: string; // Store file name or base64 string
  packingRequired: 'yes' | 'no';
  packingInstructions?: string;
  noteType: NoteType;
  otherNoteDetail?: string;
  // Shipping Request
  shippingType: ShippingType;
  shippingTypeOther?: string;
  suggestedCarrier?: string;
  suggestedPrice?: string;
  // Metadata
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'deleted';
  history: RequestHistory[];
}

export interface UserPermission {
    id: string;
    email: string;
    name: string;
    role: 'Admin' | 'User';
    assignedTeam?: Team;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canExport: boolean;
    canGrant: boolean;
}