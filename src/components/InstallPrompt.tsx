import { useEffect, useState } from "react";
import { Download, X, Share, ExternalLink } from "lucide-react";

const DISMISSED_KEY = "safari-atlas:install-dismissed";

// Type for the deferred Chrome install prompt event.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) && !(window as Window & { MSStream?: unknown }).MSStream;
}

// Detect in-app browsers (Facebook, Instagram, WhatsApp via webkit-shim, etc.)
// These cannot Add to Home Screen at all — the user MUST open in Safari first.
function isInAppBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /FBAN|FBAV|Instagram|Line|MicroMessenger|GSA\/|Twitter|TikTok|Snapchat/i.test(ua);
}

// Real Safari on iOS — not Chrome (CriOS), Firefox (FxiOS), or Edge (EdgiOS).
function isRealSafariOnIos(): boolean {
  if (!isIos()) return false;
  const ua = navigator.userAgent;
  if (isInAppBrowser()) return false;
  if (/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser|DuckDuckGo/i.test(ua)) return false;
  return /Safari/.test(ua);
}

function wasDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

type Mode = null | "android" | "ios-safari" | "ios-other-browser";

export function InstallPrompt() {
  const [mode, setMode] = useState<Mode>(null);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isStandalone() || wasDismissed()) return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setMode("android");
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    if (isIos()) {
      if (isRealSafariOnIos()) {
        setMode("ios-safari");
      } else {
        setMode("ios-other-browser");
      }
    }

    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  const dismiss = () => {
    try { window.localStorage.setItem(DISMISSED_KEY, "1"); } catch { /* ignore */ }
    setMode(null);
    setShowHelp(false);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setMode(null);
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      /* ignore */
    }
  };

  if (!mode) return null;

  return (
    <>
      <div className="fixed inset-x-0 bottom-[88px] z-[1500] mx-auto w-[calc(100%-1.5rem)] max-w-md rounded-xl border border-primary/30 bg-card/95 p-3 shadow-xl backdrop-blur">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Download className="h-4 w-4" />
          </div>
          <div className="flex-1 text-sm">
            <p className="font-serif text-base text-primary">Add Safari Atlas to your home screen</p>

            {mode === "android" && (
              <>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Install it for one-tap access to the field guide.
                </p>
                <button
                  onClick={install}
                  className="mt-2 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-soft hover:bg-primary/90"
                >
                  Install
                </button>
              </>
            )}

            {mode === "ios-safari" && (
              <>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Keep the lodges of Africa one tap away.
                </p>
                <button
                  onClick={() => setShowHelp(true)}
                  className="mt-2 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-soft hover:bg-primary/90"
                >
                  Show me how
                </button>
              </>
            )}

            {mode === "ios-other-browser" && (
              <>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  &quot;Add to Home Screen&quot; on iPhone only works in <strong className="text-foreground">Safari</strong>.
                  You&apos;re not in Safari right now.
                </p>
                <button
                  onClick={() => setShowHelp(true)}
                  className="mt-2 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-soft hover:bg-primary/90"
                >
                  Show me how
                </button>
              </>
            )}
          </div>
          <button
            onClick={dismiss}
            aria-label="Dismiss install prompt"
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Step-by-step help modal */}
      {showHelp && (
        <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-black/60 px-3 pb-6 backdrop-blur-sm sm:items-center sm:pb-0">
          <div className="relative w-full max-w-md rounded-2xl border-2 border-primary/40 bg-card p-5 shadow-2xl">
            <button
              onClick={() => setShowHelp(false)}
              aria-label="Close"
              className="absolute right-3 top-3 rounded-full bg-black/10 p-2 text-foreground hover:bg-black/20"
              style={{ touchAction: "manipulation" }}
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="font-serif text-lg text-primary">
              {mode === "ios-other-browser" ? "Open in Safari first" : "Add to Home Screen"}
            </h3>

            {mode === "ios-other-browser" ? (
              <div className="mt-3 space-y-3 text-sm">
                <p className="text-foreground/80">
                  Add to Home Screen on iPhone only works inside <strong>Safari</strong>.
                  You&apos;re currently in {isInAppBrowser() ? "an in-app browser (Facebook/Instagram/WhatsApp/etc.)" : "a different browser (Chrome/Firefox/Edge)"}.
                </p>
                <ol className="ml-5 list-decimal space-y-2 text-sm text-foreground/80">
                  <li>
                    <button
                      onClick={copyUrl}
                      className="rounded bg-primary/10 px-2 py-0.5 text-primary underline"
                    >
                      Copy this page&apos;s link
                    </button>{" "}
                    <span className="text-xs text-muted-foreground">(tap to copy)</span>
                  </li>
                  <li>
                    Open the <strong>Safari</strong> app (the blue compass icon)
                    <ExternalLink className="inline h-3 w-3 ml-1" />
                  </li>
                  <li>Tap the URL bar, paste the link, and go</li>
                  <li>Once Safari Atlas loads in Safari, follow the &quot;Add to Home Screen&quot; steps that appear there</li>
                </ol>
                <p className="rounded-md bg-secondary px-3 py-2 text-xs text-foreground/80">
                  <strong>Why?</strong> Only Safari can write apps to your home screen on iPhone — Apple doesn&apos;t allow other browsers to do this.
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-3 text-sm text-foreground/80">
                <ol className="ml-5 list-decimal space-y-3">
                  <li>
                    <span>Tap the </span>
                    <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 text-primary">
                      <Share className="h-3.5 w-3.5" /> Share
                    </span>
                    <span> button at the bottom of Safari (the square with the arrow pointing up).</span>
                  </li>
                  <li>
                    <strong>Scroll the menu down</strong> — &quot;Add to Home Screen&quot; is usually about halfway down, not at the top. It looks like a small grid icon with a + on it.
                  </li>
                  <li>
                    Tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong> in the top-right.
                  </li>
                  <li>
                    Done — close Safari and open <strong>Safari Atlas</strong> from your home screen.
                  </li>
                </ol>
                <p className="rounded-md bg-primary/5 px-3 py-2 text-xs text-foreground/70">
                  <strong>Tip:</strong> if you don&apos;t see &quot;Add to Home Screen&quot; in the share menu, you might be in Chrome/Firefox/Edge or an in-app browser instead of Safari. Apple only allows this from Safari itself.
                </p>
              </div>
            )}

            <button
              onClick={() => setShowHelp(false)}
              className="mt-4 w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft hover:bg-primary/90"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
