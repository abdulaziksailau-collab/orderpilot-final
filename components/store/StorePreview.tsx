"use client";

import Image from "next/image";

import {
  Building2,
  MapPin,
  Clock3,
  Truck,
  Store,
  Phone,
  Mail,
  Globe,
  AtSign as Instagram,
  MessageCircle,
  Package,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Eye,
} from "lucide-react";

import type { BusinessCompany } from "../../lib/dashboard/getBusinessContext";

export type StoreProduct = {
  id: string;
  name: string;
  description: string;
  price: number | null;
  currency: string;
  pricing_type: string;
  imageUrl: string | null;
};

type StorePreviewProps = {
  company: BusinessCompany;
  logoUrl: string | null;
  coverUrl: string | null;
  products: StoreProduct[];
};

function formatMoney(
  amount: number,
  currency: string
) {
  const symbols: Record<string, string> = {
    KZT: "₸",
    USD: "$",
    EUR: "€",
    RUB: "₽",
  };

  return `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(amount)} ${symbols[currency] || currency}`;
}

function safeWebsite(value: string) {
  try {
    const url = new URL(
      /^https?:\/\//i.test(value)
        ? value
        : `https://${value}`
    );

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

export default function StorePreview({
  company,
  logoUrl,
  coverUrl,
  products,
}: StorePreviewProps) {
  const location = [
    company.city,
    company.country,
  ]
    .filter(Boolean)
    .join(", ");

  const website = company.website
    ? safeWebsite(company.website)
    : null;

  const instagram = company.instagram
    ?.replace(
      /^https?:\/\/(www\.)?instagram\.com\//i,
      ""
    )
    .replace(/^@/, "")
    .replace(/\/$/, "");

  const whatsapp = company.whatsapp?.replace(
    /\D/g,
    ""
  );

  return (
    <div className="space-y-6">

      {/* PREVIEW NOTICE */}

      <div className="flex items-start gap-3 rounded-2xl border border-violet-500/20 bg-violet-500/[0.07] p-4">
        <Eye
          size={20}
          className="mt-0.5 shrink-0 text-violet-400"
        />

        <div>
          <p className="text-sm font-semibold text-violet-300">
            Store preview
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-400">
            Preview your storefront before publishing.
            Unsaved changes are visible only to you.
          </p>
        </div>
      </div>

      {/* STORE HEADER */}

      <section className="overflow-hidden rounded-[26px] border border-white/[0.07] bg-[#10131F]">

        {/* COVER */}

        <div className="relative h-[190px] overflow-hidden bg-gradient-to-br from-violet-950 via-[#211943] to-[#111827] sm:h-[270px] lg:h-[320px]">
          {coverUrl ? (
            <Image
              src={coverUrl}
              alt={`${company.name} cover`}
              fill
              unoptimized
              sizes="100vw"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="absolute -top-24 -right-20 h-96 w-96 rounded-full bg-violet-500/15 blur-3xl" />

              <div className="absolute -bottom-32 left-10 h-80 w-80 rounded-full bg-purple-500/10 blur-3xl" />

              <Store
                size={78}
                strokeWidth={1}
                className="text-white/10"
              />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

          <div className="absolute top-5 right-5 rounded-full border border-white/15 bg-black/35 px-4 py-2 text-xs font-medium text-white backdrop-blur-xl">
            {company.category || "Business"}
          </div>
        </div>

        {/* COMPANY PROFILE */}

        <div className="relative px-5 pb-7 sm:px-8">
          <div className="relative -mt-14 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
            <div className="relative flex h-[110px] w-[110px] shrink-0 items-center justify-center overflow-hidden rounded-[28px] border-[5px] border-[#10131F] bg-[#1B1E31] shadow-xl sm:h-[130px] sm:w-[130px]">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={`${company.name} logo`}
                  fill
                  unoptimized
                  sizes="130px"
                  className="object-cover"
                />
              ) : (
                <Building2
                  size={44}
                  strokeWidth={1.5}
                  className="text-violet-400"
                />
              )}
            </div>

            <button
              type="button"
              disabled
              title="Messaging is not available in preview"
              className="inline-flex h-11 cursor-default items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white opacity-70"
            >
              <MessageCircle size={17} />
              Message seller
            </button>
          </div>

          <div className="mt-5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {company.name || "Your company"}
              </h2>

              {company.is_verified && (
                <CheckCircle2
                  size={22}
                  className="text-blue-400"
                />
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-400">
              {location && (
                <div className="flex items-center gap-2">
                  <MapPin size={15} />
                  {location}
                </div>
              )}

              {company.accepts_custom_orders && (
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 size={15} />
                  Accepts custom orders
                </div>
              )}
            </div>

            <p className="mt-5 max-w-3xl text-sm leading-7 whitespace-pre-wrap text-slate-300">
              {company.description ||
                "Your business description will appear here."}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {company.delivery_available && (
                <div className="inline-flex items-center gap-2 rounded-xl border border-blue-500/15 bg-blue-500/[0.07] px-4 py-2.5 text-xs font-medium text-blue-300">
                  <Truck size={16} />
                  Delivery available
                </div>
              )}

              {company.pickup_available && (
                <div className="inline-flex items-center gap-2 rounded-xl border border-violet-500/15 bg-violet-500/[0.07] px-4 py-2.5 text-xs font-medium text-violet-300">
                  <ShoppingBag size={16} />
                  Store pickup
                </div>
              )}

              {company.accepts_custom_orders && (
                <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/15 bg-emerald-500/[0.07] px-4 py-2.5 text-xs font-medium text-emerald-300">
                  <Sparkles size={16} />
                  Made to order
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCTS AND CONTACTS */}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">

        {/* PRODUCTS */}

        <section className="min-w-0 rounded-[22px] border border-white/[0.065] bg-[#10131F] p-5 sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">
                Product catalog
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Explore products and services
              </p>
            </div>

            <span className="rounded-full bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300">
              {products.length} products
            </span>
          </div>

          {products.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/15 bg-violet-500/10 text-violet-400">
                <Package size={30} />
              </div>

              <h4 className="mt-5 text-base font-semibold text-white">
                No published products yet
              </h4>

              <p className="mt-2 max-w-[310px] text-sm leading-6 text-slate-500">
                Your published products will appear
                here once you build your catalog.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0C0F19] transition hover:border-violet-500/30"
                >
                  <div className="relative flex aspect-[4/3] items-center justify-center bg-[#171B2A]">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        unoptimized
                        sizes="400px"
                        className="object-cover"
                      />
                    ) : (
                      <Package
                        size={36}
                        className="text-slate-600"
                      />
                    )}
                  </div>

                  <div className="p-4">
                    <h4 className="text-sm font-semibold text-white">
                      {product.name}
                    </h4>

                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-400">
                      {product.description}
                    </p>

                    <p className="mt-4 text-lg font-bold text-violet-300">
                      {product.pricing_type ===
                      "on_request"
                        ? "Price on request"
                        : `${
                            product.pricing_type ===
                            "starting_from"
                              ? "From "
                              : ""
                          }${formatMoney(
                            product.price ?? 0,
                            product.currency
                          )}`}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* CONTACT INFORMATION */}

        <aside className="space-y-5">
          <div className="rounded-[22px] border border-white/[0.065] bg-[#10131F] p-6">
            <h3 className="text-base font-semibold text-white">
              Store information
            </h3>

            <div className="mt-6 space-y-5">
              {company.address && (
                <div className="flex gap-3">
                  <MapPin
                    size={18}
                    className="mt-0.5 shrink-0 text-violet-400"
                  />

                  <div>
                    <p className="text-xs text-slate-500">
                      Address
                    </p>

                    <p className="mt-1 text-sm leading-6 text-slate-200">
                      {company.address}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <Clock3
                  size={18}
                  className="mt-0.5 shrink-0 text-violet-400"
                />

                <div>
                  <p className="text-xs text-slate-500">
                    Working hours
                  </p>

                  <p className="mt-1 text-sm leading-6 whitespace-pre-wrap text-slate-200">
                    {company.working_hours ||
                      "Not specified"}
                  </p>
                </div>
              </div>

              {company.delivery_available &&
                company.delivery_description && (
                  <div className="flex gap-3">
                    <Truck
                      size={18}
                      className="mt-0.5 shrink-0 text-violet-400"
                    />

                    <div>
                      <p className="text-xs text-slate-500">
                        Delivery
                      </p>

                      <p className="mt-1 text-sm leading-6 text-slate-200">
                        {company.delivery_description}
                      </p>
                    </div>
                  </div>
                )}
            </div>
          </div>

          {/* CONTACTS */}

          <div className="rounded-[22px] border border-white/[0.065] bg-[#10131F] p-6">
            <h3 className="text-base font-semibold text-white">
              Contact details
            </h3>

            <div className="mt-5 space-y-4">
              {company.phone && (
                <a
                  href={`tel:${company.phone.replace(
                    /[^\d+]/g,
                    ""
                  )}`}
                  className="flex items-center gap-3 text-sm text-slate-300 transition hover:text-violet-300"
                >
                  <Phone
                    size={17}
                    className="shrink-0 text-violet-400"
                  />

                  {company.phone}
                </a>
              )}

              {company.email && (
                <a
                  href={`mailto:${company.email}`}
                  className="flex items-center gap-3 break-all text-sm text-slate-300 transition hover:text-violet-300"
                >
                  <Mail
                    size={17}
                    className="shrink-0 text-violet-400"
                  />

                  {company.email}
                </a>
              )}

              {instagram &&
                /^[a-zA-Z0-9._]+$/.test(instagram) && (
                  <a
                    href={`https://www.instagram.com/${instagram}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm text-slate-300 transition hover:text-pink-300"
                  >
                    <Instagram
                      size={17}
                      className="shrink-0 text-pink-400"
                    />

                    @{instagram}
                  </a>
                )}

              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-slate-300 transition hover:text-emerald-300"
                >
                  <MessageCircle
                    size={17}
                    className="shrink-0 text-emerald-400"
                  />

                  WhatsApp: {company.whatsapp}
                </a>
              )}

              {website && (
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-slate-300 transition hover:text-blue-300"
                >
                  <Globe
                    size={17}
                    className="shrink-0 text-blue-400"
                  />

                  Visit website
                </a>
              )}

              {!company.phone &&
                !company.email &&
                !instagram &&
                !whatsapp &&
                !website && (
                  <p className="text-sm leading-6 text-slate-500">
                    No contact details added yet.
                  </p>
                )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}