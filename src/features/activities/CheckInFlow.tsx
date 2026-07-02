import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { ArrowLeft } from "lucide-react";
import {
  CheckInInitial,
  CheckInGpsChecking,
  CheckInSuccess,
  CheckInError,
  CheckInPinFallback,
} from "./components/CheckInSteps";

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
          <CheckInInitial
            handleGpsCheckIn={handleGpsCheckIn}
            setStep={setStep}
          />
        )}

        {step === "GPS_CHECKING" && <CheckInGpsChecking />}

        {step === "SUCCESS" && <CheckInSuccess />}

        {step === "ERROR" && (
          <CheckInError
            errorMessage={errorMessage}
            handleGpsCheckIn={handleGpsCheckIn}
            setStep={setStep}
          />
        )}

        {step === "PIN_FALLBACK" && (
          <CheckInPinFallback
            pin={pin}
            setPin={setPin}
            pinCheckInMutation={pinCheckInMutation}
            handlePinSubmit={handlePinSubmit}
            errorMessage={errorMessage}
          />
        )}
      </div>
    </div>
  );
}
