import { ShieldCheck, Lock, Check } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface VerifiedIdentityCardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user: any;
}

export default function VerifiedIdentityCard({
  user,
}: VerifiedIdentityCardProps) {
  const isGovVerified = user?.verification_details?.status === "VERIFIED";

  if (!isGovVerified) return null;

  return (
    <div className="space-y-4 text-left animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-2 text-gray-400 px-4">
        <Lock size={12} className="text-trust-green" />
        <p className="text-[9px] font-black uppercase tracking-[0.2em]">
          Private Information — Only visible to you
        </p>
      </div>
      <section className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm space-y-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-trust-green opacity-20"></div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-trust-green">
              <ShieldCheck size={28} />
              <h3 className="text-xl font-black tracking-tight text-gray-900 uppercase">
                Government Verified Identity
              </h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-12 gap-y-8">
          <DetailItem
            label="Legal Name"
            value={user?.verification_details?.verified_name}
          />
          <DetailItem
            label="Date of Birth"
            value={user?.verification_details?.verified_dob}
          />
          <DetailItem
            label="Age"
            value={user?.verification_details?.verified_age}
          />
          <DetailItem
            label="Gender"
            value={
              user?.verification_details?.verified_gender === "M"
                ? "Male"
                : user?.verification_details?.verified_gender === "F"
                  ? "Female"
                  : user?.verification_details?.verified_gender
            }
          />
          <DetailItem
            label="Reference ID"
            value={user?.verification_details?.verified_masked_id}
          />
          <DetailItem
            label="Date Verified"
            value={
              user?.verification_details?.verified_at
                ? new Date(
                    user.verification_details.verified_at,
                  ).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : null
            }
          />
        </div>
      </section>
    </div>
  );
}

function DetailItem({
  label,
  value,
  isSuccess,
}: {
  label: string;
  value?: string | number | null;
  isSuccess?: boolean;
}) {
  if (!value) return null;
  return (
    <div className="space-y-1.5 text-left">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
        {label}
      </p>
      <p
        className={cn(
          "text-sm font-black tracking-tight flex items-center gap-1.5",
          isSuccess ? "text-trust-green uppercase" : "text-gray-900",
        )}
      >
        {isSuccess && <Check size={16} />} {value}
      </p>
    </div>
  );
}
