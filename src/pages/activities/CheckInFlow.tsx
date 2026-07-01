import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import {
  MapPin,
  ShieldCheck,
  ArrowLeft,
  Loader,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function CheckInFlow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<
    "INITIAL" | "GPS_CHECKING" | "SUCCESS" | "ERROR" | "PIN_FALLBACK"
  >("INITIAL");
  const [errorMessage, setErrorMessage] = useState("");
  const [pin, setPin] = useState("");

  const checkInMutation = useMutation({
    mutationFn: async ({ lat, lng }: { lat: number; lng: number }) => {
      const { data } = await api.post(`/activities/${id}/attendance/check-in`, {
        lat,
        lng,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participation", id] });
      setStep("SUCCESS");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      setErrorMessage(
        error.response?.data?.error ||
          "GPS check-in failed. You might be too far from the venue.",
      );
      setStep("ERROR");
    },
  });

  const pinCheckInMutation = useMutation({
    mutationFn: async (pinCode: string) => {
      const { data } = await api.post(
        `/activities/${id}/attendance/check-in/pin`,
        { pin: pinCode },
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participation", id] });
      setStep("SUCCESS");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      setErrorMessage(
        error.response?.data?.error || "Invalid PIN or rate limit exceeded.",
      );
    },
  });

  const handleGpsCheckIn = () => {
    setStep("GPS_CHECKING");
    if (!navigator.geolocation) {
      setErrorMessage("Geolocation is not supported by your browser.");
      setStep("ERROR");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        checkInMutation.mutate({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (err) => {
        setErrorMessage(
          "Unable to retrieve your location. Please ensure location services are enabled. (" +
            err.message +
            ")",
        );
        setStep("ERROR");
      },
      { timeout: 10000, enableHighAccuracy: true },
    );
  };

  const handlePinSubmit = () => {
    if (pin.length === 6) {
      pinCheckInMutation.mutate(pin);
    }
  };

  useEffect(() => {
    if (step === "SUCCESS") {
      const timer = setTimeout(() => {
        navigate(`/activities/${id}`);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [step, navigate, id]);

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full p-6">
        <button
          onClick={() => navigate(`/activities/${id}`)}
          className="w-10 h-10 bg-canvas rounded-full flex items-center justify-center text-text-secondary shadow-elevation-1 hover:text-text-primary transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
      </div>

      <div className="w-full max-w-sm space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500 z-10">
        {step === "INITIAL" && (
          <div className="text-center space-y-8">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary relative shadow-[0_0_40px_rgba(6,78,59,0.1)]">
              <MapPin size={40} />
              <div className="absolute inset-0 rounded-full border border-primary/20 animate-ping" />
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl font-black text-text-primary tracking-tight uppercase">
                Ready to Play?
              </h1>
              <p className="text-sm font-medium text-text-secondary leading-relaxed">
                Confirm your arrival at the venue using GPS location.
              </p>
            </div>

            <Button
              variant="primary"
              onClick={handleGpsCheckIn}
              className="w-full py-5 text-sm uppercase tracking-widest shadow-elevation-2 font-black"
            >
              Verify Location
            </Button>

            <button
              onClick={() => setStep("PIN_FALLBACK")}
              className="text-[11px] font-bold text-text-secondary uppercase tracking-widest hover:text-primary transition-colors mt-6 block w-full text-center"
            >
              GPS not working? Use Host PIN
            </button>
          </div>
        )}

        {step === "GPS_CHECKING" && (
          <div className="text-center space-y-8">
            <div className="w-24 h-24 bg-surface-dim rounded-full flex items-center justify-center mx-auto text-primary relative">
              <Loader size={40} className="animate-spin" />
            </div>
            <div className="space-y-3">
              <h1 className="text-xl font-black text-text-primary tracking-tight uppercase">
                Acquiring Signal...
              </h1>
              <p className="text-sm font-medium text-text-secondary leading-relaxed">
                Please wait while we verify your location.
              </p>
            </div>
          </div>
        )}

        {step === "SUCCESS" && (
          <div className="text-center space-y-8">
            <div className="w-24 h-24 bg-reliability-green/20 rounded-full flex items-center justify-center mx-auto text-reliability-green">
              <CheckCircle2 size={48} />
            </div>
            <div className="space-y-3">
              <h1 className="text-2xl font-black text-text-primary tracking-tight uppercase">
                Checked In
              </h1>
              <p className="text-sm font-medium text-text-secondary leading-relaxed">
                Enjoy your activity! Taking you back...
              </p>
            </div>
          </div>
        )}

        {step === "ERROR" && (
          <div className="text-center space-y-8">
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-500">
              <AlertTriangle size={40} />
            </div>
            <div className="space-y-3">
              <h1 className="text-xl font-black text-text-primary tracking-tight uppercase">
                Verification Failed
              </h1>
              <p className="text-sm font-medium text-text-secondary leading-relaxed text-red-600">
                {errorMessage}
              </p>
            </div>

            <div className="space-y-3">
              <Button
                variant="ghost"
                onClick={handleGpsCheckIn}
                className="w-full py-4 text-xs uppercase tracking-widest font-black"
              >
                Try Again
              </Button>
              <Button
                variant="primary"
                onClick={() => setStep("PIN_FALLBACK")}
                className="w-full py-4 text-xs uppercase tracking-widest font-black"
              >
                Use Host PIN Instead
              </Button>
            </div>
          </div>
        )}

        {step === "PIN_FALLBACK" && (
          <div className="text-center space-y-8">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
              <ShieldCheck size={36} />
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl font-black text-text-primary tracking-tight uppercase">
                Manual Check-In
              </h1>
              <p className="text-xs font-medium text-text-secondary leading-relaxed">
                Ask the host for the 6-digit PIN to manually verify your
                attendance.
              </p>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                value={pin}
                onChange={(e) =>
                  setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                className="w-full bg-canvas border border-surface-dim text-center text-3xl font-black tracking-[0.5em] text-text-primary py-5 rounded-xl lg:rounded-2xl outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-inner"
              />

              {pinCheckInMutation.isError && (
                <p className="text-xs text-red-500 font-bold">{errorMessage}</p>
              )}

              <Button
                variant="primary"
                onClick={handlePinSubmit}
                isLoading={pinCheckInMutation.isPending}
                disabled={pin.length !== 6 || pinCheckInMutation.isPending}
                className="w-full py-5 text-sm uppercase tracking-widest shadow-elevation-2 font-black disabled:opacity-50"
              >
                Submit PIN
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
