export type AspectRatio = '9:16' | '16:9' | '1:1' | '4:5' | '4:3';

export const ASPECT_RATIOS: { value: AspectRatio; label: string; width: number; height: number }[] = [
  { value: '9:16', label: '9:16 (Reels / Shorts)', width: 1080, height: 1920 },
  { value: '16:9', label: '16:9 (YouTube / Widescreen)', width: 1920, height: 1080 },
  { value: '1:1', label: '1:1 (Square)', width: 1080, height: 1080 },
  { value: '4:5', label: '4:5 (Instagram Portrait)', width: 1080, height: 1350 },
  { value: '4:3', label: '4:3 (Classic)', width: 1440, height: 1080 },
];

export const PROJECT_CATEGORIES = [
  'Lifestyle',
  'Entertainment',
  'Education',
  'Business',
  'Gaming',
  'Travel',
  'Food',
  'Fashion',
  'Cinematic',
  'Personal vlogs',
  'General content',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export type FilterPreset =
  | 'none'
  | 'cinematic'
  | 'vibrant'
  | 'moody'
  | 'vintage'
  | 'bw'
  | 'warm'
  | 'cool';

export type TransitionType = 'cut' | 'fade' | 'dissolve' | 'slide' | 'zoom';

export type TextAnimation = 'none' | 'fade-in' | 'slide-up' | 'pop' | 'typewriter';

export interface VideoClip {
  id: string;
  mediaAssetId: string;
  name: string;
  sourceUrl: string;
  thumbnailUrl?: string;
  startTime: number; // timeline start in seconds
  duration: number; // visible duration in seconds
  trimStart: number; // source trim start in seconds
  trimEnd: number; // source trim end in seconds
  sourceDuration: number;
  volume: number; // 0 to 1
  muted: boolean;
  speed: number; // 0.25 to 4
  brightness: number; // -100 to 100 (0 default)
  contrast: number; // -100 to 100 (0 default)
  saturation: number; // -100 to 100 (0 default)
  filter: FilterPreset;
  rotation: 0 | 90 | 180 | 270;
  scale: number; // 0.5 to 2
  cropX: number; // -50 to 50
  cropY: number; // -50 to 50
  transitionIn: TransitionType;
  transitionDuration: number; // seconds
}

export interface AudioClip {
  id: string;
  mediaAssetId?: string;
  name: string;
  sourceUrl: string;
  startTime: number;
  duration: number;
  trimStart: number;
  sourceDuration: number;
  volume: number; // 0 to 1
  muted: boolean;
  isBackgroundMusic?: boolean;
}

export interface TextOverlay {
  id: string;
  text: string;
  startTime: number;
  duration: number;
  fontFamily: string;
  fontSize: number;
  color: string;
  backgroundColor: string;
  align: 'left' | 'center' | 'right';
  bold: boolean;
  italic: boolean;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  opacity: number; // 0..1
  animation: TextAnimation;
  shadow: boolean;
}

export interface SubtitleItem {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  color: string;
  backgroundColor: string;
  fontSize: number;
  position: 'bottom' | 'middle' | 'top';
}

export interface ProjectData {
  videoClips: VideoClip[];
  audioClips: AudioClip[];
  textOverlays: TextOverlay[];
  subtitles: SubtitleItem[];
  backgroundColor: string;
}

export interface UserDTO {
  id: string;
  fullName: string;
  email: string;
  role: 'user' | 'admin';
  emailVerified: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'Order Submitted'
  | 'Awaiting Confirmation'
  | 'Editing in Progress'
  | 'Review Required'
  | 'Completed';

export type PaymentStatus = 'Pending' | 'Paid' | 'Confirmed';

export interface OrderFileDTO {
  id: string;
  orderId: string;
  userId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storageKey: string;
  storageProvider: string;
  createdAt: string;
}

export interface EditingOrderDTO {
  id: string;
  userId: string;
  planId: string | null;
  planName: string;
  planPrice: number;
  videoCategory: string;
  projectTitle: string;
  projectDescription: string | null;
  editingInstructions: string;
  referenceLinks: string | null;
  additionalRequirements: string | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  files: OrderFileDTO[];
  createdAt: string;
  updatedAt: string;
  customer?: {
    fullName: string;
    email: string;
  };
}

export interface ProjectDTO {
  id: string;
  userId: string;
  projectName: string;
  category: string | null;
  aspectRatio: AspectRatio;
  projectData: ProjectData;
  thumbnailUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetDTO {
  id: string;
  projectId: string;
  userId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  durationSeconds: number | null;
  storageKey: string | null;
  url: string;
  createdAt: string;
}

export interface ExportJobDTO {
  id: string;
  projectId: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  resolution: '720p' | '1080p';
  frameRate: number;
  outputFormat: 'mp4';
  outputStorageKey: string | null;
  downloadUrl: string | null;
  errorMessage: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface PricingPlanDTO {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  billingPeriod: string;
  features: string[];
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContactEnquiryDTO {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  createdAt: string;
}

export interface NotificationDTO {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SampleWorkDTO {
  id: string;
  title: string;
  description: string | null;
  category: string;
  fileType: string;
  videoUrl: string;
  createdAt: string;
}

export interface CustomerReviewDTO {
  id: string;
  customerName: string;
  serviceCategory: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export const BUSINESS_CONTACT = {
  brandName: 'jashu__editz',
  tagline: 'Create. Edit. Express.',
  phone: '9866198903',
  phoneFormatted: '+91 9866198903',
  telHref: 'tel:+919866198903',
  whatsappHref: 'https://wa.me/919866198903',
  instagramUrl: 'https://www.instagram.com/jashu_edi.tz?lqvp=MWJycWpkZWtyNHpxYw==',
  instagramHandle: '@jashu_edi.tz',
  supportEmail: 'support@jashueditz.com',
} as const;
