// ไฟล์นี้คือ Page component สำหรับแสดงรายการ Google Calendar Events
// มี search form, infinite scroll (load more), และ link ไปสร้าง event ใหม่

import { ChangeDetectionStrategy, Component, inject, input, linkedSignal } from '@angular/core';
// linkedSignal: signal ที่ sync กับ source แต่ override ได้ใน-place

import { FormField, form, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';

import { EventsList } from '../../component/event-list/event-list';
// Component แสดงรายการ events

import { LoadTrigger } from '../../component/load-trigger/load-trigger';
// Component trigger load more เมื่อ visible (infinite scroll)

import { purnEmptyProperties } from '../../helpers';
import { CalendarService } from '../../services/calendar.service';
import { EventsResource, EventsResourceQueryOptions } from '../../types/google/calendar';

const defalutParams: Partial<EventsResourceQueryOptions['params']> = {
  // Default query parameters สำหรับ Calendar events
  maxResults: 25,
  // โหลดครั้งละ 25 events
  eventTypes: ['default'],
  // ดึงเฉพาะ event ปกติ (ไม่รวม birthday, focusTime ฯลฯ)
  singleEvents: true,
  // expand recurring events เป็น individual instances
  orderBy: 'startTime',
  // เรียงตามเวลาเริ่มต้น
};

@Component({
  selector: 'app-events-list-page',
  imports: [EventsList, FormField, LoadTrigger, RouterLink],
  templateUrl: './event-list-page.html',
  styleUrl: './event-list-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class EventsListPage {

  private readonly service = inject(CalendarService);
  // inject CalendarService สำหรับดึง events

  readonly q = input<string>();
  // รับ query param ?q=... จาก URL สำหรับ search

  protected readonly params = linkedSignal(() => ({
    // linkedSignal สร้าง params object ที่ sync กับ q input
    // แต่สามารถ .update() ได้เพื่อเพิ่ม pageToken (infinite scroll)
    calendarId: 'primary',
    // 'primary' = Google Calendar หลักของ user
    params: {
      ...defalutParams,
      // spread default params
      ...(this.q() ? { q: this.q()! } : {}),
      // เพิ่ม q param ถ้ามี search query
    },
  }));

  protected readonly resource = this.service.eventsResource(this.params);
  // rxResource ที่ track params signal
  // re-fetch อัตโนมัติเมื่อ params เปลี่ยน

  protected readonly items = linkedSignal({
    // items เก็บ events ที่สะสมมา (สำหรับ infinite scroll)
    source: () => (this.resource.hasValue() ? this.resource.value().items : null),
    // source: items จาก current page response

    computation: (source, previous): EventsResource['items'] | null => {
      // computation: รวม events ใหม่กับ events เก่า
      if (source === null) {
        return previous?.value ?? null;
        // ถ้า source null (loading/error) ให้ใช้ค่าเดิม
      } else {
        return [...(previous?.value ?? []), ...source];
        // append events ใหม่ต่อจาก events เดิม (infinite scroll)
      }
    },
  });

  protected readonly form = form(
    // form signal สำหรับ search
    linkedSignal(() => ({ q: this.params().params?.q ?? '' }) as const),
    // sync form value กับ params signal
  );

  private readonly router = inject(Router);

  protected onSearch(): void {
    submit(this.form, async (form) => {
      this.items.set(null);
      // reset items เมื่อ search ใหม่ (ล้าง events เก่า)

      void this.router.navigate([], {
        queryParams: purnEmptyProperties(form().value()),
        replaceUrl: true,
      });
    });
  }

  protected clearSearch(): void {
    this.form.q().value.set('');
    this.onSearch();
  }

  protected getMore(pageToken: string): void {
    // โหลด events หน้าถัดไป (infinite scroll)
    this.params.update(({ calendarId, params }) => ({
      calendarId,
      params: {
        ...params,
        pageToken,
        // เพิ่ม pageToken เพื่อ request หน้าถัดไป
        // items จะถูก append (ไม่ replace) ด้วย linkedSignal computation ข้างบน
      },
    }));
  }
}
