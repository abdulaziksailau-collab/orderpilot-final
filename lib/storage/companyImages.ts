import type { SupabaseClient } from "@supabase/supabase-js";

// ============================================================
// ORDERPILOT — COMPANY IMAGE STORAGE
// ============================================================

export type CompanyImageType = "logo" | "cover";

export type CompanyImageConfig = {
  bucket: "company-logos" | "company-covers";
  maxSize: number;
  maxSizeLabel: string;
  recommendedSize: string;
  aspectRatio: string;
};

export type UploadedCompanyImage = {
  path: string;
  signedUrl: string;
  bucket: string;
  type: CompanyImageType;
};

// ============================================================
// IMAGE CONFIGURATION
// ============================================================

export const COMPANY_IMAGE_CONFIG: Record<
  CompanyImageType,
  CompanyImageConfig
> = {
  logo: {
    bucket: "company-logos",
    maxSize: 2 * 1024 * 1024,
    maxSizeLabel: "2 MB",
    recommendedSize: "512 × 512 px",
    aspectRatio: "1:1",
  },

  cover: {
    bucket: "company-covers",
    maxSize: 5 * 1024 * 1024,
    maxSizeLabel: "5 MB",
    recommendedSize: "1600 × 500 px",
    aspectRatio: "16:5",
  },
};

// ============================================================
// SUPPORTED IMAGE TYPES
// ============================================================

const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const ACCEPTED_IMAGE_TYPES =
  "image/jpeg,image/png,image/webp";

const SIGNED_URL_LIFETIME = 3600;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// ============================================================
// COMPANY ID VALIDATION
// ============================================================

function validateCompanyId(companyId: string) {
  if (!UUID_PATTERN.test(companyId)) {
    throw new Error(
      "Invalid company identifier."
    );
  }
}

// ============================================================
// FILE PATH VALIDATION
// ============================================================

export function isValidCompanyImagePath(
  companyId: string,
  path: string
): boolean {
  if (!UUID_PATTERN.test(companyId)) {
    return false;
  }

  const parts = path.split("/");

  if (parts.length !== 2) {
    return false;
  }

  if (parts[0] !== companyId) {
    return false;
  }

  const filePattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$/;

  return filePattern.test(parts[1]);
}

// ============================================================
// FORMAT FILE SIZE
// ============================================================

