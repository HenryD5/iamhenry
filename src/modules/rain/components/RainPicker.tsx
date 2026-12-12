import { LocateFixed, Map, MapPin } from "lucide-react";
import { DEPARTMENTS } from "../content/departments";
import messages from "../locales/es.json";
import type { EnabledDepartment } from "../types/rain.types";
import { UiSelect, type UiSelectItem } from "@/shared/components/ui/UiSelect";

interface RainPickerProps {
  department: EnabledDepartment;
  provinceId: string;
  message: string;
  onDepartmentChange: (departmentId: string) => void;
  onProvinceChange: (provinceId: string) => void;
  onLocateRequest: () => void;
}

const departmentItems: readonly UiSelectItem[] = DEPARTMENTS.map((item) => ({
  value: item.id,
  label: item.name,
  hint: item.isEnabled ? undefined : messages.picker.soon,
  isDisabled: !item.isEnabled,
}));

export function RainPicker({
  department,
  provinceId,
  message,
  onDepartmentChange,
  onProvinceChange,
  onLocateRequest,
}: RainPickerProps) {
  return (
    <div
      className="bg-surface sticky top-16 z-40 py-[.6rem] max-md:top-14"
      role="group"
      aria-label={messages.picker.label}
    >
      <div className="border-line bg-surface-raised shadow-soft flex flex-wrap items-center gap-2 rounded-md border p-[.45rem]">
        <UiSelect
          className="min-w-0 flex-[1_1_12rem]"
          label={messages.picker.department}
          icon={<Map className="text-primary-500 size-5" aria-hidden="true" />}
          items={departmentItems}
          value={department.id}
          onValueChange={onDepartmentChange}
        />
        <UiSelect
          className="min-w-0 flex-[1_1_12rem]"
          label={messages.picker.province}
          icon={
            <MapPin className="text-primary-500 size-5" aria-hidden="true" />
          }
          items={department.provinces.map((province) => ({
            value: province.id,
            label: province.name,
          }))}
          value={provinceId}
          onValueChange={onProvinceChange}
        />
        <button
          className="btn btn--md gap-[.45rem] whitespace-nowrap"
          type="button"
          onClick={onLocateRequest}
        >
          <LocateFixed className="size-5" aria-hidden="true" />
          {messages.picker.myLocation}
        </button>
        <p
          className="text-caption text-fg-muted m-0 basis-full px-2 empty:hidden"
          aria-live="polite"
        >
          {message}
        </p>
      </div>
    </div>
  );
}
