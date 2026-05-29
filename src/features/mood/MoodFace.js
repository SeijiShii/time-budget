import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** ムード表情の自作 SVG(絵文字不使用、design-system §7)。色はムードトークン追従。 */
export function MoodFace({ mood, size = 32 }) {
    // 口の形でムードを表現(下向き弧=残念 〜 上向き弧=良い)
    const mouth = {
        very_bad: 'M8 17 Q12 12 16 17',
        bad: 'M8 16 Q12 14 16 16',
        normal: 'M8 15 L16 15',
        good: 'M8 14 Q12 17 16 14',
        very_good: 'M8 13 Q12 19 16 13',
    };
    const color = `var(--mood-${mood.replace('_', '-')})`;
    return (_jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", role: "img", "aria-hidden": "true", children: [_jsx("circle", { cx: "12", cy: "12", r: "11", fill: color, opacity: "0.18" }), _jsx("circle", { cx: "12", cy: "12", r: "11", fill: "none", stroke: color, strokeWidth: "1.6" }), _jsx("circle", { cx: "9", cy: "10", r: "1.3", fill: color }), _jsx("circle", { cx: "15", cy: "10", r: "1.3", fill: color }), _jsx("path", { d: mouth[mood], fill: "none", stroke: color, strokeWidth: "1.8", strokeLinecap: "round" })] }));
}
