import { ArrowRight, Globe, Instagram, Twitter } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";

const videoSource =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_115001_bcdaa3b4-03de-47e7-ad63-ae3e392c32d4.mp4";

function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const opacityRef = useRef(0);
  const fadingOutRef = useRef(false);
  const restartTimeoutRef = useRef<number | null>(null);

  const cancelFade = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (targetOpacity: number, duration = 500) => {
      const video = videoRef.current;

      if (!video) return;

      cancelFade();

      const startOpacity = opacityRef.current;
      const distance = targetOpacity - startOpacity;
      const startTime = performance.now();

      const animate = (now: number) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const nextOpacity = startOpacity + distance * progress;

        opacityRef.current = nextOpacity;
        video.style.opacity = String(nextOpacity);

        if (progress < 1) {
          frameRef.current = requestAnimationFrame(animate);
        } else {
          opacityRef.current = targetOpacity;
          video.style.opacity = String(targetOpacity);
          frameRef.current = null;
        }
      };

      frameRef.current = requestAnimationFrame(animate);
    },
    [cancelFade],
  );

  const handleVideoReady = useCallback(() => {
    fadeTo(1);
  }, [fadeTo]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;

    if (!video || !Number.isFinite(video.duration)) return;

    const secondsRemaining = video.duration - video.currentTime;

    if (secondsRemaining <= 0.55 && !fadingOutRef.current) {
      fadingOutRef.current = true;
      fadeTo(0);
    }
  }, [fadeTo]);

  const handleEnded = useCallback(() => {
    const video = videoRef.current;

    if (!video) return;

    cancelFade();
    opacityRef.current = 0;
    video.style.opacity = "0";

    if (restartTimeoutRef.current !== null) {
      window.clearTimeout(restartTimeoutRef.current);
    }

    restartTimeoutRef.current = window.setTimeout(() => {
      const currentVideo = videoRef.current;

      if (!currentVideo) return;

      fadingOutRef.current = false;
      currentVideo.currentTime = 0;
      void currentVideo.play();
      fadeTo(1);
    }, 100);
  }, [cancelFade, fadeTo]);

  useEffect(() => {
    return () => {
      cancelFade();

      if (restartTimeoutRef.current !== null) {
        window.clearTimeout(restartTimeoutRef.current);
      }
    };
  }, [cancelFade]);

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-black">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full translate-y-[17%] object-cover opacity-0"
        src={videoSource}
        autoPlay
        muted
        playsInline
        preload="auto"
        onLoadedData={handleVideoReady}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      <div className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.10),transparent_38%),linear-gradient(180deg,rgba(0,0,0,0.15),rgba(0,0,0,0.72))]" />

      <nav className="relative z-20 px-6 py-6">
        <div className="liquid-glass mx-auto flex max-w-5xl items-center justify-between rounded-full px-6 py-3">
          <div className="flex items-center gap-8">
            <a href="/" className="flex items-center gap-2 text-lg font-semibold text-white" aria-label="Asme home">
              <Globe size={24} aria-hidden="true" />
              <span>Asme</span>
            </a>

            <div className="hidden items-center gap-8 md:flex">
              {["Features", "Pricing", "About"].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="text-sm font-medium text-white/80 transition-colors hover:text-white"
                >
                  {item}
                </a>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button type="button" className="text-sm font-medium text-white">
              Sign Up
            </button>
            <button type="button" className="liquid-glass rounded-full px-6 py-2 text-sm font-medium text-white">
              Login
            </button>
          </div>
        </div>
      </nav>

      <section className="relative z-10 flex flex-1 -translate-y-[20%] flex-col items-center justify-center px-6 py-12 text-center">
        <h1
          className="mb-8 whitespace-nowrap text-5xl tracking-tight text-white md:text-6xl lg:text-7xl"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          Built for the curious
        </h1>

        <div className="w-full max-w-xl space-y-4">
          <form className="liquid-glass flex items-center gap-3 rounded-full py-2 pl-6 pr-2">
            <input
              type="email"
              placeholder="Enter your email"
              aria-label="Email address"
              className="min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-white/40"
            />
            <button type="submit" className="rounded-full bg-white p-3 text-black" aria-label="Submit email">
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </form>

          <p className="px-4 text-sm leading-relaxed text-white">
            Stay updated with the latest news and insights. Subscribe to our newsletter today and never miss out on
            exciting updates.
          </p>

          <button
            type="button"
            className="liquid-glass rounded-full px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-white/5"
          >
            Read the manifesto
          </button>
        </div>
      </section>

      <footer className="relative z-10 flex justify-center gap-4 pb-12">
        {[
          { label: "Instagram", icon: Instagram },
          { label: "Twitter", icon: Twitter },
          { label: "Website", icon: Globe },
        ].map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            className="brand-icon-button liquid-glass rounded-full p-4 text-white/80 transition-all hover:bg-white/5 hover:text-white"
          >
            <Icon size={20} aria-hidden="true" />
          </button>
        ))}
      </footer>
    </main>
  );
}

export default App;
