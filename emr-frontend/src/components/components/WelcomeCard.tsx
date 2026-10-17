import { useEffect, useState } from "react";

type WelcomeCardProps = {
    username?: string;
    subtitle?: string;
    className?: string;
};

type Period = "morning" | "afternoon" | "evening" | "night";

function getPeriod(hour: number): Period {
    if (hour >= 5 && hour < 12) return "morning";
    if (hour >= 12 && hour < 17) return "afternoon";
    if (hour >= 17 && hour < 21) return "evening";
    return "night";
}

const GREETING: Record<Period, string> = {
    morning: "Good morning",
    afternoon: "Good afternoon",
    evening: "Good evening",
    night: "Good night",
};

/* -------------------------------------------------------------------------- */
/* Vector illustration (original artwork, no external assets)                 */
/* -------------------------------------------------------------------------- */

function WelcomeIllustration({ period }: { period: Period }) {
    const isNight = period === "night";
    const isEvening = period === "evening";

    const sky = isNight ? "#1e293b" : isEvening ? "#fdba74" : "#bae6fd";
    const hillBack = isNight ? "#334155" : isEvening ? "#fb923c" : "#86efac";
    const hillFront = isNight ? "#1e3a34" : isEvening ? "#16a34a" : "#22c55e";

    return (
        <svg
            viewBox="0 0 220 140"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label={`${GREETING[period]} illustration`}
            className="h-full w-full"
        >
            {/* Sky */}
            <rect width="220" height="140" rx="16" fill={sky} />

            {/* Sun or moon */}
            {isNight ? (
                <g>
                    <circle cx="165" cy="38" r="18" fill="#fef9c3" />
                    <circle cx="173" cy="32" r="16" fill={sky} />
                    <circle cx="40" cy="30" r="1.8" fill="#fff" />
                    <circle cx="80" cy="18" r="1.4" fill="#fff" />
                    <circle cx="120" cy="40" r="1.6" fill="#fff" />
                    <circle cx="195" cy="75" r="1.4" fill="#fff" />
                    <circle cx="25" cy="65" r="1.2" fill="#fff" />
                </g>
            ) : (
                <g>
                    <circle cx="165" cy={isEvening ? 62 : 38} r="26" fill="#fde68a" opacity="0.5" />
                    <circle cx="165" cy={isEvening ? 62 : 38} r="17" fill="#facc15" />
                </g>
            )}

            {/* Clouds (hidden at night) */}
            {!isNight && (
                <g fill="#ffffff" opacity="0.9">
                    <ellipse cx="55" cy="40" rx="22" ry="9" />
                    <ellipse cx="72" cy="35" rx="14" ry="8" />
                    <ellipse cx="120" cy="62" rx="16" ry="6" />
                    <ellipse cx="132" cy="58" rx="10" ry="5" />
                </g>
            )}

            {/* Hills */}
            <path d="M0 105 Q50 70 105 98 T220 88 V140 H0 Z" fill={hillBack} />
            <path d="M0 122 Q60 98 120 118 T220 110 V140 H0 Z" fill={hillFront} />

            {/* Friendly waving character */}
            <g transform="translate(88 58)">
                {/* arm (waving) */}
                <path
                    d="M-6 28 Q-22 20 -20 6"
                    stroke="#f87171"
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                >
                    <animateTransform
                        attributeName="transform"
                        type="rotate"
                        values="-8 -6 28; 12 -6 28; -8 -6 28"
                        dur="1.4s"
                        repeatCount="indefinite"
                    />
                </path>
                {/* body */}
                <ellipse cx="14" cy="34" rx="22" ry="26" fill="#f87171" />
                {/* leaf on top */}
                <path d="M14 8 Q8 -4 20 -6 Q22 4 14 8 Z" fill="#4ade80" />
                {/* cheeks */}
                <circle cx="2" cy="38" r="4" fill="#fca5a5" />
                <circle cx="26" cy="38" r="4" fill="#fca5a5" />
                {/* eyes */}
                <circle cx="6" cy="30" r="2.6" fill="#1f2937" />
                <circle cx="22" cy="30" r="2.6" fill="#1f2937" />
                {/* smile */}
                <path d="M8 42 Q14 48 20 42" stroke="#1f2937" strokeWidth="2" fill="none" strokeLinecap="round" />
                {/* right arm */}
                <path d="M34 34 Q42 40 40 48" stroke="#f87171" strokeWidth="6" strokeLinecap="round" fill="none" />
                {/* feet */}
                <ellipse cx="6" cy="60" rx="6" ry="3" fill="#ef4444" />
                <ellipse cx="22" cy="60" rx="6" ry="3" fill="#ef4444" />
            </g>
        </svg>
    );
}

/* -------------------------------------------------------------------------- */
/* Welcome card                                                               */
/* -------------------------------------------------------------------------- */

export default function WelcomeCard({
    username,
    subtitle = "Jump to a module.",
    className = "",
}: WelcomeCardProps) {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const period = getPeriod(now.getHours());

    const time = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });

    const date = now.toLocaleDateString([], {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    });

    return (
        <section
            className={`flex flex-col-reverse items-center justify-between gap-6 rounded-lg border bg-card p-5 shadow-sm sm:flex-row ${className}`}
        >
            <div className="w-full flex-1">
                <p className="text-sm text-muted-foreground">{GREETING[period]}</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                    Welcome, {username ?? "User"}!
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>

                <div className="mt-4">
                    <p className="font-mono text-3xl font-semibold tracking-tight" aria-live="off">
                        {time}
                    </p>
                    <p className="text-xs text-muted-foreground">{date}</p>
                </div>
            </div>

            <div className="h-32 w-full max-w-[220px] shrink-0 sm:h-36">
                <WelcomeIllustration period={period} />
            </div>
        </section>
    );
}
