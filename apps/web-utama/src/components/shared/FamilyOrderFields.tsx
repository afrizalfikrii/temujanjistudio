import {
  CHILD_ORDER_OPTIONS,
  GENDER_OPTIONS,
  buildChildOrderLabel,
  type ChildOrderKey,
  type CoupleGender,
  type FamilyInfoContent,
} from "@temu-janji/shared";

interface FamilyOrderFieldsProps {
  value: FamilyInfoContent;
  onChange: (next: FamilyInfoContent) => void;
  brideParentsPreview?: string;
  groomParentsPreview?: string;
  showInstagram?: boolean;
  disabled?: boolean;
}

interface SideSelectorProps {
  idPrefix: string;
  title: string;
  gender: CoupleGender;
  order: ChildOrderKey | "";
  customText: string;
  instagram: string;
  parentsPreview: string;
  defaultGender: CoupleGender;
  defaultFallbackText: string;
  showInstagram: boolean;
  disabled: boolean;
  onGenderChange: (gender: CoupleGender) => void;
  onOrderChange: (order: ChildOrderKey | "") => void;
  onCustomTextChange: (text: string) => void;
  onInstagramChange: (ig: string) => void;
}

function SideFamilySelector({
  idPrefix,
  title,
  gender,
  order,
  customText,
  instagram,
  parentsPreview,
  defaultFallbackText,
  showInstagram,
  disabled,
  onGenderChange,
  onOrderChange,
  onCustomTextChange,
  onInstagramChange,
}: SideSelectorProps) {
  const generatedLabel = order
    ? buildChildOrderLabel(gender, order, customText)
    : null;
  const previewOrderText =
    generatedLabel !== null ? generatedLabel : defaultFallbackText;

  return (
    <div className="space-y-4 border border-[#e9e0d5] bg-[#f8f6f1] p-4 sm:p-5">
      <p className="border-b border-[#e9e0d5] pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#40362f]">
        {title}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-gender`}
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Jenis Kelamin
          </label>
          <select
            id={`${idPrefix}-gender`}
            disabled={disabled}
            value={gender}
            onChange={(e) => onGenderChange(e.target.value as CoupleGender)}
            className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3 py-2 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60 sm:text-sm"
          >
            {GENDER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-child-order`}
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Urutan Anak dalam Keluarga
          </label>
          <select
            id={`${idPrefix}-child-order`}
            disabled={disabled}
            value={order}
            onChange={(e) =>
              onOrderChange(e.target.value as ChildOrderKey | "")
            }
            className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3 py-2 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60 sm:text-sm"
          >
            <option value="">Default ({defaultFallbackText})</option>
            {CHILD_ORDER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {order === "custom" && (
        <div>
          <label
            htmlFor={`${idPrefix}-custom-order`}
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Tulis Keterangan Urutan Anak Sendiri
          </label>
          <input
            id={`${idPrefix}-custom-order`}
            type="text"
            disabled={disabled}
            value={customText}
            onChange={(e) => onCustomTextChange(e.target.value)}
            placeholder="Contoh: Putri pambarep dari"
            className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60 sm:text-sm"
          />
        </div>
      )}

      {showInstagram && (
        <div>
          <label
            htmlFor={`${idPrefix}-instagram`}
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]"
          >
            Instagram (Opsional)
          </label>
          <input
            id={`${idPrefix}-instagram`}
            type="text"
            disabled={disabled}
            value={instagram}
            onChange={(e) => onInstagramChange(e.target.value)}
            placeholder="Contoh: @namamempelai"
            className="mt-1.5 min-h-[44px] w-full border border-[#40362f]/20 bg-[#f8f6f1] px-3.5 py-2 text-base text-[#28231f] focus:border-[#40362f] focus:outline-none disabled:opacity-60 sm:text-sm"
          />
        </div>
      )}

      <div className="border border-[#e9e0d5] bg-[#f1ede5]/70 px-3.5 py-2.5 text-xs text-[#5c5249]">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8e8175]">
          Preview Teks di Undangan
        </span>
        <p className="mt-1 text-[#28231f]">
          {previewOrderText ? (
            <>
              <span>{previewOrderText}</span>{" "}
              <strong>{parentsPreview}</strong>
            </>
          ) : order === "hidden" ? (
            <>
              <em className="text-[#8e8175]">(Urutan anak disembunyikan)</em>{" "}
              <strong>{parentsPreview}</strong>
            </>
          ) : (
            <strong>{parentsPreview}</strong>
          )}
        </p>
      </div>
    </div>
  );
}

