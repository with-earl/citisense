// Icon registry (design-audit §9.9). Import concepts from here, not glyphs from
// @phosphor-icons/react, so every concept has exactly one icon and one meaning.
// Style: Regular by default, Fill only for an "on" or selected state.
import {
  ArrowFatUp,
  ArrowSquareOut,
  ArrowsClockwise,
  BookmarkSimple,
  Bell,
  CalendarBlank,
  Camera,
  CaretDown,
  CaretLeft,
  CaretRight,
  ChartBar,
  ChatCircle,
  Check,
  CheckCircle,
  Clock,
  Compass,
  DotsThree,
  Flag,
  FunnelSimple,
  GearSix,
  HandHeart,
  HourglassMedium,
  House,
  ImageSquare,
  Info,
  Lightbulb,
  ListChecks,
  MagnifyingGlass,
  MapPin,
  MapTrifold,
  MegaphoneSimple,
  NavigationArrow,
  NotePencil,
  PaperPlaneTilt,
  Paperclip,
  PauseCircle,
  PencilSimple,
  Question,
  SealCheck,
  ShareFat,
  ShieldCheck,
  SignOut,
  Smiley,
  SortAscending,
  SpinnerGap,
  Star,
  Tag,
  Trash,
  UserCircle,
  Warning,
  WarningOctagon,
  X,
  XCircle,
} from '@phosphor-icons/react';

// Three sizes: inline with text, buttons and rows, navigation.
export const ICON_SIZE = { sm: 16, md: 20, lg: 24 };

// Navigation
export const IconFeed = House;
export const IconExplore = Compass;
export const IconTrack = ListChecks;
export const IconAlerts = Bell;
export const IconYou = UserCircle;
export const IconCityPerformance = ChartBar;
export const IconSettings = GearSix;
export const IconHelp = Question;

// Core actions
export const IconWrite = NotePencil;
export const IconEdit = PencilSimple;
export const IconRaise = ArrowFatUp;
export const IconDiscuss = ChatCircle;
export const IconReact = Smiley;
export const IconShare = ShareFat;
export const IconSave = BookmarkSimple;
export const IconFlag = Flag;
export const IconDelete = Trash;
export const IconSend = PaperPlaneTilt;
export const IconMore = DotsThree;

// System
export const IconClose = X;
export const IconBack = CaretLeft;
export const IconDisclosure = CaretRight;
export const IconDropdown = CaretDown;
export const IconSearch = MagnifyingGlass;
export const IconFilter = FunnelSimple;
export const IconSort = SortAscending;
export const IconExternal = ArrowSquareOut;
export const IconLogOut = SignOut;
export const IconLoading = SpinnerGap;

// Place and time
export const IconLocation = MapPin;
export const IconMyLocation = NavigationArrow;
export const IconMap = MapTrifold;
export const IconDate = CalendarBlank;
export const IconDue = Clock;

// Media
export const IconCamera = Camera;
export const IconGallery = ImageSquare;
export const IconAttach = Paperclip;

// Feedback type (neutral colour) and category
export const TypeIcon = {
  complaint: MegaphoneSimple,
  suggestion: Lightbulb,
  compliment: HandHeart,
};
export const IconCategory = Tag;

// Status (coloured only inside a status badge or track)
export const StatusIcon = {
  under_review: HourglassMedium,
  verified: SealCheck,
  in_progress: ArrowsClockwise,
  on_hold: PauseCircle,
  resolved: CheckCircle,
  dismissed: XCircle,
};

// Feedback messages (toasts, inline notices)
export const MessageIcon = {
  success: Check,
  info: Info,
  warning: Warning,
  error: WarningOctagon,
};

// Trust and ratings
export const IconOfficial = ShieldCheck;
export const IconRating = Star;