export function formatImageSize(
  bytes: number
): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(2)} MB`;
}

// ============================================================
// VALIDATE FILE TYPE AND SIZE
// ============================================================

export function validateCompanyImage(
  file: File,
  type: CompanyImageType
): string | null {
  const config = COMPANY_IMAGE_CONFIG[type];

  if (!file) {
    return "Please select an image.";
  }

  if (file.size === 0) {
    return "The selected file is empty.";
  }

  if (
    !Object.prototype.hasOwnProperty.call(
      IMAGE_EXTENSIONS,
      file.type
    )
  ) {
    return "Please upload a JPG, PNG or WebP image.";
  }

  if (file.size > config.maxSize) {
    return `The image must be smaller than ${config.maxSizeLabel}.`;
  }

  return null;
}

// ============================================================
// CHECK IMAGE CONTENT
// ============================================================

export async function checkImageContent(
  file: File
): Promise<{
  width: number;
  height: number;
}> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const dimensions = await new Promise<{
      width: number;
      height: number;
    }>((resolve, reject) => {
      const image = new Image();

      image.onload = () => {
        resolve({
          width: image.naturalWidth,
          height: image.naturalHeight,
        });
      };

      image.onerror = () => {
        reject(
          new Error(
            "Unable to read this image. Please select another file."
          )
        );
      };

      image.src = objectUrl;
    });

    if (
      dimensions.width < 1 ||
      dimensions.height < 1
    ) {
      throw new Error(
        "The image has invalid dimensions."
      );
    }

    if (
      dimensions.width > 8192 ||
      dimensions.height > 8192 ||
      dimensions.width * dimensions.height >
        40000000
    ) {
      throw new Error(
        "The image resolution is too large. Please resize it before uploading."
      );
    }

    return dimensions;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// ============================================================
// GENERATE UNIQUE STORAGE PATH
// ============================================================

function generateImagePath(
  companyId: string,
  file: File
): string {
  validateCompanyId(companyId);

  const extension = IMAGE_EXTENSIONS[file.type];

  if (!extension) {
    throw new Error(
      "Unsupported image format."
    );
  }

  const fileId = crypto.randomUUID();

  return `${companyId}/${fileId}.${extension}`;
}

// ============================================================
// CREATE PRIVATE IMAGE URL
// ============================================================

export async function getCompanyImageUrl(
  supabase: SupabaseClient,
  companyId: string,
  type: CompanyImageType,
  path: string | null | undefined
): Promise<string | null> {
  if (!path) {
    return null;
  }

  if (
    !isValidCompanyImagePath(
      companyId,
      path
    )
  ) {
    return null;
  }

  const config = COMPANY_IMAGE_CONFIG[type];

  const { data, error } = await supabase.storage
    .from(config.bucket)
    .createSignedUrl(
      path,
      SIGNED_URL_LIFETIME
    );

  if (error) {
    console.error(
      `OrderPilot ${type} URL error:`,
      error.message
    );

    return null;
  }

  return data.signedUrl;
}

// ============================================================
// LOAD BOTH COMPANY IMAGES
// ============================================================

export async function getCompanyImageUrls(
  supabase: SupabaseClient,
  companyId: string,
  logoPath: string | null,
  coverPath: string | null
): Promise<{
  logoUrl: string | null;
  coverUrl: string | null;
}> {
  const [logoUrl, coverUrl] =
    await Promise.all([
      getCompanyImageUrl(
        supabase,
        companyId,
        "logo",
        logoPath
      ),

      getCompanyImageUrl(
        supabase,
        companyId,
        "cover",
        coverPath
      ),
    ]);

  return {
    logoUrl,
    coverUrl,
  };
}

// ============================================================
// UPLOAD COMPANY IMAGE
// ============================================================

export async function uploadCompanyImage(
  supabase: SupabaseClient,
  companyId: string,
  type: CompanyImageType,
  file: File
): Promise<UploadedCompanyImage> {
  validateCompanyId(companyId);

  const validationError =
    validateCompanyImage(file, type);

  if (validationError) {
    throw new Error(validationError);
  }

  await checkImageContent(file);

  const config = COMPANY_IMAGE_CONFIG[type];

  const path = generateImagePath(
    companyId,
    file
  );

  const { data, error } =
    await supabase.storage
      .from(config.bucket)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

  if (error) {
    console.error(
      `OrderPilot ${type} upload error:`,
      error.message
    );

    if (
      error.message
        .toLowerCase()
        .includes("row-level security")
    ) {
      throw new Error(
        "You do not have permission to upload images for this company."
      );
    }

    throw new Error(
      "Unable to upload the image. Please try again."
    );
  }

  const signedUrl = await getCompanyImageUrl(
    supabase,
    companyId,
    type,
    data.path
  );

  if (!signedUrl) {
    // The file has not been linked to a company yet.
    // Attempt to remove the incomplete upload.

    const { error: cleanupError } =
      await supabase.storage
        .from(config.bucket)
        .remove([data.path]);

    if (cleanupError) {
      console.error(
        "OrderPilot upload cleanup error:",
        cleanupError.message
      );
    }

    throw new Error(
      "The image was uploaded but could not be displayed. Please try again."
    );
  }

  return {
    path: data.path,
    signedUrl,
    bucket: config.bucket,
    type,
  };
}

// ============================================================
// DELETE COMPANY IMAGE
// ============================================================

export async function deleteCompanyImage(
  supabase: SupabaseClient,
  companyId: string,
  type: CompanyImageType,
  path: string | null | undefined
): Promise<void> {
  if (!path) {
    return;
  }

  validateCompanyId(companyId);

  if (
    !isValidCompanyImagePath(
      companyId,
      path
    )
  ) {
    throw new Error(
      "Invalid image storage path."
    );
  }

  const config = COMPANY_IMAGE_CONFIG[type];

  const { error } = await supabase.storage
    .from(config.bucket)
    .remove([path]);

  if (error) {
    console.error(
      `OrderPilot ${type} deletion error:`,
      error.message
    );

    throw new Error(
      "Unable to remove the image."
    );
  }
}