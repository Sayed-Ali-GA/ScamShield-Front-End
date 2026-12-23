
import { useEffect, useState } from "react";
import { LuMoon, LuSun } from "react-icons/lu";

const ThemeToggle = () => {
    const [theme, setTheme] = useState(() => {
        try {
            return localStorage.getItem("theme") || document.documentElement.dataset.theme || "light";
        } catch {
            return document.documentElement.dataset.theme || "light";
        }
    });

    const dark = theme === "dark";

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        document.querySelector('meta[name="theme-color"]')?.setAttribute(
            "content",
            dark ? "#101012" : "#f6f6f7"
        );
    }, [theme, dark]);

    const toggle = () => {
        const next = dark ? "light" : "dark";
        setTheme(next);

        try {
            localStorage.setItem("theme", next);
        } catch {}
    };

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
            {dark ? <LuSun aria-hidden="true" /> : <LuMoon aria-hidden="true" />}
        </button>
    );
};

export default ThemeToggle;
