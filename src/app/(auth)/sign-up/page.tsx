"use client";

import { useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FiGift } from "react-icons/fi";
import SpotlightCard from "@/components/SpotlightCard";
import { authClient } from "@/lib/auth-client";

const providers = [{ id: "google", label: "Google", Icon: FcGoogle }] as const;

type ProviderId = (typeof providers)[number]["id"];

const errorMessages: Record<string, string> = {
  access_denied: "Sign-in was cancelled. Try again when you’re ready.",
  account_not_linked:
    "This email already has an account. Sign in the way you did before.",
  signup_disabled: "New signups are closed right now.",
};

const fallbackError = "We couldn’t sign you in. Please try again.";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

const SignUpPage = () => {
  const [loading, setLoading] = useState<ProviderId | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Errors from Google or the callback come back as ?error=code
    const code = new URLSearchParams(window.location.search).get("error");
    if (code) {
      setError(errorMessages[code] ?? fallbackError);
      window.history.replaceState(null, "", window.location.pathname);
    }

    // Stop the spinner if the browser restores this page on "Back"
    const reset = (e: PageTransitionEvent) => {
      if (e.persisted) setLoading(null);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handleProvider = async (id: ProviderId) => {
    setLoading(id);
    setError(null);

    try {
      const { error } = await authClient.signIn.social({
        provider: id,
        callbackURL: "/", // where to go after signing in
        errorCallbackURL: window.location.pathname,
      });

      if (error) {
        setError(
          error.status === 429
            ? "Too many attempts. Wait a moment and try again."
            : fallbackError,
        );
        setLoading(null);
      }
      // On success, keep the spinner until the browser redirects
    } catch {
      setError("Network error. Check your connection and try again.");
      setLoading(null);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-black p-4">
      <div className="w-full max-w-[580px]">
        <SpotlightCard
          style={{}}
          theme="dark"
          spotlightColor="#ffffff"
          intensity={0.15}
          spotlightSize={240}
          softness={0.7}
          shape="circle"
          borderGlow={0.6}
          proximity={80}
          smoothing={0.3}
          grain={0}
          ambient={false}
          flare
        >
          <div className="form px-6 pb-8 pt-20 text-white sm:px-20">
            <div className="header mb-10 text-center">
              <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                Get started
                <br />
                with <span className="text-primary">blurrfield</span>
              </h1>
            </div>

            {error && (
              <p
                role="alert"
                className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-center text-sm text-red-300"
              >
                {error}
              </p>
            )}

            <div className="flex flex-col gap-4">
              {providers.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleProvider(id)}
                  disabled={loading !== null}
                  aria-busy={loading === id}
                  className={`relative h-14 w-full cursor-pointer disabled:cursor-wait disabled:opacity-70 rounded-2xl font-semibold transition-colors sm:text-lg ${focusRing} ${
                    id === "google"
                      ? "bg-white text-black hover:bg-neutral-200"
                      : "bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span className="absolute left-5 top-1/2 -translate-y-1/2">
                    {loading === id ? (
                      <span
                        aria-hidden
                        className="block size-6 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
                      />
                    ) : (
                      <Icon size={24} aria-hidden />
                    )}
                  </span>
                  {loading === id ? "Connecting…" : `Continue with ${label}`}
                </button>
              ))}
            </div>

            <p className="mt-6 flex items-center justify-center gap-2 text-center font-semibold text-primary">
              <FiGift aria-hidden className="shrink-0" />
              Get 50 bonus credits on signup
            </p>

            <p className="mt-16 text-center text-sm text-neutral-500">
              By continuing, you agree to the{" "}
              <a href="/terms" className="underline">
                Terms of Use
              </a>
              , acknowledge the{" "}
              <a href="/privacy" className="underline">
                Privacy Policy
              </a>{" "}
              and confirm that you are at least 18 years old.
            </p>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
};

export default SignUpPage;
