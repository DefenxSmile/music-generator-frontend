import { notFound } from "next/navigation";
import { PaletteLab } from "@/components/lab/palette-lab";

export default function LabPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <PaletteLab />;
}
