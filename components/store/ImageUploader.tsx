"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import Image from "next/image";

import {
  AlertCircle,
  Building2,
  Camera,
  CheckCircle2,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";

import {
  ACCEPTED_IMAGE_TYPES,
  COMPANY_IMAGE_CONFIG,
  checkImageContent,
  formatImageSize,
  validateCompanyImage,
  type CompanyImageType,
} from "../../lib/storage/companyImages";

// ============================================================
// ORDERPILOT — IMAGE UPLOADER
// ============================================================

type ImageUploaderProps = {
  type: CompanyImageType;

  existingUrl: string | null;

  selectedFile: File | null;

  removed: boolean;

  onChange: (file: File) => void;

  onRemove: () => void;

  onRestore?: () => void;

  disabled?: boolean;
};

// ============================================================
// LOCAL IMAGE PREVIEW
// ============================================================

export function useImagePreview(
  file: File | null,
  existingUrl: string | null,
  removed: boolean
) {
  const [preview, setPreview] = useState<{
    file: File;
    url: string;
  } | null>(null);

  useEffect(() => {
    if (!file) {
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    setPreview({
      file,
      url: objectUrl,
    });

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  if (removed) {
    return null;
  }

  if (file) {
    return preview?.file === file
      ? preview.url
      : null;
  }

  return existingUrl;
}

// ============================================================
// IMAGE UPLOADER
// ============================================================

export default function ImageUploader({
  type,
  existingUrl,
  selectedFile,
  removed,
  onChange,
  onRemove,
  onRestore,
  disabled = false,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const dragCounter = useRef(0);

  const processingRef = useRef(false);

  const [dragging, setDragging] = useState(false);

  const [processing, setProcessing] =
    useState(false);

  const [error, setError] = useState("");

  const [failedUrl, setFailedUrl] =
    useState<string | null>(null);

  const config = COMPANY_IMAGE_CONFIG[type];

  const isLogo = type === "logo";

  const previewUrl = useImagePreview(
    selectedFile,
    existingUrl,
    removed
  );

  const hasImage = Boolean(
    previewUrl && previewUrl !== failedUrl
  );

  const busy = disabled || processing;

  // ==========================================================
  // OPEN FILE SELECTOR
  // ==========================================================

  function openFileSelector() {
    if (busy) {
      return;
    }

    inputRef.current?.click();
  }

  // ==========================================================
  // PROCESS SELECTED IMAGE
  // ==========================================================

  async function processFile(file: File) {
    if (disabled || processingRef.current) {
      return;
    }

    setError("");

    const validationError =
      validateCompanyImage(file, type);

    if (validationError) {
      setError(validationError);
      return;
    }

    processingRef.current = true;
    setProcessing(true);

    try {
      await checkImageContent(file);

      setFailedUrl(null);

      onChange(file);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process this image."
      );
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  }

  // ==========================================================
  // FILE INPUT
  // ==========================================================

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) {
      return;
    }

    await processFile(file);
  }

  // ==========================================================
  // DRAG AND DROP
  // ==========================================================

  function handleDragEnter(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    event.stopPropagation();

    if (busy) {
      return;
    }

    dragCounter.current += 1;

    if (
      event.dataTransfer.types.includes("Files")
    ) {
      setDragging(true);
    }
  }

  function handleDragOver(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    event.stopPropagation();

    event.dataTransfer.dropEffect = busy
      ? "none"
      : "copy";
  }

  function handleDragLeave(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    event.stopPropagation();

    dragCounter.current = Math.max(
      0,
      dragCounter.current - 1
    );

    if (dragCounter.current === 0) {
      setDragging(false);
    }
  }

  async function handleDrop(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    event.stopPropagation();

    dragCounter.current = 0;

    setDragging(false);

    if (busy) {
      return;
    }

    const files = event.dataTransfer.files;

    if (files.length > 1) {
      setError(
        "Please upload one image at a time."
      );

      return;
    }

    const file = files[0];

    if (!file) {
      return;
    }

    await processFile(file);
  }

  // ==========================================================
  // REMOVE IMAGE
  // ==========================================================

  function handleRemove() {
    if (busy) {
      return;
    }

    setError("");
    setFailedUrl(null);

    onRemove();
  }

  // ==========================================================
  // RESTORE IMAGE
  // ==========================================================

  function handleRestore() {
    if (busy) {
      return;
    }

    setError("");
    setFailedUrl(null);

    onRestore?.();
  }

  // ==========================================================
  // DRAG AND DROP PROPERTIES
  // ==========================================================

  const dragProps = {
    onDragEnter: handleDragEnter,
    onDragOver: handleDragOver,
    onDragLeave: handleDragLeave,
    onDrop: handleDrop,
  };

  // ==========================================================
  // COMPONENT
  // ==========================================================

  return (
    <div className="space-y-4">

      {/* HIDDEN FILE INPUT */}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        onChange={handleFileChange}
        disabled={busy}
        className="hidden"
        aria-label={
          isLogo
            ? "Select company logo"
            : "Select store cover"
        }
      />

      {/* ================================================== */}
      {/* COMPANY LOGO */}
      {/* ================================================== */}

      {isLogo ? (
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div
            {...dragProps}
            className={`group relative flex h-[132px] w-[132px] shrink-0 items-center justify-center overflow-hidden rounded-[28px] border-2 transition-all duration-200 ${
              dragging
                ? "scale-[1.03] border-violet-400 bg-violet-500/15"
                : hasImage
                  ? "border-white/[0.09] bg-[#0B0E18]"
                  : "border-dashed border-white/[0.12] bg-[#0B0E18] hover:border-violet-500/50 hover:bg-violet-500/[0.05]"
            }`}
          >
            {hasImage && previewUrl ? (
              <Image
                src={previewUrl}
                alt="Company logo preview"
                fill
                unoptimized
                sizes="132px"
                className="object-cover"
                onError={() => {
                  setFailedUrl(previewUrl);

                  setError(
                    "Unable to display this image. Try selecting it again."
                  );
                }}
              />
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                  <Building2
                    size={28}
                    strokeWidth={1.6}
                  />
                </div>

                <span className="text-[11px] text-slate-500">
                  Company logo
                </span>
              </div>
            )}

            {/* LOGO UPLOAD OVERLAY */}

            <button
              type="button"
              disabled={busy}
              onClick={openFileSelector}
              aria-label={
                hasImage
                  ? "Replace logo"
                  : "Upload logo"
              }
              className={`absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[26px] transition-all duration-200 disabled:cursor-not-allowed ${
                dragging
                  ? "bg-violet-950/85 opacity-100"
                  : "bg-black/65 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              }`}
            >
              <Camera
                size={24}
                className="text-white"
              />

              <span className="text-[12px] font-medium text-white">
                {dragging
                  ? "Drop image"
                  : hasImage
                    ? "Change logo"
                    : "Upload logo"}
              </span>
            </button>

            {/* PROCESSING */}

            {processing && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                <LoaderCircle
                  size={25}
                  className="animate-spin text-violet-400"
                />
              </div>
            )}
          </div>

          {/* LOGO DETAILS */}

          <div className="min-w-0 flex-1">
            <h4 className="text-[15px] font-semibold text-white">
              Company logo
            </h4>

            <p className="mt-1.5 max-w-[440px] text-[13px] leading-6 text-slate-400">
              Upload your brand logo to make your
              business recognizable across OrderPilot.
            </p>

            <p className="mt-2 text-[12px] leading-5 text-slate-500">
              Recommended: {config.recommendedSize}
              {" · "}
              JPG, PNG or WebP
              {" · "}
              Max {config.maxSizeLabel}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openFileSelector}
                disabled={busy}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-violet-500/25 bg-violet-500/10 px-4 text-[12px] font-semibold text-violet-300 transition hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processing ? (
                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />
                ) : hasImage ? (
                  <RefreshCw size={15} />
                ) : (
                  <UploadCloud size={16} />
                )}

                {processing
                  ? "Processing..."
                  : hasImage
                    ? "Replace logo"
                    : "Upload logo"}
              </button>

              {(existingUrl || selectedFile) &&
                !removed && (
                  <button
                    type="button"
                    onClick={handleRemove}
                    disabled={busy}
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/[0.08] px-4 text-[12px] font-medium text-slate-400 transition hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* ================================================== */}
          {/* STORE COVER */}
          {/* ================================================== */}

          <div>
            <h4 className="text-[15px] font-semibold text-white">
              Store cover
            </h4>

            <p className="mt-1.5 text-[13px] leading-6 text-slate-400">
              Showcase your products, workspace or
              brand identity with a beautiful cover.
            </p>
          </div>

          <div
            {...dragProps}
            className={`group relative flex min-h-[220px] w-full items-center justify-center overflow-hidden rounded-[22px] border-2 transition-all duration-200 sm:aspect-[16/5] ${
              dragging
                ? "border-violet-400 bg-violet-500/15"
                : hasImage
                  ? "border-white/[0.08] bg-[#0B0E18]"
                  : "border-dashed border-white/[0.12] bg-[#0B0E18] hover:border-violet-500/40"
            }`}
          >
            {/* COVER IMAGE */}

            {hasImage && previewUrl ? (
              <>
                <Image
                  src={previewUrl}
                  alt="Store cover preview"
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 1000px"
                  className="object-cover"
                  onError={() => {
                    setFailedUrl(previewUrl);

                    setError(
                      "Unable to display the cover image. Try selecting it again."
                    );
                  }}
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                {/* COVER ACTIONS */}

                <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={openFileSelector}
                    disabled={busy}
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-black/45 px-4 text-[12px] font-medium text-white backdrop-blur-xl transition hover:bg-black/65 disabled:opacity-50"
                  >
                    <Camera size={16} />
                    Change cover
                  </button>

                  <button
                    type="button"
                    onClick={handleRemove}
                    disabled={busy}
                    aria-label="Remove cover"
                    title="Remove cover"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-black/45 text-white backdrop-blur-xl transition hover:bg-red-500/80 disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* EMPTY COVER BACKGROUND */}

                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  <div className="absolute top-1/2 left-1/2 h-[220px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/[0.065] blur-[75px]" />
                </div>

                {/* EMPTY COVER CONTENT */}

                <div className="relative flex flex-col items-center justify-center px-5 py-8 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/15 bg-violet-500/10 text-violet-400 transition-transform duration-300 group-hover:scale-105">
                    <ImagePlus
                      size={26}
                      strokeWidth={1.7}
                    />
                  </div>

                  <p className="mt-4 text-[15px] font-semibold text-white">
                    Upload a cover image
                  </p>

                  <p className="mt-1.5 text-[12px] leading-5 text-slate-500">
                    Drag and drop your image here or
                    select a file.
                  </p>

                  <button
                    type="button"
                    onClick={openFileSelector}
                    disabled={busy}
                    className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 text-[12px] font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <UploadCloud size={16} />
                    Choose image
                  </button>
                </div>
              </>
            )}

            {/* DROP OVERLAY */}

            {dragging && !processing && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#15102B]/95 backdrop-blur-sm">
                <UploadCloud
                  size={36}
                  className="text-violet-400"
                />

                <p className="text-[16px] font-semibold text-violet-200">
                  Drop your image here
                </p>
              </div>
            )}

            {/* PROCESSING OVERLAY */}

            {processing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/65 backdrop-blur-sm">
                <LoaderCircle
                  size={32}
                  className="animate-spin text-violet-400"
                />

                <p className="text-[13px] font-medium text-white">
                  Processing image...
                </p>
              </div>
            )}
          </div>

          {/* COVER SPECIFICATIONS */}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[12px] text-slate-500">
              Recommended: {config.recommendedSize}
            </p>

            <p className="text-[12px] text-slate-500">
              JPG, PNG or WebP · Max{" "}
              {config.maxSizeLabel}
            </p>
          </div>
        </>
      )}

      {/* ================================================== */}
      {/* SELECTED FILE INFORMATION */}
      {/* ================================================== */}

      {selectedFile && !removed && !error && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-500/15 bg-emerald-500/[0.055] px-4 py-3"
        >
          <CheckCircle2
            size={18}
            className="shrink-0 text-emerald-400"
          />

          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-medium text-emerald-300">
              {selectedFile.name}
            </p>

            <p className="mt-1 text-[11px] text-slate-400">
              {formatImageSize(selectedFile.size)}
              {" · "}
              Ready to save
            </p>
          </div>

          {existingUrl && onRestore && (
            <button
              type="button"
              disabled={busy}
              onClick={handleRestore}
              className="shrink-0 cursor-pointer text-[12px] font-medium text-slate-400 transition hover:text-white disabled:opacity-50"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* ================================================== */}
      {/* IMAGE REMOVAL NOTICE */}
      {/* ================================================== */}

      {removed && existingUrl && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-amber-500/15 bg-amber-500/[0.055] px-4 py-3"
        >
          <AlertCircle
            size={17}
            className="shrink-0 text-amber-400"
          />

          <p className="flex-1 text-[12px] leading-5 text-amber-200">
            This image will be removed when you save
            your changes.
          </p>

          {onRestore && (
            <button
              type="button"
              disabled={busy}
              onClick={handleRestore}
              className="cursor-pointer text-[12px] font-semibold text-amber-300 hover:text-amber-100 disabled:opacity-50"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* ================================================== */}
      {/* ERROR MESSAGE */}
      {/* ================================================== */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/15 bg-red-500/[0.055] px-4 py-3"
        >
          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <p className="text-[12px] leading-5 text-red-300">
            {error}
          </p>
        </div>
      )}
    </div>
  );
}