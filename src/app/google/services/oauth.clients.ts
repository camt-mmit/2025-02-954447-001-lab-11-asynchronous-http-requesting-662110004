// ไฟล์นี้คือ OAuth 2.0 Client Service
// จัดการ flow ทั้งหมด: Authorization Code + PKCE, Token Exchange, Token Refresh, Token Storage

import { HttpClient, HttpErrorResponse } from '@angular/common/http';
// HttpClient สำหรับ HTTP requests (exchange code เป็น token)
// HttpErrorResponse type ของ error จาก Angular HttpClient

import {
  APP_ID,
  Injectable,
  Resource,
  computed,
  inject,
  resource,
  signal,
  untracked,
} from '@angular/core';
// APP_ID: Angular application ID ใช้เป็น prefix ของ localStorage keys
// Injectable: decorator ทำให้ class inject ได้
// Resource: type ของ Angular resource
// computed: signal ที่คำนวณจากอื่น
// inject: DI function
// resource: สร้าง async resource
// signal: reactive state
// untracked: รัน code โดยไม่ register ใน signal tracking

import { Router } from '@angular/router';
// Router สำหรับ navigate หลัง login สำเร็จ

import { catchError, firstValueFrom, throwError } from 'rxjs';
// catchError: จัดการ error ใน Observable
// firstValueFrom: แปลง Observable เป็น Promise (รับแค่ค่าแรก)
// throwError: สร้าง error Observable

import { arrayBufferToBase64, extrackJwtClaims, randomString, sha256 } from '../helpers';
// crypto helpers สำหรับ PKCE

import {
  AccessTokenData,
  AuthorizationHeaders,
  IdTokenClaims,
  OAUTH_CLIENT_CONFIGURATION,
} from '../types/services';
// types และ injection token

// =============================================================
// Custom Error Classes
// =============================================================

export interface OauthErrorDetails {
  readonly error: string;              // error code เช่น "invalid_grant"
  readonly error_description: string;  // คำอธิบาย error
}

export interface OauthErrorCause {
  readonly details: OauthErrorDetails;
  readonly source?: unknown; // original error (ถ้ามี)
}

export class OauthError extends Error {
  // Custom error class สำหรับ OAuth errors
  override readonly cause!: OauthErrorCause;

  constructor(details: OauthErrorDetails, source?: Error) {
    super(details.error_description, {
      cause: {
        details,
        ...(source ? { source } : {}),
      } satisfies OauthErrorCause,
    });

    this.name = details.error;
    // ชื่อ error เช่น "invalid_grant"

    if ('captureStackTrace' in Error) {
      (Error.captureStackTrace as (...args: unknown[]) => unknown)(this, this.constructor);
      // V8 engine: จัดการ stack trace ให้ชัดเจนขึ้น (ไม่รวม constructor ใน trace)
    }
  }
}

export class StateNotFoundError extends OauthError {
  // Error เมื่อ state code ไม่พบใน localStorage (อาจหมดอายุหรือถูกแก้ไข)
  constructor(stateCode: string) {
    super({
      error: 'state_not_found',
      error_description: `state '${stateCode}' not found`,
    });
  }
}

export class AccessTokenNotFoundError extends OauthError {
  // Error เมื่อไม่มี access token (ยังไม่ login หรือ token หมดอายุ)
  constructor(message?: string) {
    super({
      error: 'access_token_not_found',
      error_description: message ?? 'access token not found',
    });
  }
}

export class IdTokenNotFoundError extends OauthError {
  // Error เมื่อไม่มี ID token (ไม่ได้ request openid scope)
  constructor(message?: string) {
    super({
      error: 'id_token_not_found',
      error_description: message ?? 'ID token not found',
    });
  }
}

// =============================================================
// Constants
// =============================================================

const keyPrefix = 'oauth';
// prefix สำหรับ localStorage keys

const defaultCodeVerifierLength = 64;
// ความยาว default ของ PKCE code verifier (64 characters)

const stateCodeLength = 32;
// ความยาวของ state code สำหรับ CSRF protection

const stateTtl = 10 * 60 * 1_000;
// อายุของ state code = 10 นาที (milliseconds)
// หลังจากนั้น state หมดอายุและถูกลบออกจาก localStorage

