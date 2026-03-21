// ไฟล์นี้กำหนด OAuth 2.0 configuration สำหรับ Google API
// ข้อมูลนี้ใช้เชื่อมต่อกับ Google Identity Services

import { isDevMode } from '@angular/core';
// isDevMode() return true ถ้ารันใน development mode (ng serve)
// return false ถ้า build production (ng build)

import { OauthClientConfiguration } from './types/services';
// TypeScript interface สำหรับ OAuth configuration

export const googleOauthConfig: OauthClientConfiguration = {
  name: 'google',
  // ชื่อ provider ใช้เป็น key ใน localStorage key prefix

  id: '209689905225-dj1bo29m0c7or5926cv4bb1nu5aru0cv.apps.googleusercontent.com',
  // Google OAuth 2.0 Client ID
  // ได้จาก Google Cloud Console → API & Services → Credentials

  secret: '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',
  // Client Secret (สำหรับ exchange authorization code เป็น access token)
  // NOTE: ปกติไม่ควรเก็บ secret บน frontend แต่เป็น demo project

  tokenUrl: 'https://oauth2.googleapis.com/token',
  // Endpoint ของ Google สำหรับ exchange code เป็น token (Token Endpoint)

  authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  // Endpoint ของ Google สำหรับ redirect user ไป login (Authorization Endpoint)

  redirectUrl: isDevMode()
    ? 'http://localhost:4200/google/authorization'
    // development: redirect กลับ localhost
    : 'https://camt-mmit.github.io/2025-02-954447-001-lab-11-asynchronous-http-requesting-662110004/google/authorization',
    // production: redirect กลับ GitHub Pages URL ของตัวเอง (student ID: 662110004)
  // หลัง login Google จะ redirect กลับมาที่ URL นี้พร้อม authorization code
};



