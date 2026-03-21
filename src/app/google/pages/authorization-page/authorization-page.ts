// ไฟล์นี้คือ OAuth Callback Page
// Google redirect user กลับมาที่ /google/authorization?code=xxx&state=xxx หลัง login
// Component นี้รับ code และ state แล้ว exchange เป็น access token

import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
// OnInit lifecycle hook - รัน code เมื่อ component initialize
// input - รับ query params จาก URL
// signal - reactive state สำหรับ error message

import { OauthClient } from '../../services/oauth.clients';
// OAuth service สำหรับ exchange authorization code

@Component({
  selector: 'app-authorization-page',
  imports: [],
  // ไม่ import อะไรเพิ่มเพราะ template ง่ายมาก
  templateUrl: './authorization-page.html',
  styleUrl: './authorization-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class AuthorizationPage implements OnInit {
  // implements OnInit เพื่อใช้ ngOnInit() lifecycle hook

  // Query params จาก Google redirect URL:
  // /google/authorization?code=4/xxx&state=yyy
  // หรือถ้า error:
  // /google/authorization?error=access_denied&error_description=...

  readonly state = input<string>();
  // ?state= : random state code ที่สร้างก่อน redirect

  readonly code = input<string>();
  // ?code= : authorization code จาก Google (ใช้แลกเปลี่ยนเป็น token)

  readonly error = input<string>();
  // ?error= : error code ถ้า user deny หรือเกิด error (เช่น "access_denied")

  readonly error_description = input<string>();
  // ?error_description= : คำอธิบาย error

  protected errorMessage = signal<string | null>(null);
  // reactive error message สำหรับแสดงในหน้า (null = ไม่มี error)

  private readonly oauthClient = inject(OauthClient);

  async ngOnInit(): Promise<void> {
    // รันทันทีเมื่อ component initialize (หลัง inputs bind แล้ว)

    if (typeof this.error() !== 'undefined') {
      // ถ้ามี ?error= param = Google ส่ง error กลับมา (เช่น user กด Cancel)
      this.errorMessage.set(
        `${this.error()!}${this.error_description() ? `: ${this.error_description()!}` : ''}`,
        // สร้าง error message เช่น "access_denied: User denied access"
      );
      return; // หยุดทำงาน ไม่ต้อง exchange code
    }

    const stateCode = this.state();
    const code = this.code();

    if (stateCode && code) {
      // ถ้ามีทั้ง state และ code ดำเนินการ exchange
      try {
        await this.oauthClient.exchangeAuthorizationCode(this.state()!, this.code()!);
        // Exchange authorization code เป็น access token
        // หลัง exchange สำเร็จ OauthClient จะ navigate กลับไปยัง intended URL
      } catch (error) {
        console.error(error);
        this.errorMessage.set(`${error}`);
        // แสดง error ถ้า exchange ล้มเหลว (เช่น state ไม่ตรง, code ใช้แล้ว)
      }
    } else {
      this.errorMessage.set(`invalid_response: no state or code in query parameters`);
      // URL ผิดปกติ ไม่มี state หรือ code
    }
  }
}