const networkLatency = 10 * 1_000;
// buffer 10 วินาทีสำหรับ network latency
// token จะถูก treat ว่าหมดอายุ 10 วินาทีก่อนเวลาจริง

// =============================================================
// Internal Storage Interfaces
// =============================================================

interface AccessTokenResponse {
  // Response body จาก Google Token Endpoint
  readonly access_token: string;
  readonly expires_in: number;
  readonly token_type: string;
  readonly scope: string;
  readonly refresh_token?: string; // มีเฉพาะ first auth หรือ offline access
  readonly id_token?: string;      // มีเฉพาะ openid scope
}

interface StoredState {
  // Structure ที่เก็บใน localStorage สำหรับ OAuth state
  readonly expiresAt: number;      // Unix timestamp ที่หมดอายุ
  readonly data: {
    readonly codeVerifier: string; // PKCE code verifier
    readonly intendedUrl: string;  // URL ที่ user ต้องการไป (redirect หลัง login)
  };
}

interface StoredAccessTokenData {
  // Structure ที่เก็บ access token ใน localStorage
  readonly expiresAt: number;      // Unix timestamp ที่ token หมดอายุ
  readonly data: AccessTokenData;  // token data
}

// =============================================================
// Service Class
// =============================================================

@Injectable({
  providedIn: 'root',
  // registered ที่ root level แต่ scope จำกัดด้วย route providers
})
export class OauthClient {

  private readonly config = inject(OAUTH_CLIENT_CONFIGURATION);
  // inject OAuth configuration (client ID, secret, endpoints)

  private readonly http = inject(HttpClient);
  // inject HttpClient สำหรับ token exchange HTTP request

  private readonly keyPrefix =
    `${inject(APP_ID)}-${keyPrefix}-${this.config.name}-${this.config.id}` as const;
  // สร้าง unique prefix สำหรับ localStorage keys
  // เช่น "ng-app-oauth-google-209689905225..."
  // ป้องกัน key collision ถ้ามีหลาย OAuth clients

  // -------------- START: Storage --------------

  // State Storage - เก็บ PKCE state ชั่วคราว
  private readonly stateKeyPrefix = `${this.keyPrefix}-state` as const;

  private stateKeyName<const C extends string>(code: C) {
    return `${this.stateKeyPrefix}-${code}` as const;
    // สร้าง localStorage key จาก state code
  }

  private setState(code: string, data: StoredState['data']): void {
    // บันทึก state ลง localStorage พร้อม expiry
    localStorage.setItem(
      this.stateKeyName(code),
      JSON.stringify({
        expiresAt: new Date().getTime() + stateTtl,
        // กำหนด expiry = ตอนนี้ + 10 นาที
        data,
      } satisfies StoredState),
    );
  }

