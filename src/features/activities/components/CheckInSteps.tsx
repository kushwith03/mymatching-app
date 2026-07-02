import {
  MapPin,
  ShieldCheck,
  Loader,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface CheckInInitialProps {
  handleGpsCheckIn: () => void;
  setStep: (step: any) => void;
}

export const CheckInInitial = ({
  handleGpsCheckIn,
  setStep,
}: CheckInInitialProps) => (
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
);

export const CheckInGpsChecking = () => (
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
);

export const CheckInSuccess = () => (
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
);

interface CheckInErrorProps {
  errorMessage: string;
  handleGpsCheckIn: () => void;
  setStep: (step: any) => void;
}

export const CheckInError = ({
  errorMessage,
  handleGpsCheckIn,
  setStep,
}: CheckInErrorProps) => (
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
);

interface CheckInPinFallbackProps {
  pin: string;
  setPin: (pin: string) => void;
  pinCheckInMutation: any;
  handlePinSubmit: () => void;
  errorMessage: string;
}

export const CheckInPinFallback = ({
  pin,
  setPin,
  pinCheckInMutation,
  handlePinSubmit,
  errorMessage,
}: CheckInPinFallbackProps) => (
  <div className="text-center space-y-8">
    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
      <ShieldCheck size={36} />
    </div>

    <div className="space-y-3">
      <h1 className="text-2xl font-black text-text-primary tracking-tight uppercase">
        Manual Check-In
      </h1>
      <p className="text-xs font-medium text-text-secondary leading-relaxed">
        Ask the host for the 6-digit PIN to manually verify your attendance.
      </p>
    </div>

    <div className="space-y-4">
      <input
        type="text"
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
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
);
