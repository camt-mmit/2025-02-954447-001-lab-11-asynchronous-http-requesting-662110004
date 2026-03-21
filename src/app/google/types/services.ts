// ไฟล์นี้กำหนด TypeScript interfaces สำหรับ OAuth service
// ใช้ทั่ว Google module สำหรับ type safety ของ OAuth flow

import { InjectionToken } from '@angular/core';
// InjectionToken ใช้สร้าง token สำหรับ inject value ที่ไม่ใช่ class

// =============================================================
// OAuth Client Configuration Interface
// =============================================================

export interface OauthClientConfiguration {
  readonly name: string;
  // ชื่อ provider เช่น 'google' ใช้เป็น key ใน localStorage

  readonly id: string;
  // OAuth 2.0 Client ID ที่ได้จาก Google Cloud Console

  readonly secret?: string;
  // Client Secret (optional เพราะ PKCE flow ไม่ต้องใช้ secret)

  readonly tokenUrl: string;
  // URL สำหรับ exchange code เป็น access token

  readonly authorizationUrl: string;
  // URL สำหรับ redirect user ไป login

  readonly redirectUrl: string;
  // URL ที่ Google จะ redirect กลับมาหลัง login

  readonly codeVerifierLength?: number;
  // ความยาวของ PKCE code verifier (optional, default = 64)
  // PKCE = Proof Key for Code Exchange ป้องกัน authorization code interception
}

export const OAUTH_CLIENT_CONFIGURATION = new InjectionToken<OauthClientConfiguration>(
  'oauth-configuration',
  // ชื่อ token ใช้ใน error messages
);
// Injection token สำหรับ inject OauthClientConfiguration เข้าสู่ OauthClient service
// ลงทะเบียนใน google/routes.ts ด้วย { provide: OAUTH_CLIENT_CONFIGURATION, useValue: googleOauthConfig }

// =============================================================
// Access Token Data
// =============================================================
export interface AccessTokenData {
  readonly accessToken: string;
  // Bearer token ใช้ในทุก API request ที่ต้อง authorize
  // ส่งใน Authorization header: "Bearer <accessToken>"

  readonly expiresIn: number;
  // อายุของ token เป็นวินาที (เช่น 3600 = 1 ชั่วโมง)

  readonly tokenType: string;
  // ประเภท token เช่น "Bearer"

  readonly scope: string;
  // scope ที่ได้รับ (อาจน้อยกว่าที่ขอ) เช่น "openid profile email"
}

// =============================================================
// Authorization Headers
// =============================================================
export interface AuthorizationHeaders {
  readonly Authorization: string;
  // HTTP header: "Bearer <accessToken>"
  // ส่งในทุก API request ที่ต้อง auth
}

// =============================================================
// ID Token Claims (OpenID Connect)
// =============================================================
export interface IdTokenClaims {
  // Standard OIDC Claims (ข้อมูลใน JWT id_token)

  readonly iss: string;
  // Issuer: ผู้ออก token เช่น "https://accounts.google.com"

  readonly sub: string;
  // Subject: unique user ID ของ Google account (ไม่เปลี่ยนแปลง)

  readonly aud: string | readonly string[];
  // Audience: Client ID ที่ token นี้ออกให้ (ต้อง match กับ config.id)

  readonly exp: number;
  // Expiration: Unix timestamp ที่ token หมดอายุ

  readonly iat: number;
  // Issued At: Unix timestamp ที่ออก token

  readonly auth_time?: number;
  // เวลาที่ user authenticate จริงๆ

  // Profile Claims (ข้อมูลส่วนตัวของ user)
  readonly email?: string;
  readonly email_verified?: boolean;
  // email ของ user และสถานะว่า verify แล้วหรือยัง

  readonly name?: string;
  // ชื่อเต็มของ user เช่น "John Doe"

  readonly given_name?: string;
  // ชื่อ (first name) เช่น "John"

  readonly family_name?: string;
  // นามสกุล เช่น "Doe"

  readonly picture?: string;
  // URL ของรูปโปรไฟล์ user
}
