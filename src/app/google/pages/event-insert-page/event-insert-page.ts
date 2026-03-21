// ไฟล์นี้คือ Page component สำหรับสร้าง Google Calendar Event ใหม่
// มี form สำหรับกรอก summary, description, start/end time

import { HttpErrorResponse } from '@angular/common/http';
// HttpErrorResponse type ของ error จาก HttpClient
// ใช้ check HTTP status code

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
// form - สร้าง form signal จาก model + schema
// submit - handle form submission

import { EventFieldTree } from '../../component/event-field-tree/event-field-tree';
// Component แสดง form fields สำหรับ event (summary, description, start, end)

import { createNavigateBack } from '../../helpers';
// Factory ที่สร้าง navigateBack function

import {
  eventResourceInsertSchema,
  extractCalendarErrorObjects,
  toEventResourceInsertBody,
  toEventResourceInsertModel,
} from '../../helpers/google/calendar';
// eventResourceInsertSchema: validation schema สำหรับ event form
// extractCalendarErrorObjects: แปลง API error เป็น CalendarErrorObject[]
// toEventResourceInsertBody: แปลง form model เป็น API request body
// toEventResourceInsertModel: สร้าง initial form model ว่างๆ

import { CalendarService } from '../../services/calendar.service';
// Service สำหรับ insert event

import { FormPage } from '../types';
// Interface: ประกาศว่า component นี้มี dirty() method สำหรับ canDeactivate guard

@Component({
  selector: 'app-event-insert-page',
  imports: [EventFieldTree],
  templateUrl: './event-insert-page.html',
  styleUrls: ['./event-insert-page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class EventInsertPage implements FormPage {
  // implements FormPage เพื่อให้ canDeactivate guard ใช้ dirty() method ได้

  protected readonly fieldTree = form(
    // สร้าง form signal จาก initial model และ schema
    signal(toEventResourceInsertModel()),
    // toEventResourceInsertModel() สร้าง model เริ่มต้น: summary='', description='', allDay=false ฯลฯ
    // signal() ทำให้ initial value เป็น reactive signal
    eventResourceInsertSchema,
    // schema กำหนด: required fields, disabled state ขณะ submitting
  );

  private readonly service = inject(CalendarService);

  dirty(): boolean {
    // implement FormPage.dirty() ใช้โดย canDeactivate guard
    return this.fieldTree().dirty();
    // return true ถ้า form มีการเปลี่ยนแปลงจาก initial value
  }

  protected readonly navigateBack = createNavigateBack();
  // สร้าง navigateBack function (back button behavior)

  public async save(): Promise<void> {
    // จัดการ save form (submit)
    await submit(this.fieldTree, async (fieldTree) => {
      // submit จะ validate form ก่อน แล้วเรียก callback

      const body = toEventResourceInsertBody(fieldTree().value());
      // แปลง form model เป็น request body
      // - allDay=true → start: { date: "yyyy-mm-dd" }
      // - allDay=false → start: { dateTime: ISO string }

      try {
        await this.service.insertEvent({
          calendarId: 'primary',
          body,
          // ส่ง event data ไปยัง Calendar API
        });

        return; // สำเร็จ ไม่มี error
      } catch (error) {
        if (error instanceof HttpErrorResponse && error.status === 0) {
          throw error;
          // network error (ไม่มี internet) rethrow ให้ framework จัดการ
        }

        console.error(error);

        return extractCalendarErrorObjects(error).map((error) => ({
          kind: 'server-error',
          message: error.message,
          // return error array ให้ form signal เก็บใน fieldTree().errors()
        }));
      }
    });

    if (this.fieldTree().valid()) {
      // ถ้า submit สำเร็จและ form valid
      this.fieldTree().reset();
      // reset form กลับเป็น initial state
      this.navigateBack();
      // navigate กลับหน้า events list
    }
  }

  public cancel(): void {
    // กดปุ่ม Cancel: navigate กลับโดยไม่บันทึก
    // canDeactivate guard จะถาม confirm ถ้า dirty() = true
    this.navigateBack();
  }
}
