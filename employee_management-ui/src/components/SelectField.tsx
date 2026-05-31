interface SelectFieldProps {
  label: string;
  name: string;
  value: string | undefined;
  options: string[];
  onChange: (name: string, value: string) => void;
  placeholder?: string;
  allowCustom?: boolean; // Cho phép nhập tay nếu không có trong danh sách
  iconSrc?: string; // Optional icon image URL to show next to label
}

/**
 * Reusable select/dropdown field component.
 * If allowCustom=true, renders a combobox-style combo with a fallback input.
 */
export default function SelectField({
  label,
  name,
  value,
  options,
  onChange,
  placeholder = "-- Chọn --",
  allowCustom = false,
  iconSrc,
}: SelectFieldProps) {
  // Check if current value is in options list
  const isCustomValue = value && !options.includes(value);

  if (allowCustom && isCustomValue) {
    // Show input for custom values that don't match any option
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={value ?? ""}
            onChange={(e) => onChange(name, e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={() => onChange(name, "")}
            title="Chọn từ danh sách"
            className="px-2 py-2 text-xs text-blue-600 hover:bg-blue-50 border border-blue-200 rounded-lg"
          >
            ↩
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-2">
        {iconSrc && (
          <img src={iconSrc} alt="" className="w-4 h-4 object-contain flex-shrink-0" />
        )}
        {label}
      </label>
      <select
        name={name}
        value={value ?? ""}
        onChange={(e) => onChange(name, e.target.value)}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20fill%3D%22%236B7280%22%20fill-rule%3D%22evenodd%22%20d%3D%22M5.22%208.22a.75.75%200%200%201%201.06%200L10%2011.94l3.72-3.72a.75.75%200%201%201%201.06%201.06l-4.25%204.25a.75.75%200%200%201-1.06%200L5.22%209.28a.75.75%200%200%201%200-1.06z%22%20clip-rule%3D%22evenodd%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_0.5rem_center] bg-[length:1.25rem] pr-8"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
