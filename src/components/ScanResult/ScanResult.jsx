import { useEffect, useState } from "react";
import "./ScanResult.css";
import {
    LuShieldCheck, LuShieldAlert, LuShieldX, LuTriangleAlert,
    LuInfo, LuPlus, LuBrain, LuCircleCheck, LuExternalLink
} from "react-icons/lu";

const ORDER = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFORMATIONAL"];

const CONFIG = {
    CRITICAL: { label: "Critical Risk", headline: "Dangerous content detected", icon: LuShieldX },
    HIGH: { label: "High Risk", headline: "Potential scam detected", icon: LuShieldAlert },
    MEDIUM: { label: "Medium Risk", headline: "Proceed with caution", icon: LuTriangleAlert },
    LOW: { label: "Low Risk", headline: "No strong warning signs", icon: LuShieldCheck },
    INFORMATIONAL: { label: "Informational", headline: "No significant risk detected", icon: LuInfo }
};

// Titles the back-end uses when part of the AI analysis did not run.
const AI_FAILED = ["AI analysis unavailable", "AI link analysis unavailable", "Link page not analyzed"];

const EXPLANATIONS = {
    SOCIAL_ENGINEERING: "This link may attempt to trick users into revealing sensitive information or taking unsafe actions.",
    MALWARE: "This link has been associated with malicious software.",
    UNWANTED_SOFTWARE: "This link has been associated with unwanted software.",
    POTENTIALLY_HARMFUL_APPLICATION: "This link has been associated with a potentially harmful application."
};

const severityOf = (f) => {
    const s = f.severity?.toUpperCase();
    return ORDER.includes(s) ? s : "INFORMATIONAL";
};

const group = (findings) => {
    const groups = new Map();
    for (const finding of findings) {
        const severity = severityOf(finding);
        const key = `${severity}|${finding.title}`;
        if (!groups.has(key)) groups.set(key, { ...finding, key, severity, items: [] });
        groups.get(key).items.push(finding.description);
    }
    return [...groups.values()].sort((a, b) => ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity));
};

const aiStatus = (findings) => {
    const ai = findings.filter((f) => f.source === "AIScanner");
    if (ai.some((f) => AI_FAILED.includes(f.title)))
        return { label: "Incomplete", description: "Part of the AI analysis could not be completed.", status: "unavailable" };
    if (ai.length)
        return { label: "Completed", description: "AI analysis has been completed.", status: "completed" };
    return { label: "No findings", description: "No AI findings were generated.", status: "neutral" };
};

const parseSafeBrowsing = (description) => {
    const match = String(description ?? "").match(
        /Google Safe Browsing flagged (?:this URL:\s*)?(\S+?)\s*\(Unsafe:\s*\[([^\]]*)\]\)/i
    );
    if (!match) return null;
    const threats = [...match[2].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    return {
        url: match[1].replace(/[.,;]+$/, ""),
        threats,
        explanation: threats.map((t) => EXPLANATIONS[t]).filter(Boolean).join(" ")
            || "Google Safe Browsing identified this URL as unsafe."
    };
};

