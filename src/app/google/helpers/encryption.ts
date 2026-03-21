// ไฟล์นี้รวม utility functions สำหรับ cryptography และ encoding
// ใช้ใน OAuth 2.0 PKCE (Proof Key for Code Exchange) flow

// =============================================================
// ArrayBuffer to Base64
// =============================================================

export function arrayBufferToBase64(buffer: ArrayBuffer, safeUrl = false): string {
  // แปลง ArrayBuffer (raw bytes) เป็น Base64 string
  // ใช้หลัง sha256() เพื่อแปลง hash bytes เป็น string สำหรับส่ง URL

  const bytes = new Uint8Array(buffer);
  // แปลง ArrayBuffer เป็น Uint8Array เพื่อ iterate ผ่าน bytes

  const binary = bytes.reduce((binary, byte) => `${binary}${String.fromCharCode(byte)}`, '');
  // แปลงทุก byte เป็น character แล้ว concat กัน
  // String.fromCharCode(65) = 'A', String.fromCharCode(104) = 'h' เป็นต้น

  const base64 = btoa(binary);
  // btoa() = Binary to ASCII: แปลง binary string เป็น Base64 string

  return safeUrl ? safeURLencode(base64) : base64;
  // ถ้า safeUrl = true ให้แปลงเป็น Base64 URL-safe format ด้วย (ใช้ใน PKCE)
}

// =============================================================
// Base64 URL-safe Encoding
// =============================================================

export function safeURLencode(str: string): string {
  // แปลง Base64 ธรรมดาเป็น Base64 URL-safe
  // ปัญหา: standard Base64 ใช้ +, / และ = ซึ่งมีความหมายใน URL
  // แก้โดย: + → - , / → _ , = ลบออก

  return str.replaceAll(/\+/g, '-').replaceAll(/\//g, '_').replace(/=/g, '');
  // + ใน URL หมายถึง space ดังนั้นเปลี่ยนเป็น -
  // / ใน URL หมายถึง path separator ดังนั้นเปลี่ยนเป็น _
  // = เป็น padding ไม่จำเป็นสำหรับ OAuth
}

export function safeURLdecode(str: string): string {
  // แปลงกลับจาก Base64 URL-safe เป็น Base64 ธรรมดา
  // ใช้ตอน decode JWT id_token

  return str.replaceAll(/_/g, '/').replaceAll(/-/g, '+');
  // กลับ _ → / และ - → +
}

// =============================================================
// Random String Generator
// =============================================================

export function randomString(length: number): string {
  // สร้าง cryptographically secure random string
  // ใช้สำหรับ: PKCE code_verifier และ state code ใน OAuth flow

  // NOTE: The number of characters *must* be 64 for preventing _Modulo Bias_.
  // Modulo Bias: ถ้า charset ไม่หาร 256 ลงตัว บาง character จะมีโอกาสถูกเลือกมากกว่าปกติ
  // 64 characters หาร 256 ลงตัว (256/64=4) จึงไม่มี bias
  const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-.';

  const array = new Uint8Array(length);
  // สร้าง array ขนาด length

  crypto.getRandomValues(array);
  // เติม array ด้วย random bytes จาก browser's cryptographic RNG (CSPRNG)
  // ปลอดภัยกว่า Math.random() มาก

  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[array[i] % chars.length];
    // แปลง random byte เป็น character ใน charset
    // array[i] % 64 → index 0-63 → character ใน chars string
  }
  return result;
}

// =============================================================
// SHA-256 Hash
// =============================================================

export async function sha256(plain: string): Promise<ArrayBuffer> {
  // คำนวณ SHA-256 hash ของ string
  // ใช้สำหรับ PKCE: hash(code_verifier) = code_challenge

  const encoder = new TextEncoder();
  // TextEncoder แปลง string เป็น UTF-8 bytes

  const data = encoder.encode(plain);
  // แปลง code_verifier string เป็น Uint8Array

  return crypto.subtle.digest('SHA-256', data);
  // คำนวณ SHA-256 hash ด้วย Web Crypto API
  // return ArrayBuffer ของ hash bytes (32 bytes = 256 bits)
}

// =============================================================
// JWT Claims Extractor
// =============================================================

export function extrackJwtClaims<T>(jwt: string): T {
  // ดึง payload claims จาก JWT (JSON Web Token) id_token
  // JWT มีรูปแบบ: header.payload.signature (คั่นด้วย ".")

  const [, body] = jwt.split('.');
  // split ด้วย "." และเอาแค่ส่วนที่ 2 (index 1 = payload)
  // ส่วนที่ 1 (header) และส่วนที่ 3 (signature) ไม่ต้องใช้

  return JSON.parse(atob(safeURLdecode(body)));
  // safeURLdecode(body): แปลง URL-safe Base64 → Base64 ธรรมดา
  // atob(): Base64 decode เป็น string
  // JSON.parse(): แปลง JSON string เป็น JavaScript object
  // cast เป็น type T ที่กำหนด
}
