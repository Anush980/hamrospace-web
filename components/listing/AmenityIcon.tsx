import {
  ArrowUpDown, CheckCircle2, Dumbbell, Droplets, Fan, Flame, PawPrint, Shield, Snowflake, Sofa, Trees, Tv,
  Utensils, WashingMachine, Wifi, Car, Zap, Sun,
} from 'lucide-react';

const MAP: Array<[RegExp, typeof Wifi]> = [
  [/wi-?fi|internet/i, Wifi],
  [/park|garage/i, Car],
  [/water/i, Droplets],
  [/secur|cctv|guard/i, Shield],
  [/kitchen/i, Utensils],
  [/balcon|terrace|roof/i, Sun],
  [/\bac\b|air.?con|cool/i, Snowflake],
  [/heat|geyser|hot/i, Flame],
  [/\btv\b|television|cable/i, Tv],
  [/laundry|washing/i, WashingMachine],
  [/lift|elevator/i, ArrowUpDown],
  [/furnish/i, Sofa],
  [/pet/i, PawPrint],
  [/gym|fitness/i, Dumbbell],
  [/garden|lawn/i, Trees],
  [/power|backup|inverter|generator/i, Zap],
  [/fan/i, Fan],
];

export function AmenityIcon({ name, className }: { name: string; className?: string }) {
  const Icon = MAP.find(([re]) => re.test(name))?.[1] ?? CheckCircle2;
  return <Icon className={className ?? 'h-5 w-5'} aria-hidden />;
}