const threatLabel = (t) => t.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Counts from 0 up to the target score.
const useCountUp = (target, duration = 2600) => {
    const [value, setValue] = useState(0);
    useEffect(() => {
        const reduce = reducedMotion();
        const start = performance.now();
        let frame;
        const tick = (now) => {
            const p = reduce ? 1 : Math.max(0, Math.min((now - start) / duration, 1));
            // Gentle start and gentle stop; unrounded so the bar glides.
            setValue(target * (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2));
            if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [target, duration]);
    return value;
};

// The risk bar: colour is uncovered as the score pin glides along it.
const RiskBar = ({ score, shown }) => (
    <div
        className="risk-bar" dir="ltr" role="meter" aria-label="Risk score"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow={score}
        style={{ "--p": shown }}
    >
        <div className="rail">
            <div className="pin"><strong>{Math.round(shown)}</strong></div>
        </div>
        <div className="track"><div className="liquid" /></div>
        <div className="zones" aria-hidden="true">
            <span>Safe</span><span>Caution</span><span>Danger</span>
        </div>
    </div>
);

const Evidence = ({ item, source }) => {
    const sb = parseSafeBrowsing(item);
    if (!sb) return <p className="evidence-text" dir="auto">{String(item ?? "")}</p>;

    return (
        <div className="evidence">
            <strong>{source || "Google Safe Browsing"}</strong>
            <p className="evidence-text">{sb.explanation}</p>
            <div className="evidence-url">
                <span dir="ltr">{sb.url}</span>
                <LuExternalLink size={15} aria-hidden="true" />
            </div>
            <div className="threats">
                {sb.threats.map((t) => <span key={t}>{threatLabel(t)}</span>)}
            </div>
        </div>
    );
};

const Finding = ({ finding, startOpen }) => {
    const [open, setOpen] = useState(startOpen);
    const Icon = CONFIG[finding.severity].icon;

    return (
        <article onPointerMove={spotlight} className={`finding ${finding.severity.toLowerCase()} ${open ? "open" : ""}`}>
            <button type="button" className="finding-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
                <Icon className="finding-icon" size={26} />
                <span className="finding-title">
                    <small>
                        {CONFIG[finding.severity].label}
                        {finding.items.length > 1 && `, ${finding.items.length} occurrences`}
                    </small>
                    <b dir="auto">{finding.title}</b>
                </span>
                <span className="finding-plus"><LuPlus size={18} /></span>
            </button>
            <div className="finding-panel">
                <div>
                    {finding.items.map((item, i) => <Evidence key={i} item={item} source={finding.source} />)}
                </div>
            </div>
        </article>
    );
};

// Lets the CSS spotlight follow the pointer.
const spotlight = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
};

const ScanResult = ({ result, error }) => {
    const [filter, setFilter] = useState("ALL");
    useEffect(() => setFilter("ALL"), [result]);
    const score = Math.max(0, Math.min(100, Number(result?.riskAssessment?.score) || 0));
    const shown = useCountUp(score);

    if (error) {
        return (
            <div className="scan-error" role="alert">
                <LuTriangleAlert size={22} />
                <div>
                    <strong>Scan failed</strong>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    if (!result) return null;

    const { riskAssessment, findings = [], scanType } = result;
    const level = riskAssessment?.riskLevel?.toUpperCase();
    const key = CONFIG[level] ? level : "INFORMATIONAL";
    const config = CONFIG[key];
    const VerdictIcon = config.icon;
    const grouped = group(findings);
    const count = (...levels) => findings.filter((f) => levels.includes(severityOf(f))).length;
    const ai = aiStatus(findings);
    const levels = ORDER.filter((l) => grouped.some((f) => f.severity === l));
    const visible = grouped.filter((f) => filter === "ALL" || f.severity === filter);
    // SMS and Email always use the AI; URL and QR only for unknown domains.
    const showAi = scanType === "SMS" || scanType === "EMAIL" || findings.some((f) => f.source === "AIScanner");

    return (
        <section className="scan-result">
            {riskAssessment && (
                <div className={`verdict ${key.toLowerCase()}`} onPointerMove={spotlight}>
                    <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
                    <div className="verdict-copy">
                        <span className="verdict-badge"><VerdictIcon size={34} /></span>
                        <h2>{config.headline}</h2>
                        <p>{config.label}</p>
                    </div>
                    <RiskBar score={score} shown={shown} />
                </div>
            )}

            <div className="block">
                <dl className="specs">
                    <div><dt>Total findings</dt><dd>{findings.length}</dd></div>
                    <div><dt>High priority</dt><dd>{count("CRITICAL", "HIGH")}</dd></div>
                    <div><dt>Informational</dt><dd>{count("INFORMATIONAL")}</dd></div>
                </dl>
                {showAi && (
                    <div className={`ai ${ai.status}`}>
                        <LuBrain size={22} />
                        <p><strong>AI Analysis</strong>{ai.description}</p>
                        <span>{ai.label}</span>
                    </div>
                )}
            </div>

            <div className="block">
                <h3 className="findings-title">Security findings</h3>
                {findings.length > 0 && (
                    <div className="spectrum" aria-hidden="true">
                        {levels.map((l) => (
                            <i key={l} className={l.toLowerCase()} style={{ flexGrow: count(l) }} />
                        ))}
                    </div>
                )}
                {levels.length > 1 && (
                    <div className="chips">
                        {["ALL", ...levels].map((l) => (
                            <button
                                type="button" key={l} aria-pressed={filter === l}
                                className={`chip ${l.toLowerCase()}`} onClick={() => setFilter(l)}
                            >
                                {l === "ALL" ? "All" : CONFIG[l].label}
                            </button>
                        ))}
                    </div>
                )}
                {grouped.length === 0 ? (
                    <div className="empty">
                        <LuCircleCheck size={40} />
                        <strong>No security findings</strong>
                        <p>No issues were identified during this scan.</p>
                    </div>
                ) : (
                    visible.map((finding, i) => (
                        <Finding
                            key={finding.key}
                            finding={finding}
                            startOpen={i === 0 && finding.severity !== "INFORMATIONAL"}
                        />
                    ))
                )}
            </div>
        </section>
    );
};

export default ScanResult;