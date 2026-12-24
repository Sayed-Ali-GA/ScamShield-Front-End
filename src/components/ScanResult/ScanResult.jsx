import { useEffect, useState } from "react";
import "./ScanResult.css";
import {
    LuShieldCheck,
    LuShieldAlert,
    LuShieldX,
    LuTriangleAlert,
    LuInfo,
    LuChevronDown,
    LuBrain,
    LuCircleCheck,
    LuExternalLink
} from "react-icons/lu";

const ORDER = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFORMATIONAL"];

const CONFIG = {
    CRITICAL: {
        label: "Critical Risk",
        headline: "Dangerous content detected",
        icon: LuShieldX
    },
    HIGH: {
        label: "High Risk",
        headline: "Potential scam detected",
        icon: LuShieldAlert
    },
    MEDIUM: {
        label: "Medium Risk",
        headline: "Proceed with caution",
        icon: LuTriangleAlert
    },
    LOW: {
        label: "Low Risk",
        headline: "No strong warning signs",
        icon: LuShieldCheck
    },
    INFORMATIONAL: {
        label: "Informational",
        headline: "No significant risk detected",
        icon: LuInfo
    }
};

// Titles the back-end uses when part of the AI analysis did not run.
const AI_FAILED = [
    "AI analysis unavailable",
    "AI link analysis unavailable",
    "Link page not analyzed"
];

const group = (findings) => {
    const groups = new Map();

    for (const finding of findings) {
        const severity = finding.severity?.toUpperCase() || "INFORMATIONAL";
        const key = `${severity}|${finding.title}`;

        if (!groups.has(key)) {
            groups.set(key, { ...finding, items: [] });
        }

        groups.get(key).items.push(finding.description);
    }

    return [...groups.values()].sort(
        (a, b) => ORDER.indexOf(a.severity?.toUpperCase()) -
            ORDER.indexOf(b.severity?.toUpperCase())
    );
};

const aiStatus = (findings) => {
    const ai = findings.filter((f) => f.source === "AIScanner");

    if (ai.some((f) => AI_FAILED.includes(f.title))) {
        return {
            label: "Incomplete",
            description: "Part of the AI analysis could not be completed.",
            status: "unavailable"
        };
    }

    if (ai.length) {
        return {
            label: "Completed",
            description: "AI analysis has been completed.",
            status: "completed"
        };
    }

    return {
        label: "No findings",
        description: "No AI findings were generated.",
        status: "neutral"
    };
};

const parseSafeBrowsing = (description) => {
    const text = String(description ?? "");

    const match = text.match(
        /Google Safe Browsing flagged (?:this URL:\s*)?(\S+?)\s*\(Unsafe:\s*\[([^\]]*)\]\)/i
    );

    if (!match) return null;

    const threats = [...match[2].matchAll(/"([^"]+)"/g)]
        .map((item) => item[1]);

    const explanations = {
        SOCIAL_ENGINEERING:
            "This link may attempt to trick users into revealing sensitive information or taking unsafe actions.",
        MALWARE:
            "This link has been associated with malicious software.",
        UNWANTED_SOFTWARE:
            "This link has been associated with unwanted software.",
        POTENTIALLY_HARMFUL_APPLICATION:
            "This link has been associated with a potentially harmful application."
    };

    return {
        url: match[1].replace(/[.,;]+$/, ""),
        threats,
        explanation: threats.length
            ? threats.map((threat) => explanations[threat]).filter(Boolean).join(" ")
            : "Google Safe Browsing identified this URL as unsafe."
    };
};

const getThreatLabel = (threat) =>
    threat.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (char) =>
        char.toUpperCase()
    );

