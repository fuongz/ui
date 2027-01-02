"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
];

function FruitItems() {
  return fruits.map(({ value, label }) => (
    <SelectItem key={value} value={value}>
      {label}
    </SelectItem>
  ));
}

export function FruitSelect() {
  return (
    <Select items={fruits}>
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        <FruitItems />
      </SelectContent>
    </Select>
  );
}
