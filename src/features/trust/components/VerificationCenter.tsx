import { Link } from "react-router-dom";
import { ShieldCheck, Smartphone, Mail, CheckCircle2 } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface VerificationCenterProps {
  identityTier: number;
  hasPhoneNumber: boolean;
}

export default function VerificationCenter({
  identityTier,
  hasPhoneNumber,
}: VerificationCenterProps) {
  const items = [
    { label: "Email", status: "Verified", icon: Mail, checked: true },
    {
      label: "Mobile",
      status: hasPhoneNumber ? "Verified" : "Unverified",
      icon: Smartphone,
      checked: hasPhoneNumber,
      to: "/profile",
    },
    {
      label: "Gov ID",
      status: identityTier >= 2 ? "Verified" : "Unverified",
      icon: ShieldCheck,
      checked: identityTier >= 2,
      to: "/verify-identity",
    },
  ];

  return (
    <div className="col-span-12 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
      {items.map((item, idx) => {
        const content = (
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 lg:p-6 flex flex-row items-center sm:flex-col sm:items-start justify-between shadow-soft hover:shadow-soft-lg hover:border-[#064E3B]/20 transition-all group gap-4 sm:gap-0 h-full">
            <div className="flex flex-row items-center sm:flex-col sm:items-start gap-4 sm:gap-0 w-full justify-between sm:justify-start">
              <div className="flex items-center justify-between w-auto sm:w-full sm:mb-4 shrink-0">
                <div
                  className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shadow-inner transition-colors shrink-0",
                    item.checked
                      ? "bg-[#064E3B]/5 text-[#064E3B]"
                      : "bg-amber-50 text-amber-500",
                  )}
                >
                  <item.icon size={20} />
                </div>
                {item.checked && (
                  <div className="hidden sm:block bg-[#064E3B] text-white p-1 rounded-full shrink-0 ml-auto sm:ml-0">
                    <CheckCircle2 size={12} strokeWidth={4} />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1 sm:flex-none">
                <p
                  className={cn(
                    "text-xs font-semibold",
                    item.checked ? "text-gray-400" : "text-amber-500",
                  )}
                >
                  {item.label}
                </p>
                <p
                  className={cn(
                    "text-sm font-bold mt-0.5",
                    item.checked ? "text-gray-900" : "text-amber-600",
                  )}
                >
                  {item.status}
                </p>
              </div>
              {item.checked && (
                <div className="block sm:hidden bg-[#064E3B] text-white p-1 rounded-full shrink-0">
                  <CheckCircle2 size={12} strokeWidth={4} />
                </div>
              )}
            </div>
          </div>
        );

        return item.to && !item.checked ? (
          <Link key={idx} to={item.to} className="block">
            {content}
          </Link>
        ) : (
          <div key={idx}>{content}</div>
        );
      })}
    </div>
  );
}
