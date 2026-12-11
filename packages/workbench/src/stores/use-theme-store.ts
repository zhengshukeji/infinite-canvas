import type { PluginAppearance } from "@infinite-canvas/plugin-sdk";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeName = "light" | "dark";
type ThemePreference = ThemeName | "system";

type ThemeStore = {
    baseTheme: ThemePreference;
    theme: ThemeName;
    appearance: PluginAppearance | null;
    selection: string | null;
    setTheme: (theme: ThemeName) => void;
};

// 网页入口可固定浅色，本地版继续使用原有主题偏好。
export const fixedLightTheme = typeof document !== "undefined" && document.documentElement.dataset.fixedTheme === "light";

const defaultTheme: ThemePreference = typeof document !== "undefined" && document.documentElement.dataset.defaultTheme === "system"
    ? "system"
    : "dark";

export const systemDarkMode = !fixedLightTheme && typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : undefined;

export function resolveBaseTheme(preference: ThemePreference): ThemeName {
    if (fixedLightTheme) return "light";
    if (preference === "system") return systemDarkMode?.matches ? "dark" : "light";
    return preference;
}

export const useThemeStore = create<ThemeStore>()(
    persist(
        (set) => ({
            baseTheme: defaultTheme,
            theme: resolveBaseTheme(defaultTheme),
            appearance: null,
            selection: null,
            setTheme: (baseTheme) => set({ baseTheme, selection: null }),
        }),
        {
            name: "infinite-canvas-v1:theme_store",
            version: 1,
            partialize: ({ baseTheme, selection }) => ({ ...(baseTheme === "system" ? {} : { baseTheme }), selection }),
        },
    ),
);
