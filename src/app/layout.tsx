'use client'
import {AuthProvider} from "@/app/AuthContext";
import React from "react";
import './globals.css';
import {useInputControl} from "@/hooks/useInputControl";

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  // 로그인 페이지를 제외한 모든 페이지에서 입력 차단
  useInputControl({
    allowedPaths: ['/login'],
    blockScanner: true,
    blockKeyboard: false
  });

  return (
    <html lang="ko">
      <head>
          <meta name="viewport" content="width=1080, height=1920, initial-scale=1.0"/>
          <title>FACTORY-KIOSK</title>
      </head>
      <body>
          <AuthProvider>
            {children}
          </AuthProvider>
      </body>
    </html>
  )
}