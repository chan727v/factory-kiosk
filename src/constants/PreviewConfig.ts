// Next.js용 미리보기 설정
export const PREVIEW_CONFIG = {
    WIDTH: 768,     // 미리보기 기본 너비
    HEIGHT: 768 * (50800 / 101600)  // 프린터 비율에 맞춘 높이
} as const; 