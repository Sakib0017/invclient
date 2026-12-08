import {
  AppWindow,
  BatteryCharging,
  Boxes,
  Copy,
  Cpu,
  HardDrive,
  Keyboard,
  Laptop,
  LifeBuoy,
  Monitor,
  Network,
  Printer,
  Projector,
  Router,
  ScanLine,
  Server,
  WifiOff,
} from 'lucide-react';
import { ASSET_CATEGORY_META, CATEGORY_META } from '../lib/constants';
import { classNames } from '../lib/utils';

const REQUEST_ICONS = {
  printer_servicing: Printer,
  cpu_servicing: Cpu,
  scanner_servicing: ScanLine,
  internet_issue: WifiOff,
  network_issue: Network,
  software_issue: AppWindow,
  hardware_failure: HardDrive,
  projector_issue: Projector,
  other: LifeBuoy,
};

const ASSET_ICONS = {
  desktop: Cpu,
  laptop: Laptop,
  printer: Printer,
  scanner: ScanLine,
  monitor: Monitor,
  ups: BatteryCharging,
  router: Router,
  switch: Network,
  projector: Projector,
  photocopier: Copy,
  server: Server,
  accessory: Keyboard,
  other: Boxes,
};

const SIZES = {
  sm: 'h-8 w-8 rounded-lg',
  md: 'h-10 w-10 rounded-xl',
  lg: 'h-12 w-12 rounded-xl',
};

const ICON_SIZES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

export default function CategoryIcon({ category, size = 'md', className = '' }) {
  const Icon = REQUEST_ICONS[category] || LifeBuoy;
  const meta = CATEGORY_META[category] || CATEGORY_META.other;
  return (
    <span
      className={classNames(
        'inline-flex shrink-0 items-center justify-center ring-1 ring-inset',
        meta.tone,
        SIZES[size] || SIZES.md,
        className
      )}
    >
      <Icon className={ICON_SIZES[size] || ICON_SIZES.md} />
    </span>
  );
}

export function AssetCategoryIcon({ category, size = 'md', className = '' }) {
  const Icon = ASSET_ICONS[category] || Boxes;
  const meta = ASSET_CATEGORY_META[category] || ASSET_CATEGORY_META.other;
  return (
    <span
      className={classNames(
        'inline-flex shrink-0 items-center justify-center ring-1 ring-inset',
        meta.tone,
        SIZES[size] || SIZES.md,
        className
      )}
    >
      <Icon className={ICON_SIZES[size] || ICON_SIZES.md} />
    </span>
  );
}
