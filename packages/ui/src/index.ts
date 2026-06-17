/**
 * @payezy/ui — Public API
 *
 * Everything exported here is available to consumers via:
 *   import { Button, StatusBadge, DonutChart } from '@payezy/ui'
 *
 * Internal folder structure is an implementation detail — never import
 * from @payezy/ui/src/primitives/Button directly.
 */

// ── Utilities ────────────────────────────────────────────────────────────────
export { cn } from './lib/utils';
export { SELECT_NONE, toSelectValue, fromSelectValue } from './lib/select-utils';
export type { SelectNone } from './lib/select-utils';
export { idToHslColor } from './lib/idColor';

// ── Primitives (base UI building blocks) ─────────────────────────────────────
export { Avatar, AvatarImage, AvatarFallback } from './primitives/avatar';
export { Badge, badgeVariants } from './primitives/badge';
export { Separator } from './primitives/separator';
export { Button, buttonVariants } from './primitives/Button';
export type { ButtonProps } from './primitives/Button';

export { Input } from './primitives/input';

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from './primitives/select';

export { Label } from './primitives/label';
export { Progress } from './primitives/progress';
export { Switch } from './primitives/switch';
export { Textarea } from './primitives/textarea';

// ── Composed (multi-primitive PayEzy components) ─────────────────────────────
export { StatusBadge } from './composed/StatusBadge';
export { DatePicker } from './composed/DatePicker';
export type { DatePickerProps } from './composed/DatePicker';
export { TimePicker } from './composed/TimePicker';
export type { TimePickerProps } from './composed/TimePicker';
export { Combobox } from './composed/Combobox';
export type { ComboboxProps } from './composed/Combobox';

// ── Popover ───────────────────────────────────────────────────────────────────
export {
  Popover,
  PopoverTrigger,
  PopoverPortal,
  PopoverClose,
  PopoverAnchor,
  PopoverContent,
} from './primitives/popover';

// ── Command ───────────────────────────────────────────────────────────────────
export { Command, CommandInput, CommandList, CommandItem } from './primitives/command';

// ── Card ─────────────────────────────────────────────────────────────────────
export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
} from './primitives/card';

// ── Tabs ─────────────────────────────────────────────────────────────────────
export { Tabs, TabsList, TabsTrigger, TabsContent } from './primitives/tabs';

// ── Dropdown Menu ─────────────────────────────────────────────────────────────
export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from './primitives/dropdown-menu';

// ── Tooltip ───────────────────────────────────────────────────────────────────
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from './primitives/tooltip';

// ── Charts ───────────────────────────────────────────────────────────────────
export { DonutChart } from './charts/DonutChart';
export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
} from './primitives/chart';
export type { ChartConfig } from './primitives/chart';
