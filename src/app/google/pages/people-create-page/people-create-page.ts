// ไฟล์นี้คือ Page component สำหรับสร้าง Google Contact ใหม่
// ใช้ Angular signals โดยตรง (ไม่ใช้ form signals) เพราะ form เป็น dynamic array

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { createNavigateBack } from '../../helpers';
import { PeopleService } from '../../services/people.service';
import { FormPage } from '../types';
// interface สำหรับ canDeactivate guard

// =============================================================
// Local Interfaces (ใช้เฉพาะใน component นี้)
// =============================================================

interface EmailEntry {
  type: string;  // ประเภท เช่น "home", "work"
  value: string; // email address
}

interface PhoneEntry {
  type: string;  // ประเภท เช่น "home", "mobile"
  value: string; // phone number
}

@Component({
  selector: 'app-people-create-page',
  imports: [],
  // ไม่ต้อง import อะไรพิเศษ ใช้ built-in directives
  templateUrl: './people-create-page.html',
  styleUrl: './people-create-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PeopleCreatePage implements FormPage {

  private readonly service = inject(PeopleService);

  // =============================================================
  // Form State (signals)
  // =============================================================

  protected readonly givenName = signal('');
  // ชื่อ (first name) - required

  protected readonly familyName = signal('');
  // นามสกุล (last name) - optional

  protected readonly emails = signal<EmailEntry[]>([]);
  // array ของ email entries (dynamic - add/remove ได้)

  protected readonly phones = signal<PhoneEntry[]>([]);
  // array ของ phone entries (dynamic - add/remove ได้)

  protected readonly submitting = signal(false);
  // true ขณะกำลัง submit (ป้องกัน double submit และ disable form)

  protected readonly errorMessage = signal<string | null>(null);
  // error message สำหรับแสดงใต้ form (null = ไม่มี error)

  protected readonly navigateBack = createNavigateBack();

  // =============================================================
  // FormPage Implementation
  // =============================================================

  dirty(): boolean {
    // return true ถ้า form มีข้อมูลที่ยังไม่ save
    // ใช้โดย canDeactivate guard
    return (
      this.givenName() !== '' ||
      this.familyName() !== '' ||
      this.emails().length > 0 ||
      this.phones().length > 0
    );
  }

  // =============================================================
  // Email Handlers
  // =============================================================

  protected addEmail(): void {
    // เพิ่ม email entry ว่างๆ
    this.emails.update((arr) => [...arr, { type: '', value: '' }]);
    // .update() รับ function ที่ return new value
    // spread operator สร้าง array ใหม่ (immutable update)
  }

  protected removeEmail(index: number): void {
    // ลบ email ที่ index ที่กำหนด
    this.emails.update((arr) => arr.filter((_, i) => i !== index));
    // filter ออก element ที่ index ตรงกัน
  }

  protected updateEmailType(index: number, event: Event): void {
    // อัปเดต type ของ email ที่ index
    const value = (event.target as HTMLInputElement).value;
    this.emails.update((arr) => arr.map((e, i) => (i === index ? { ...e, type: value } : e)));
    // map: แทนที่แค่ element ที่ index ที่ต้องการ, ที่เหลือ return เดิม
  }

  protected updateEmailValue(index: number, event: Event): void {
    // อัปเดต value (email address) ของ email ที่ index
    const value = (event.target as HTMLInputElement).value;
    this.emails.update((arr) => arr.map((e, i) => (i === index ? { ...e, value } : e)));
    // { ...e, value } คือ shorthand ของ { ...e, value: value }
  }

  // =============================================================
  // Phone Handlers
  // =============================================================

  protected addPhone(): void {
    this.phones.update((arr) => [...arr, { type: '', value: '' }]);
  }

  protected removePhone(index: number): void {
    this.phones.update((arr) => arr.filter((_, i) => i !== index));
  }

  protected updatePhoneType(index: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.phones.update((arr) => arr.map((p, i) => (i === index ? { ...p, type: value } : p)));
  }

  protected updatePhoneValue(index: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.phones.update((arr) => arr.map((p, i) => (i === index ? { ...p, value } : p)));
  }

  // =============================================================
  // Save Handler
  // =============================================================

  async save(): Promise<void> {
    this.errorMessage.set(null);
    // ล้าง error ก่อนเสมอ

    // Validation
    if (!this.givenName().trim()) {
      this.errorMessage.set('Given Name is required.');
      return;
    }

    const invalidEmail = this.emails().find((e) => !e.value.trim());
    if (invalidEmail !== undefined) {
      this.errorMessage.set('All email entries must have a value.');
      return;
    }

    const invalidPhone = this.phones().find((p) => !p.value.trim());
    if (invalidPhone !== undefined) {
      this.errorMessage.set('All phone entries must have a value.');
      return;
    }

    this.submitting.set(true);
    // disable form ขณะ submit
    try {
      await this.service.createContact({
        body: {
          names: [{ givenName: this.givenName(), familyName: this.familyName() }],
          // ชื่อ + นามสกุล

          emailAddresses: this.emails().map((e) => ({
            type: e.type.trim() || 'home',
            // ถ้า type ว่าง ใช้ 'home' เป็น default
            value: e.value,
          })),

          phoneNumbers: this.phones().map((p) => ({
            type: p.type.trim() || 'home',
            value: p.value,
          })),
        },
      });

      this.navigateBack();
      // navigate กลับหน้า contacts list หลังสร้างสำเร็จ
    } catch (error) {
      console.error(error);
      this.errorMessage.set('Failed to create contact. Please try again.');
    } finally {
      this.submitting.set(false);
      // ปลด disable form ไม่ว่าจะ success หรือ error
    }
  }

  cancel(): void {
    // กดปุ่ม Cancel: navigate กลับ
    // canDeactivate guard จะถาม confirm ถ้า dirty()
    this.navigateBack();
  }
}
