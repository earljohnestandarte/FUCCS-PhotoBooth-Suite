import { Button } from "./ui/button";
import { QUANTITY_LIMITS } from "../constants";
import { Minus, Plus } from "lucide-react";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function QuantitySelector({
  value,
  onChange,
  min = QUANTITY_LIMITS.min,
  max = QUANTITY_LIMITS.max,
}: QuantitySelectorProps) {
  const handleDecrement = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <Button
        size="lg"
        variant="outline"
        onClick={handleDecrement}
        disabled={value <= min}
        className="h-14 w-14 border-zinc-300 hover:bg-zinc-100 disabled:opacity-30"
      >
        <Minus className="w-5 h-5" />
      </Button>

      <div className="flex-1 h-14 bg-white border-2 border-zinc-300 rounded-lg flex items-center justify-center">
        <span className="text-teal-600">{value}</span>
      </div>

      <Button
        size="lg"
        variant="outline"
        onClick={handleIncrement}
        disabled={value >= max}
        className="h-14 w-14 border-zinc-300 hover:bg-zinc-100 disabled:opacity-30"
      >
        <Plus className="w-5 h-5" />
      </Button>
    </div>
  );
}