const FindingDescription = ({ item, source }) => {
    const safeBrowsing = parseSafeBrowsing(item);

    if (safeBrowsing) {
        return (
            <div className="finding-evidence">
                <div className="evidence-source">
                    <span className="evidence-source-dot" />
                    <span>{source || "Google Safe Browsing"}</span>
                </div>

                <p className="evidence-description">
                    {safeBrowsing.explanation}
                </p>

                <div className="evidence-field">
                    <span className="evidence-label">Detected URL</span>
                    <div className="evidence-url">
                        <span dir="ltr">{safeBrowsing.url}</span>
                        <LuExternalLink size={15} />
                    </div>
                </div>

                {safeBrowsing.threats.length > 0 && (
                    <div className="evidence-field">
                        <span className="evidence-label">Threat classification</span>
                        <div className="evidence-threats">
                            {safeBrowsing.threats.map((threat) => (
                                <span className="threat-tag" key={threat}>
                                    {getThreatLabel(threat)}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <p className="finding-description" dir="auto">
            {String(item ?? "")}
        </p>
    );
};

// Counts from 0 up to the target score.
const useCountUp = (target, duration = 1200) => {
    const [value, setValue] = useState(0);

    useEffect(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const start = performance.now();
        let frame;

        const tick = (now) => {
            const progress = reduce
                ? 1
                : Math.max(0, Math.min((now - start) / duration, 1));

            // Fast at the start, slower near the end.
            setValue(Math.round(target * (1 - (1 - progress) ** 3)));

            if (progress < 1) frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [target, duration]);

    return value;
};

const ScanResult = ({ result, error }) => {
    const score = Math.max(
        0,
        Math.min(100, Number(result?.riskAssessment?.score) || 0)
    );
    const shownScore = useCountUp(score);

    if (error) {
        return (
            <div className="scan-error" role="alert">
                <LuTriangleAlert />
                <div>
                    <strong>Scan failed</strong>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    if (!result) return null;

    const {
        riskAssessment,
        findings = [],
        scanType
    } = result;

    const level = riskAssessment?.riskLevel?.toUpperCase();
    const config = CONFIG[level] || CONFIG.INFORMATIONAL;
    const VerdictIcon = config.icon;

    const groupedFindings = group(findings);

    const counts = ORDER.reduce((acc, severity) => {
        acc[severity] = findings.filter(
            (f) => f.severity?.toUpperCase() === severity
        ).length;
        return acc;
    }, {});

    const ai = aiStatus(findings);

    // SMS and Email always use the AI; URL and QR only for unknown domains.
    const showAi = scanType === "SMS" || scanType === "EMAIL" ||
        findings.some((f) => f.source === "AIScanner");

    return (
        <section className="scan-result">

            {riskAssessment && (
                <div className={`risk-overview ${level?.toLowerCase() || "informational"}`}>
                    <div className="risk-header">
                        <div className="risk-icon">
                            <VerdictIcon size={23} />
                        </div>

                        <div className="risk-heading">
                            <span className="section-label">SCAN ASSESSMENT</span>
                            <h2>{config.headline}</h2>
                            <p>{config.label}</p>
                        </div>

                        <div className="risk-score">
                            <strong>{shownScore}</strong>
                            <span>/100</span>
                        </div>
                    </div>

                    <div className="score-progress">
                        <div className="score-progress-info">
                            <span>Risk score</span>
                            <strong>{shownScore}%</strong>
                        </div>

                        <div
                            className="score-track"
                            role="progressbar"
                            aria-valuenow={score}
                            aria-valuemin="0"
                            aria-valuemax="100"
                            aria-label="Risk score"
                        >
                            <div
                                className="score-fill"
                                style={{ width: `${shownScore}%`, transition: "none" }}
                            />
                        </div>
                    </div>
                </div>
            )}

            <div className="analysis-overview">
                <div className="analysis-heading">
                    <div>
                        <span className="section-label">SCAN REPORT</span>
                        <h3>Analysis Overview</h3>
                    </div>

                    <LuCircleCheck size={24} />
                </div>

                <div className="analysis-stats">
                    <div className="analysis-stat">
                        <span>Total Findings</span>
                        <strong>{findings.length}</strong>
                    </div>

                    <div className="analysis-stat">
                        <span>High Priority</span>
                        <strong>{counts.CRITICAL + counts.HIGH}</strong>
                    </div>

                    <div className="analysis-stat">
                        <span>Informational</span>
                        <strong>{counts.INFORMATIONAL}</strong>
                    </div>
                </div>

                {showAi && (
                    <div className={`ai-status ${ai.status}`}>
                        <div className="ai-icon">
                            <LuBrain size={19} />
                        </div>

                        <div className="ai-info">
                            <strong>AI Analysis</strong>
                            <span>{ai.description}</span>
                        </div>

                        <span className="ai-label">{ai.label}</span>
                    </div>
                )}
            </div>

            <div className="findings-section">
                <div className="findings-heading">
                    <div>
                        <span className="section-label">DETAILED RESULTS</span>
                        <h3>Security Findings</h3>
                    </div>

                    <span className="findings-total">
                        {findings.length} results
                    </span>
                </div>

                {groupedFindings.length === 0 ? (
                    <div className="empty-findings">
                        <LuCircleCheck size={24} />
                        <strong>No security findings</strong>
                        <p>No issues were identified during this scan.</p>
                    </div>
                ) : (
                    <div className="findings-list">
                        {groupedFindings.map((finding) => {
                            const severity =
                                finding.severity?.toUpperCase() || "INFORMATIONAL";

                            const Icon = CONFIG[severity]?.icon || LuInfo;

                            return (
                                <details
                                    className={`finding-card ${severity.toLowerCase()}`}
                                    key={`${severity}|${finding.title}`}
                                    open={severity !== "INFORMATIONAL"}
                                >
                                    <summary className="finding-summary">
                                        <div className="finding-icon">
                                            <Icon size={19} />
                                        </div>

                                        <div className="finding-main">
                                            <div className="finding-meta">
                                                <span className="finding-tag">
                                                    {severity.toLowerCase()}
                                                </span>

                                                {finding.items.length > 1 && (
                                                    <span className="finding-count">
                                                        {finding.items.length} occurrences
                                                    </span>
                                                )}
                                            </div>

                                            <h4 dir="auto">{finding.title}</h4>
                                        </div>

                                        <LuChevronDown className="finding-chevron" />
                                    </summary>

                                    <div className="finding-content">
                                        <div className="finding-divider" />

                                        <div className="finding-descriptions">
                                            {finding.items.map((item, index) => (
                                                <FindingDescription
                                                    key={index}
                                                    item={item}
                                                    source={finding.source}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </details>
                            );
                        })}
                    </div>
                )}
            </div>

        </section>
    );
};

export default ScanResult;