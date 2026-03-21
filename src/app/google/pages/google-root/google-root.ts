// ไฟล์นี้คือ Root Layout Component ของ Google module
// แสดง navigation bar + user profile bar ถ้า login แล้ว
// หรือ Sign In with Google button ถ้ายังไม่ login

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { OauthClient } from '../../services/oauth.clients';
// OAuth service สำหรับ check login status, sign in, sign out

@Component({
  selector: 'app-google-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './google-root.html',
  styleUrl: './google-root.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoogleRoot {

  private readonly oauthClient = inject(OauthClient);
  // inject OAuth client

  protected readonly accessTokenData = this.oauthClient.accessTokenDataResource();
  // resource ที่ track สถานะ login
  // .hasValue() = login แล้ว
  // .error() = ยังไม่ login (AccessTokenNotFoundError)
  // .isLoading() = กำลัง check token

  protected readonly idTokenClaims = this.oauthClient.idTokenClaimsResource();
  // resource ที่มีข้อมูล user profile (name, email, picture จาก JWT)

  protected async signIn(): Promise<void> {
    // สร้าง Google Authorization URL และ redirect ไป login
    const url = await this.oauthClient.getAuthorizationCodeUrl(
      [
        'openid',
        // OpenID Connect: ขอ id_token พร้อม user profile
        'profile',
        // ขอ name, picture
        'email',
        // ขอ email address
        'https://www.googleapis.com/auth/calendar.events',
        // ขอสิทธิ์จัดการ Calendar events
        'https://www.googleapis.com/auth/contacts',
        // ขอสิทธิ์จัดการ Contacts
      ],
      {
        prompt: 'consent',
        // บังคับให้แสดง consent screen ทุกครั้ง (เพื่อได้ refresh_token)
        access_type: 'offline',
        // ขอ refresh_token เพื่อ renew access_token โดยไม่ต้อง login ใหม่
      },
    );

    location.href = `${url}`;
    // redirect browser ไปยัง Google login page
    // (ไม่ใช้ router.navigate เพราะเป็น external URL)
  }

  protected async signOut(): Promise<void> {
    // ล้าง tokens ทั้งหมดออกจาก localStorage → trigger UI update
    await this.oauthClient.clearTokens();
  }
}
