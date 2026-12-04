// Icon registry (design-audit §9.9). Import concepts from here, not glyphs from
// @phosphor-icons/react, so every concept has exactly one icon and one meaning.
// Style: Regular by default, Fill only for an "on" or selected state.
import {
  ArrowFatUp,
  ArrowSquareOut,
  LinkSimple,
  ArrowsClockwise,
  At,
  Bell,
  BookmarkSimple,
  Buildings,
  CalendarBlank,
  Camera,
  CaretDown,
  CaretLeft,
  CaretRight,
  ChartBar,
  ChatCircle,
  Check,
  CheckCircle,
  ClipboardText,
  Clock,
  ClockCounterClockwise,
  Compass,
  DotsThree,
  EnvelopeSimple,
  Eye,
  EyeSlash,
  FileDashed,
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
  LockKey,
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
  Play,
  Prohibit,
  Question,
  Rows,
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
  TrendUp,
  UserCircle,
  UserCircleCheck,
  UserCircleMinus,
  UserCirclePlus,
  Users,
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
export const IconLink = LinkSimple;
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
export const IconComplaint = MegaphoneSimple;
export const IconSuggestion = Lightbulb;
export const IconCompliment = HandHeart;
export const TypeIcon = { complaint: IconComplaint, suggestion: IconSuggestion, compliment: IconCompliment };
export const IconCategory = Tag;

// Status (coloured only inside a status badge or track)
export const IconUnderReview = HourglassMedium;
export const IconVerified = SealCheck;
export const IconInProgress = ArrowsClockwise;
export const IconOnHold = PauseCircle;
export const IconResolved = CheckCircle;
export const IconDismissed = XCircle;
export const StatusIcon = {
  under_review: IconUnderReview,
  verified: IconVerified,
  in_progress: IconInProgress,
  on_hold: IconOnHold,
  resolved: IconResolved,
  dismissed: IconDismissed,
};

// Feedback messages (toasts, inline notices)
export const IconSuccess = Check;
export const IconInfo = Info;
export const IconWarning = Warning;
export const IconError = WarningOctagon;
export const MessageIcon = { success: IconSuccess, info: IconInfo, warning: IconWarning, error: IconError };

// Trust and ratings
export const IconOfficial = ShieldCheck;
export const IconRating = Star;

// Accounts and people
export const IconEmail = EnvelopeSimple;
export const IconUsername = At;
export const IconPassword = LockKey;
export const IconShowPassword = Eye;
export const IconHidePassword = EyeSlash;
export const IconPeople = Users;
export const IconFollow = UserCirclePlus;
export const IconFollowing = UserCircleCheck;
export const IconUnfollow = UserCircleMinus;
export const IconBlock = Prohibit;
export const IconOffice = Buildings;

// Content and history
export const IconDrafts = FileDashed;
export const IconTimeline = Rows;
export const IconHistory = ClockCounterClockwise;
export const IconGuide = ClipboardText;
export const IconTrending = TrendUp;
export const IconPlay = Play;