export function FamilyOrderFields({
  value,
  onChange,
  brideParentsPreview = "Bapak ... & Ibu ...",
  groomParentsPreview = "Bapak ... & Ibu ...",
  showInstagram = true,
  disabled = false,
}: FamilyOrderFieldsProps) {
  const brideGender: CoupleGender = value.bride_gender ?? "female";
  const groomGender: CoupleGender = value.groom_gender ?? "male";
  const brideOrder = value.bride_child_order ?? "";
  const groomOrder = value.groom_child_order ?? "";

  const updateSide = (
    side: "bride" | "groom",
    patch: Partial<{
      gender: CoupleGender;
      order: ChildOrderKey | "";
      customText: string;
      instagram: string;
    }>,
  ) => {
    const next: FamilyInfoContent = { ...value };
    if (side === "bride") {
      const nextGender = patch.gender ?? brideGender;
      const nextOrder =
        patch.order !== undefined ? patch.order : brideOrder;
      const nextCustom =
        patch.customText !== undefined
          ? patch.customText
          : value.bride_child_order_custom ?? "";

      next.bride_gender = nextGender;
      if (nextOrder) {
        next.bride_child_order = nextOrder;
        next.bride_child_order_text =
          buildChildOrderLabel(nextGender, nextOrder, nextCustom) ?? "";
      } else {
        delete next.bride_child_order;
        delete next.bride_child_order_text;
      }
      if (nextOrder === "custom") {
        next.bride_child_order_custom = nextCustom;
      } else {
        delete next.bride_child_order_custom;
      }
      if (patch.instagram !== undefined) {
        if (patch.instagram.trim()) {
          next.bride_instagram = patch.instagram;
        } else {
          delete next.bride_instagram;
        }
      }
    } else {
      const nextGender = patch.gender ?? groomGender;
      const nextOrder =
        patch.order !== undefined ? patch.order : groomOrder;
      const nextCustom =
        patch.customText !== undefined
          ? patch.customText
          : value.groom_child_order_custom ?? "";

      next.groom_gender = nextGender;
      if (nextOrder) {
        next.groom_child_order = nextOrder;
        next.groom_child_order_text =
          buildChildOrderLabel(nextGender, nextOrder, nextCustom) ?? "";
      } else {
        delete next.groom_child_order;
        delete next.groom_child_order_text;
      }
      if (nextOrder === "custom") {
        next.groom_child_order_custom = nextCustom;
      } else {
        delete next.groom_child_order_custom;
      }
      if (patch.instagram !== undefined) {
        if (patch.instagram.trim()) {
          next.groom_instagram = patch.instagram;
        } else {
          delete next.groom_instagram;
        }
      }
    }
    onChange(next);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <SideFamilySelector
        idPrefix="family-bride"
        title="Urutan Keluarga Mempelai Wanita"
        gender={brideGender}
        order={brideOrder}
        customText={value.bride_child_order_custom ?? ""}
        instagram={value.bride_instagram ?? ""}
        parentsPreview={brideParentsPreview}
        defaultGender="female"
        defaultFallbackText="Putri dari"
        showInstagram={showInstagram}
        disabled={disabled}
        onGenderChange={(g) => updateSide("bride", { gender: g })}
        onOrderChange={(o) => updateSide("bride", { order: o })}
        onCustomTextChange={(t) => updateSide("bride", { customText: t })}
        onInstagramChange={(ig) => updateSide("bride", { instagram: ig })}
      />

      <SideFamilySelector
        idPrefix="family-groom"
        title="Urutan Keluarga Mempelai Pria"
        gender={groomGender}
        order={groomOrder}
        customText={value.groom_child_order_custom ?? ""}
        instagram={value.groom_instagram ?? ""}
        parentsPreview={groomParentsPreview}
        defaultGender="male"
        defaultFallbackText="Putra dari"
        showInstagram={showInstagram}
        disabled={disabled}
        onGenderChange={(g) => updateSide("groom", { gender: g })}
        onOrderChange={(o) => updateSide("groom", { order: o })}
        onCustomTextChange={(t) => updateSide("groom", { customText: t })}
        onInstagramChange={(ig) => updateSide("groom", { instagram: ig })}
      />
    </div>
  );
}
