export type UserRole = 'USER' | 'CONTENT_MANAGER' | 'ADMIN';
export type PublicationStatus = 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED';
export type MediaType = 'IMAGE' | 'MODEL_3D' | 'PANORAMA_360' | 'INDOOR_TOUR' | 'AUDIO';
export type LandmarkCategory =
  | 'HISTORIC_GATE'
  | 'HERITAGE_HOUSE'
  | 'MOSQUE'
  | 'FORTRESS'
  | 'OLD_CITY'
  | 'MOUNTAIN_VILLAGE'
  | 'MARKET'
  | 'MUSEUM';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt?: string;
}

export interface Governorate {
  id: string;
  slug: string;
  nameAr: string;
  nameEn?: string;
  description: string;
  imageUrl?: string;
  _count?: { landmarks: number };
  landmarks?: Landmark[];
}

export interface HeritageFact {
  id: string;
  landmarkId: string;
  title: string;
  content: string;
  approximateDate?: string | null;
  isVerified: boolean;
  sourceName: string;
  sourceUrl?: string | null;
}

export interface MediaAsset {
  id: string;
  landmarkId: string;
  type: MediaType;
  title: string;
  fileUrl: string;
  mimeType?: string | null;
  license: string;
  authorCredit?: string | null;
  isAuthorized: boolean;
  qualityLevel?: string | null;
  sceneOrder?: number | null;
  description?: string | null;
}

export interface ModelHotspot {
  id: string;
  landmarkId: string;
  title: string;
  description: string;
  sourceName: string;
  posX: number;
  posY: number;
  posZ: number;
}

export interface AvailableExperience {
  hasPhotos: boolean;
  has3D: boolean;
  hasPanorama360: boolean;
  hasIndoorTour: boolean;
  hasAudio: boolean;
}

export interface Landmark {
  id: string;
  slug: string;
  governorateId: string;
  nameAr: string;
  nameEn?: string | null;
  category: LandmarkCategory;
  district?: string | null;
  summary: string;
  description: string;
  locationDescription: string;
  latitude?: number | null;
  longitude?: number | null;
  mapSource?: string | null;
  historicalPeriod?: string | null;
  constructionYear?: string | null;
  isDateVerified: boolean;
  coverImageUrl?: string | null;
  hasIndoorTour: boolean;
  indoorTourAuthorized: boolean;
  status: PublicationStatus;
  rejectionReason?: string | null;
  governorate?: Governorate;
  facts?: HeritageFact[];
  mediaAssets?: MediaAsset[];
  hotspots?: ModelHotspot[];
  availableExperience?: AvailableExperience;
  _count?: { facts: number; hotspots: number; mediaAssets: number; favorites: number };
}

export interface ReportItem {
  id: string;
  landmarkId: string;
  type: string;
  description: string;
  status: string;
  resolution?: string | null;
  createdAt: string;
  landmark?: { id: string; nameAr: string; slug: string };
  reporter?: { id: string; fullName: string; email: string } | null;
}

export interface AuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: string | null;
  createdAt: string;
  actor?: { fullName: string; email?: string; role: string } | null;
}

export const CATEGORY_LABELS: Record<LandmarkCategory, string> = {
  HISTORIC_GATE: 'بوابة تاريخية',
  HERITAGE_HOUSE: 'بيت تراثي',
  MOSQUE: 'مسجد تاريخي',
  FORTRESS: 'حصن / قلعة',
  OLD_CITY: 'مدينة تاريخية',
  MOUNTAIN_VILLAGE: 'قرية جبلية',
  MARKET: 'سوق تراثي',
  MUSEUM: 'متحف',
};

export const STATUS_LABELS: Record<PublicationStatus, string> = {
  DRAFT: 'مسودة',
  PENDING_REVIEW: 'قيد المراجعة',
  PUBLISHED: 'منشور',
  REJECTED: 'مرفوض',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  USER: 'مستخدم مسجل',
  CONTENT_MANAGER: 'مسؤول محتوى',
  ADMIN: 'مدير النظام',
};