  private getState(code: string): StoredState['data'] | null {
    // ดึง state จาก localStorage และลบ state ที่หมดอายุ
    const now = new Date().getTime();

    const removedKeys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key !== null && key.startsWith(this.stateKeyName(''))) {
        // หา keys ทั้งหมดที่เป็น state keys
        const storedData: StoredState | null = JSON.parse(localStorage.getItem(key) ?? 'null');
        if (storedData !== null && storedData.expiresAt < now) {
          removedKeys.push(key);
          // collect keys ที่หมดอายุ
        }
      }
    }

    removedKeys.forEach((key) => localStorage.removeItem(key));
    // ลบ state ที่หมดอายุทั้งหมด (cleanup)

    console.debug('state', this.stateKeyName(code), localStorage.getItem(this.stateKeyName(code)));
    // log state สำหรับ debugging

    return (
      (JSON.parse(localStorage.getItem(this.stateKeyName(code)) ?? 'null') as StoredState | null)
        ?.data ?? null
      // return data ถ้าพบ state, null ถ้าไม่พบ
    );
  }

  private removeState(code: string): void {
    localStorage.removeItem(this.stateKeyName(code));
    // ลบ state หลัง exchange สำเร็จ (single-use)
  }

  // AccessToken Storage
  private readonly accessTokenKeyName = `${this.keyPrefix}-access_token` as const;

  private setAccessTokenData(data: AccessTokenData): void {
    // บันทึก access token ลง localStorage พร้อม expiry
    localStorage.setItem(
      this.accessTokenKeyName,
      JSON.stringify({
        expiresAt: new Date().getTime() + data.expiresIn * 1_000 - networkLatency,
        // expiresIn เป็นวินาที แปลงเป็น ms แล้วลบ buffer 10 วินาที
        data,
      }),
    );
  }

  private getAccessTokenData(): AccessTokenData | null {
    // ดึง access token จาก localStorage ถ้ายังไม่หมดอายุ
    const now = new Date().getTime();

    const storedAccessTokenData: StoredAccessTokenData | null = JSON.parse(
      localStorage.getItem(this.accessTokenKeyName) ?? 'null',
    );

    if (storedAccessTokenData === null) {
      return null; // ไม่มี token
    }

    if (storedAccessTokenData.expiresAt < now) {
      localStorage.removeItem(this.accessTokenKeyName);
      return null; // token หมดอายุ ลบออกและ return null
    }

    return storedAccessTokenData.data; // token ยังใช้ได้
  }

  private removeAccessToken(): void {
    localStorage.removeItem(this.accessTokenKeyName);
  }

  // RefreshToken Storage
  private readonly refreshTokenKeyName = `${this.keyPrefix}-refresh_token` as const;

  private setRefreshToken(data: string): void {
    // บันทึก refresh token (ไม่มี expiry เพราะใช้ได้นาน)
    localStorage.setItem(this.refreshTokenKeyName, data);
  }

  private getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenKeyName);
  }

  private removeRefreshToken(): void {
    localStorage.removeItem(this.refreshTokenKeyName);
  }

  // IdToken Storage
  private readonly idTokenKeyName = `${this.keyPrefix}-id_token` as const;
  private readonly idTokenClaimsKeyName = `${this.keyPrefix}-id_token-claims` as const;

  private setIdToken(data: string): void {
    // บันทึก JWT id_token และ extract claims ออกมาเก็บแยก
    localStorage.setItem(this.idTokenKeyName, data);

    const claims: IdTokenClaims = {
      ...JSON.parse(localStorage.getItem(this.idTokenClaimsKeyName) ?? '{}'),
      // merge claims เดิม (ถ้ามี)
      ...extrackJwtClaims<IdTokenClaims>(data),
      // merge claims ใหม่จาก token
    };
    localStorage.setItem(this.idTokenClaimsKeyName, JSON.stringify(claims));
    // บันทึก claims แยกออกมาเพื่อ access ง่าย (ไม่ต้อง decode JWT ทุกครั้ง)
  }

  private getIdToken(): string | null {
    return localStorage.getItem(this.idTokenKeyName);
  }

  private getIdTokenClaims(): IdTokenClaims | null {
    return JSON.parse(localStorage.getItem(this.idTokenClaimsKeyName) ?? 'null');
  }

  private removeIdToken(): void {
    localStorage.removeItem(this.idTokenKeyName);
    localStorage.removeItem(this.idTokenClaimsKeyName);
  }

  // -------------- END: Storage --------------

  private readonly router = inject(Router);

  // =============================================================
  // Public Methods
  // =============================================================

  async getAuthorizationCodeUrl(
    scopes: readonly string[],
    params: Readonly<Record<string, string>> = {},
  ): Promise<URL> {
    // สร้าง Authorization URL สำหรับ redirect user ไป Google login
    // รวม PKCE code_challenge และ state ป้องกัน CSRF

    const url = new URL(this.config.authorizationUrl);
    // เริ่มจาก Google Authorization Endpoint

    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
    // เพิ่ม extra params เช่น prompt='consent', access_type='offline'

    url.searchParams.set('client_id', this.config.id);
    url.searchParams.set('redirect_uri', this.config.redirectUrl);
    url.searchParams.set('response_type', 'code');
    // response_type=code = Authorization Code Flow
    url.searchParams.set('scope', scopes.join(' '));
    // scope คั่นด้วย space เช่น "openid profile email"

    const codeVerifier = randomString(this.config.codeVerifierLength ?? defaultCodeVerifierLength);
    // สร้าง PKCE code_verifier แบบ random

    url.searchParams.set('code_challenge', arrayBufferToBase64(await sha256(codeVerifier), true));
    // code_challenge = Base64URL(SHA256(code_verifier))
    url.searchParams.set('code_challenge_method', 'S256');
    // S256 = SHA-256 method

    const stateCode = randomString(stateCodeLength);
    // สร้าง state code สำหรับ CSRF protection
    this.setState(stateCode, {
      codeVerifier,
      // เก็บ code_verifier เพื่อใช้ตอน exchange
      intendedUrl: this.router.url,
      // เก็บ URL ที่ user ต้องการไป เพื่อ redirect กลับมาหลัง login
    });

    url.searchParams.set('state', stateCode);

    return url;
  }

  async requestToken(formData: FormData): Promise<AccessTokenData> {
    // ส่ง POST request ไปยัง Token Endpoint เพื่อขอ access token
    const accessTokenResponse = await firstValueFrom(
      this.http.post<AccessTokenResponse>(this.config.tokenUrl, formData).pipe(
        catchError((error) => {
          // จัดการ error จาก token endpoint
          const details: OauthErrorDetails =
            typeof error === 'undefined' || error === null || typeof error !== 'object'
              ? {
                  error: 'unknown',
                  error_description: `${error}`,
                }
              : error instanceof Error || error instanceof HttpErrorResponse
                ? ((errroResponse: Partial<OauthErrorDetails>) => ({
                    error: errroResponse?.error ?? error.name,
                    error_description: errroResponse?.error_description ?? error.message,
                  }))((error as Partial<HttpErrorResponse>).error)
                : ((error: Partial<OauthErrorDetails>) => ({
                    error: error.error ?? 'unknow',
                    error_description: error.error_description ?? JSON.stringify(error),
                  }))(error);

          return throwError(() => new OauthError(details, error));
          // wrap ใน OauthError แล้ว rethrow
        }),
      ),
    );

    const accessTokenData: AccessTokenData = {
      // แปลง response เป็น internal AccessTokenData format
      accessToken: accessTokenResponse.access_token,
      tokenType: accessTokenResponse.token_type,
      expiresIn: accessTokenResponse.expires_in,
      scope: accessTokenResponse.scope,
    };

    this.setAccessTokenData(accessTokenData);
    // บันทึก access token ลง localStorage

    if (accessTokenResponse.refresh_token) {
      this.setRefreshToken(accessTokenResponse.refresh_token);
      // บันทึก refresh token ถ้าได้รับมา
    }

    if (accessTokenResponse.id_token) {
      this.setIdToken(accessTokenResponse.id_token);
      // บันทึก id_token และ extract claims ถ้าได้รับมา
    }

    return accessTokenData;
  }

  async exchangeAuthorizationCode(stateCode: string, code: string): Promise<void> {
    // Exchange authorization code เป็น access token (OAuth 2.0 Authorization Code Flow)
    const state = this.getState(stateCode);

    if (state === null) {
      throw new StateNotFoundError(stateCode);
      // ถ้า state ไม่พบ อาจเป็น CSRF attack หรือ state หมดอายุ
    }

    this.removeState(stateCode);
    // ลบ state ทันที (single-use)

    const formData = new FormData();
    formData.set('client_id', this.config.id);
    if (this.config.secret) {
      formData.set('client_secret', this.config.secret);
    }
    formData.set('code', code);
    // authorization code ที่ได้จาก Google redirect
    formData.set('code_verifier', state.codeVerifier);
    // PKCE code_verifier สำหรับ verify
    formData.set('grant_type', 'authorization_code');
    formData.set('redirect_uri', this.config.redirectUrl);

    await this.requestToken(formData);
    // exchange code เป็น token

    this.router.navigateByUrl(state.intendedUrl, { replaceUrl: true });
    // redirect กลับไปยัง URL ที่ user ต้องการก่อน login
  }

  readonly #accessToken = signal<AccessTokenData | null>(null, {
    // private signal เก็บ access token state (# = private class field)
    equal: (oldValue, newValue) => oldValue?.accessToken === newValue?.accessToken,
    // custom equality: เปรียบเทียบแค่ accessToken string (ไม่ใช่ object reference)
  });

  private updateAccessToken(data: AccessTokenData | null): AccessTokenData | null {
    return untracked(() => {
      // untracked: update signal โดยไม่ trigger re-tracking ใน reactive context ปัจจุบัน
      this.#accessToken.set(data);
      return this.#accessToken();
    });
  }

  private readonly accessTokenLockName = `${this.keyPrefix}-lock-access_token` as const;
  // Web Lock API key สำหรับ prevent concurrent token refresh

  async getAccessToken(): Promise<AccessTokenData | null> {
    // ดึง access token (จาก memory หรือ storage) หรือ refresh ถ้าหมดอายุ
    return await navigator.locks.request(this.accessTokenLockName, async () => {
      // Web Locks API: ป้องกัน race condition เมื่อหลาย request ต้องการ token พร้อมกัน
      // มีเพียง 1 lock holder เท่านั้น (คนอื่นรอ)

      const accessTokenData = this.getAccessTokenData();

      if (accessTokenData !== null) {
        return this.updateAccessToken(accessTokenData);
        // token ยังใช้ได้ return ทันที
      }

      const refreshToken = this.getRefreshToken();

      if (refreshToken !== null) {
        // ลอง refresh token ถ้ามี
        const formData = new FormData();
        formData.set('client_id', this.config.id);
        if (this.config.secret) {
          formData.set('client_secret', this.config.secret);
        }
        formData.set('grant_type', 'refresh_token');
        formData.set('refresh_token', refreshToken);

        try {
          return this.updateAccessToken(await this.requestToken(formData));
          // refresh สำเร็จ
        } catch (error) {
          console.error(error);
          // refresh ล้มเหลว (เช่น revoke) fall through ไป return null
        }
      }

      return this.updateAccessToken(null);
      // ไม่มี token ที่ใช้ได้ return null
    });
  }

  async getAuthorizationHeaders(): Promise<AuthorizationHeaders> {
    // ดึง Authorization headers สำหรับ API requests
    const accessTokenData = await this.getAccessToken();

    if (accessTokenData === null) {
      throw new AccessTokenNotFoundError();
      // ยังไม่ login
    }

    return {
      Authorization: `${accessTokenData.tokenType} ${accessTokenData.accessToken}`,
      // เช่น "Bearer ya29.a0AfH..."
    };
  }

  async clearTokens(): Promise<void> {
    // Sign out: ลบ tokens ทั้งหมดออกจาก localStorage
    this.removeAccessToken();
    this.removeRefreshToken();
    this.removeIdToken();

    await this.getAccessToken();
    // update #accessToken signal เป็น null (trigger UI update)
  }

  accessTokenDataResource(): Resource<AccessTokenData | undefined> {
    // สร้าง reactive resource ที่ track #accessToken signal
    // ใช้ใน GoogleRoot เพื่อ show/hide UI ตามสถานะ login
    return resource({
      stream: async () => {
        await this.getAccessToken();
        // เริ่มต้น check token

        return computed(() => {
          // reactive computation ที่ track #accessToken signal
          const accessTokenData = this.#accessToken();

          if (accessTokenData !== null) {
            return { value: accessTokenData };
            // มี token = resource มีค่า
          } else {
            return { error: new AccessTokenNotFoundError() };
            // ไม่มี token = resource error
          }
        });
      },
    }).asReadonly();
  }

  idTokenClaimsResource(): Resource<IdTokenClaims | undefined> {
    // สร้าง reactive resource สำหรับ user profile (claims ใน ID token)
    const idTokenSignal = computed(() => {
      this.#accessToken();
      // subscribe ต่อ accessToken เพื่อ re-compute เมื่อ token เปลี่ยน
      return this.getIdToken();
    });

    return resource({
      stream: async () => {
        await this.getAccessToken();

        return computed(() => {
          idTokenSignal();
          // subscribe เพื่อ track

          const claims = this.getIdTokenClaims();

          if (claims !== null) {
            return { value: claims };
          } else {
            return { error: new IdTokenNotFoundError() };
          }
        });
      },
    }).asReadonly();
  }
}
