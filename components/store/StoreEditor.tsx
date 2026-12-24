"use client";

import {
  useState,
  type ReactNode,
  type FormEvent,
} from "react";

import { useRouter } from "next/navigation";

import {
  Store,
  Building2,
  MapPin,
  Phone,
  Truck,
  Clock3,
  Save,
  Eye,
  Pencil,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";

import type { BusinessCompany } from "../../lib/dashboard/getBusinessContext";

import {
  uploadCompanyImage,
  deleteCompanyImage,
  type UploadedCompanyImage,
} from "../../lib/storage/companyImages";

import ImageUploader, {
  useImagePreview,
} from "./ImageUploader";

import StorePreview, {
  type StoreProduct,
} from "./StorePreview";

// ============================================================
// TYPES
// ============================================================

type StoreEditorProps = {
  company: BusinessCompany;
  initialLogoUrl: string | null;
  initialCoverUrl: string | null;
  products: StoreProduct[];
};

const categories = [
  "Furniture & Interior",
  "Bakery & Confectionery",
  "Fashion & Tailoring",
  "Flowers & Gifts",
  "Construction & Renovation",
  "Printing & Advertising",
  "Handmade & Crafts",
  "Photography & Design",
  "Beauty & Personal Care",
  "Automotive Services",
  "Events & Decoration",
  "Technology & Electronics",
  "Other",
];

const inputClass =
  "w-full rounded-xl border border-white/[0.09] bg-[#0B0E18] px-4 py-3 text-[14px] text-white outline-none transition placeholder:text-slate-600 focus:border-violet-500/60 focus:ring-4 focus:ring-violet-500/[0.07] disabled:opacity-50";

const labelClass =
  "mb-2 block text-[13px] font-medium text-slate-300";

// ============================================================
// SECTION
// ============================================================

function Section({
  title,
  subtitle,
  icon: Icon,
  children,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[22px] border border-white/[0.065] bg-[#10131F] p-5 sm:p-7">
      <div className="mb-6 flex items-start gap-4 border-b border-white/[0.06] pb-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-500/15 bg-violet-500/10 text-violet-400">
          <Icon size={21} strokeWidth={1.8} />
        </div>

        <div>
          <h3 className="text-[17px] font-semibold tracking-[-0.4px] text-white">
            {title}
          </h3>

          <p className="mt-1 text-[13px] leading-5 text-slate-500">
            {subtitle}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}

// ============================================================
// FORM FIELD
// ============================================================

function Field({
  label,
  value,
  placeholder,
  onChange,
  type = "text",
  required = false,
  maxLength = 250,
}: {
  label: string;
  value: string | null;
  placeholder: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  maxLength?: number;
}) {
  return (
    <label className="block min-w-0">
      <span className={labelClass}>
        {label}

        {required && (
          <span className="ml-1 text-violet-400">
            *
          </span>
        )}
      </span>

      <input
        className={inputClass}
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        onChange={(event) =>
          onChange(event.target.value)
        }
      />
    </label>
  );
}

// ============================================================
// TOGGLE
// ============================================================

function Toggle({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-5 rounded-2xl border border-white/[0.06] bg-white/[0.015] p-4">
      <div>
        <p className="text-sm font-medium text-white">
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition ${
          checked ? "bg-violet-600" : "bg-slate-700"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

// ============================================================
// STORE EDITOR
// ============================================================

export default function StoreEditor({
  company,
  initialLogoUrl,
  initialCoverUrl,
  products,
}: StoreEditorProps) {
  const router = useRouter();

  const [tab, setTab] = useState<
    "edit" | "preview"
  >("edit");

  const [savedCompany, setSavedCompany] =
    useState(company);

  const [form, setForm] = useState(company);

  const [logoUrl, setLogoUrl] =
    useState(initialLogoUrl);

  const [coverUrl, setCoverUrl] =
    useState(initialCoverUrl);

  const [logoFile, setLogoFile] =
    useState<File | null>(null);

  const [coverFile, setCoverFile] =
    useState<File | null>(null);

  const [removeLogo, setRemoveLogo] =
    useState(false);

  const [removeCover, setRemoveCover] =
    useState(false);

  const [saving, setSaving] = useState(false);

  const [success, setSuccess] = useState("");

  const [error, setError] = useState("");

  const previewLogo = useImagePreview(
    logoFile,
    logoUrl,
    removeLogo
  );

  const previewCover = useImagePreview(
    coverFile,
    coverUrl,
    removeCover
  );

  const hasChanges =
    JSON.stringify(form) !==
      JSON.stringify(savedCompany) ||
    Boolean(logoFile) ||
    Boolean(coverFile) ||
    removeLogo ||
    removeCover;

  // ==========================================================
  // UPDATE FIELD
  // ==========================================================

  function updateField<K extends keyof BusinessCompany>(
    key: K,
    value: BusinessCompany[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setSuccess("");
    setError("");
  }

  // ==========================================================
  // RESET FORM
  // ==========================================================

  function resetForm() {
    setForm(savedCompany);

    setLogoFile(null);
    setCoverFile(null);

    setRemoveLogo(false);
    setRemoveCover(false);

    setError("");
    setSuccess("");
  }

  // ==========================================================
  // SAVE CHANGES
  // ==========================================================

  async function handleSave(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving) {
      return;
    }

    setError("");
    setSuccess("");

    if (form.name.trim().length < 2) {
      setError(
        "Company name must contain at least 2 characters."
      );

      return;
    }

    if (!form.category?.trim()) {
      setError(
        "Please select your business category."
      );

      return;
    }

    if (!form.city?.trim()) {
      setError("Please enter your city.");
      return;
    }

    if (!form.country?.trim()) {
      setError("Please enter your country.");
      return;
    }

    if (
      form.instagram &&
      !/^[a-zA-Z0-9._]+$/.test(
        form.instagram.trim().replace(/^@/, "")
      )
    ) {
      setError(
        "Enter your Instagram username, for example @yourbusiness."
      );

      return;
    }

    if (form.website?.trim()) {
      try {
        const raw = form.website.trim();

        const url = new URL(
          /^https?:\/\//i.test(raw)
            ? raw
            : `https://${raw}`
        );

        if (
          !["http:", "https:"].includes(
            url.protocol
          )
        ) {
          throw new Error();
        }
      } catch {
        setError(
          "Please enter a valid website address."
        );

        return;
      }
    }

    setSaving(true);

    const supabase = createClient();

    let uploadedLogo: UploadedCompanyImage | null =
      null;

    let uploadedCover: UploadedCompanyImage | null =
      null;

    let updateStarted = false;

    try {
      // ------------------------------------------------------
      // VERIFY AUTHENTICATION
      // ------------------------------------------------------

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (
        authError ||
        !user ||
        user.id !== company.owner_id
      ) {
        throw new Error(
          "Please sign in again to manage your store."
        );
      }

      // ------------------------------------------------------
      // UPLOAD LOGO
      // ------------------------------------------------------

      if (logoFile) {
        uploadedLogo = await uploadCompanyImage(
          supabase,
          company.id,
          "logo",
          logoFile
        );
      }

      // ------------------------------------------------------
      // UPLOAD COVER
      // ------------------------------------------------------

      if (coverFile) {
        uploadedCover = await uploadCompanyImage(
          supabase,
          company.id,
          "cover",
          coverFile
        );
      }

      const nextLogoPath = removeLogo
        ? null
        : uploadedLogo?.path ??
          savedCompany.logo_url;

      const nextCoverPath = removeCover
        ? null
        : uploadedCover?.path ??
          savedCompany.cover_url;

      // ------------------------------------------------------
      // PREPARE COMPANY UPDATE
      // ------------------------------------------------------

      const payload = {
        name: form.name.trim(),

        description: form.description.trim(),

        category: form.category.trim(),

        city: form.city.trim(),

        country: form.country.trim(),

        phone: form.phone?.trim() || null,

        email: form.email?.trim() || null,

        instagram:
          form.instagram
            ?.trim()
            .replace(/^@/, "") || null,

        website: form.website?.trim() || null,

        address: form.address?.trim() || null,

        whatsapp: form.whatsapp?.trim() || null,

        working_hours:
          form.working_hours?.trim() || null,

        delivery_available:
          form.delivery_available,

        delivery_description:
          form.delivery_description?.trim() ||
          null,

        pickup_available: form.pickup_available,

        accepts_custom_orders:
          form.accepts_custom_orders,

        logo_url: nextLogoPath,

        cover_url: nextCoverPath,

        store_setup_completed: true,
      };

      // ------------------------------------------------------
      // SAVE COMPANY
      // ------------------------------------------------------

      updateStarted = true;

      const { data, error: updateError } =
        await supabase
          .from("companies")
          .update(payload)
          .eq("id", company.id)
          .eq("owner_id", user.id)
          .select("id")
          .single();

      if (updateError || !data) {
        console.error(
          "OrderPilot store update:",
          updateError?.message
        );

        throw new Error(
          "Unable to confirm your changes. Refresh the page and try again."
        );
      }

      // ------------------------------------------------------
      // UPDATE LOCAL STATE
      // ------------------------------------------------------

      const updatedCompany: BusinessCompany = {
        ...savedCompany,
        ...payload,
      };

      setSavedCompany(updatedCompany);
      setForm(updatedCompany);

      if (uploadedLogo) {
        setLogoUrl(uploadedLogo.signedUrl);
      } else if (removeLogo) {
        setLogoUrl(null);
      }

      if (uploadedCover) {
        setCoverUrl(uploadedCover.signedUrl);
      } else if (removeCover) {
        setCoverUrl(null);
      }

      setLogoFile(null);
      setCoverFile(null);

      setRemoveLogo(false);
      setRemoveCover(false);

      setSuccess(
        "Your store has been updated successfully."
      );

      // ------------------------------------------------------
      // DELETE PREVIOUS IMAGES AFTER SUCCESSFUL SAVE
      // ------------------------------------------------------

      const cleanupTasks: Promise<void>[] = [];

      if (
        savedCompany.logo_url &&
        savedCompany.logo_url !== nextLogoPath
      ) {
        cleanupTasks.push(
          deleteCompanyImage(
            supabase,
            company.id,
            "logo",
            savedCompany.logo_url
          )
        );
      }

      if (
        savedCompany.cover_url &&
        savedCompany.cover_url !== nextCoverPath
      ) {
        cleanupTasks.push(
          deleteCompanyImage(
            supabase,
            company.id,
            "cover",
            savedCompany.cover_url
          )
        );
      }

      const cleanupResults =
        await Promise.allSettled(cleanupTasks);

      if (
        cleanupResults.some(
          (result) => result.status === "rejected"
        )
      ) {
        console.warn(
          "Some previous images could not be removed."
        );
      }

      router.refresh();

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      // Remove uploads only if the database update
      // was never attempted.

      if (!updateStarted) {
        const cleanupTasks: Promise<void>[] = [];

        if (uploadedLogo) {
          cleanupTasks.push(
            deleteCompanyImage(
              supabase,
              company.id,
              "logo",
              uploadedLogo.path
            )
          );
        }

        if (uploadedCover) {
          cleanupTasks.push(
            deleteCompanyImage(
              supabase,
              company.id,
              "cover",
              uploadedCover.path
            )
          );
        }

        await Promise.allSettled(cleanupTasks);
      }

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } finally {
      setSaving(false);
    }
  }

  // ==========================================================
  // INTERFACE
  // ==========================================================

  return (
    <div className="mx-auto max-w-[1250px] space-y-6">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet-400">
            <Store size={15} />

            BUSINESS MANAGEMENT
          </div>

          <h2 className="text-[30px] font-bold tracking-[-1px] text-white">
            My Store
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Customize your storefront and manage
            your business information.
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium ${
            form.is_published
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
              : "border-amber-500/20 bg-amber-500/10 text-amber-400"
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-current" />

          {form.is_published
            ? "Published"
            : "Not published"}
        </span>
      </div>

      {/* TABS */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-2xl border border-white/[0.07] bg-[#10131F] p-1.5">
          <button
            type="button"
            onClick={() => setTab("edit")}
            disabled={saving}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-medium transition sm:px-5 ${
              tab === "edit"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-950/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Pencil size={15} />
            Edit store
          </button>

          <button
            type="button"
            onClick={() => setTab("preview")}
            disabled={saving}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-medium transition sm:px-5 ${
              tab === "preview"
                ? "bg-violet-600 text-white shadow-lg shadow-violet-950/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Eye size={16} />
            Store preview
          </button>
        </div>

        {hasChanges && (
          <span className="flex items-center gap-2 text-xs text-amber-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Unsaved changes
          </span>
        )}
      </div>

      {/* SUCCESS MESSAGE */}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] p-4 text-sm text-emerald-300"
        >
          <CheckCircle2
            size={19}
            className="shrink-0"
          />

          {success}
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/[0.07] p-4 text-sm text-red-300"
        >
          <AlertCircle
            size={19}
            className="shrink-0"
          />

          {error}
        </div>
      )}

      {/* STORE PREVIEW */}

      {tab === "preview" && (
        <StorePreview
          company={form}
          logoUrl={previewLogo}
          coverUrl={previewCover}
          products={products}
        />
      )}

      {/* STORE EDITOR */}

      {tab === "edit" && (
        <form
          onSubmit={handleSave}
          className="space-y-6"
        >
          <fieldset
            disabled={saving}
            className="min-w-0 space-y-6"
          >
            {/* BRANDING */}

            <Section
              title="Brand identity"
              subtitle="Make your store recognizable to customers."
              icon={ImageIcon}
            >
              <div className="space-y-7">
                <ImageUploader
                  type="logo"
                  existingUrl={logoUrl}
                  selectedFile={logoFile}
                  removed={removeLogo}
                  disabled={saving}
                  onChange={(file) => {
                    setLogoFile(file);
                    setRemoveLogo(false);
                    setSuccess("");
                  }}
                  onRemove={() => {
                    setLogoFile(null);
                    setRemoveLogo(
                      Boolean(savedCompany.logo_url)
                    );
                    setSuccess("");
                  }}
                  onRestore={() => {
                    setLogoFile(null);
                    setRemoveLogo(false);
                  }}
                />

                <div className="h-px bg-white/[0.06]" />

                <ImageUploader
                  type="cover"
                  existingUrl={coverUrl}
                  selectedFile={coverFile}
                  removed={removeCover}
                  disabled={saving}
                  onChange={(file) => {
                    setCoverFile(file);
                    setRemoveCover(false);
                    setSuccess("");
                  }}
                  onRemove={() => {
                    setCoverFile(null);
                    setRemoveCover(
                      Boolean(savedCompany.cover_url)
                    );
                    setSuccess("");
                  }}
                  onRestore={() => {
                    setCoverFile(null);
                    setRemoveCover(false);
                  }}
                />
              </div>
            </Section>

            {/* BUSINESS INFORMATION */}

            <Section
              title="Business information"
              subtitle="Tell customers about your business."
              icon={Building2}
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field
                  label="Company name"
                  value={form.name}
                  placeholder="Your company name"
                  required
                  maxLength={120}
                  onChange={(value) =>
                    updateField("name", value)
                  }
                />

                <label className="block">
                  <span className={labelClass}>
                    Business category
                    <span className="ml-1 text-violet-400">
                      *
                    </span>
                  </span>

                  <select
                    value={form.category ?? ""}
                    required
                    onChange={(event) =>
                      updateField(
                        "category",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">
                      Select category
                    </option>

                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block md:col-span-2">
                  <span className={labelClass}>
                    Business description
                  </span>

                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      updateField(
                        "description",
                        event.target.value
                      )
                    }
                    placeholder="Tell customers what makes your business special..."
                    rows={5}
                    maxLength={2000}
                    className={`${inputClass} resize-y`}
                  />

                  <div className="mt-2 text-right text-xs text-slate-500">
                    {form.description.length} / 2000
                  </div>
                </label>
              </div>
            </Section>

            {/* LOCATION */}

            <Section
              title="Business location"
              subtitle="Help customers find your business."
              icon={MapPin}
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field
                  label="Country"
                  value={form.country}
                  placeholder="Kazakhstan"
                  maxLength={100}
                  required
                  onChange={(value) =>
                    updateField("country", value)
                  }
                />

                <Field
                  label="City"
                  value={form.city}
                  placeholder="Atyrau"
                  maxLength={100}
                  required
                  onChange={(value) =>
                    updateField("city", value)
                  }
                />

                <div className="md:col-span-2">
                  <Field
                    label="Business address"
                    value={form.address}
                    placeholder="Street, building, office"
                    maxLength={300}
                    onChange={(value) =>
                      updateField("address", value)
                    }
                  />
                </div>
              </div>
            </Section>

            {/* CONTACTS */}

            <Section
              title="Contact information"
              subtitle="Choose how customers can reach your business."
              icon={Phone}
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field
                  label="Business phone"
                  value={form.phone}
                  placeholder="+7 (___) ___-__-__"
                  type="tel"
                  maxLength={30}
                  onChange={(value) =>
                    updateField("phone", value)
                  }
                />

                <Field
                  label="WhatsApp"
                  value={form.whatsapp}
                  placeholder="+7 (___) ___-__-__"
                  type="tel"
                  maxLength={30}
                  onChange={(value) =>
                    updateField("whatsapp", value)
                  }
                />

                <Field
                  label="Business email"
                  value={form.email}
                  placeholder="contact@company.com"
                  type="email"
                  onChange={(value) =>
                    updateField("email", value)
                  }
                />

                <Field
                  label="Instagram"
                  value={form.instagram}
                  placeholder="@yourbusiness"
                  maxLength={100}
                  onChange={(value) =>
                    updateField("instagram", value)
                  }
                />

                <div className="md:col-span-2">
                  <Field
                    label="Website"
                    value={form.website}
                    placeholder="https://yourcompany.com"
                    onChange={(value) =>
                      updateField("website", value)
                    }
                  />
                </div>
              </div>
            </Section>

            {/* WORKING HOURS */}

            <Section
              title="Working hours"
              subtitle="Let customers know when you are available."
              icon={Clock3}
            >
              <label className="block">
                <span className={labelClass}>
                  Business schedule
                </span>

                <textarea
                  rows={4}
                  maxLength={500}
                  value={form.working_hours ?? ""}
                  placeholder={
                    "Monday – Friday: 09:00 – 18:00\nSaturday: 10:00 – 16:00\nSunday: Closed"
                  }
                  className={`${inputClass} resize-y`}
                  onChange={(event) =>
                    updateField(
                      "working_hours",
                      event.target.value
                    )
                  }
                />
              </label>
            </Section>

            {/* DELIVERY */}

            <Section
              title="Orders & fulfillment"
              subtitle="Set up your delivery and order preferences."
              icon={Truck}
            >
              <div className="space-y-4">
                <Toggle
                  title="Accept custom orders"
                  description="Allow customers to request personalized products."
                  checked={
                    form.accepts_custom_orders
                  }
                  onChange={(value) =>
                    updateField(
                      "accepts_custom_orders",
                      value
                    )
                  }
                />

                <Toggle
                  title="Delivery available"
                  description="Offer delivery to your customers."
                  checked={form.delivery_available}
                  onChange={(value) =>
                    updateField(
                      "delivery_available",
                      value
                    )
                  }
                />

                {form.delivery_available && (
                  <label className="block">
                    <span className={labelClass}>
                      Delivery information
                    </span>

                    <textarea
                      value={
                        form.delivery_description ??
                        ""
                      }
                      rows={4}
                      maxLength={1000}
                      placeholder="Delivery areas, pricing and conditions..."
                      className={`${inputClass} resize-y`}
                      onChange={(event) =>
                        updateField(
                          "delivery_description",
                          event.target.value
                        )
                      }
                    />
                  </label>
                )}

                <Toggle
                  title="Store pickup"
                  description="Allow customers to collect their orders."
                  checked={form.pickup_available}
                  onChange={(value) =>
                    updateField(
                      "pickup_available",
                      value
                    )
                  }
                />
              </div>
            </Section>
          </fieldset>

          {/* SAVE BAR */}

          <div className="sticky bottom-3 z-20 flex flex-col justify-between gap-4 rounded-[20px] border border-white/[0.09] bg-[#111421]/95 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl sm:flex-row sm:items-center">
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-white">
                {saving
                  ? "Saving your store..."
                  : hasChanges
                    ? "You have unsaved changes"
                    : "Store settings"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Changes will be saved to your account.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving || !hasChanges}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/[0.09] px-4 text-[13px] font-medium text-slate-300 transition hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
              >
                <RotateCcw size={15} />

                Discard
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 text-[13px] font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
              >
                {saving ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={17} />
                )}

                {saving
                  ? "Saving..."
                  : "Save changes"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}