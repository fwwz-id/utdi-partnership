import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

type FilterOnlyMineProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
};

export function FilterOnlyMine({
  checked,
  onChange,
  disabled,
  label,
}: FilterOnlyMineProps) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox
        id="only-mine"
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
      />
      <Label
        htmlFor="only-mine"
        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
      >
        {label}
      </Label>
    </div>
  );
}
