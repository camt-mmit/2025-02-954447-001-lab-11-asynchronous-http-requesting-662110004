// ไฟล์นี้คือ Reusable Form Component สำหรับ Google Calendar Event fields
// ใช้ Angular Forms Signals (FieldTree) แทน ReactiveForm/Template-driven form
// ออกแบบมาให้ reuse ได้ทั้งใน event-insert และ event-edit pages

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
// ChangeDetectionStrategy.OnPush: re-render เฉพาะเมื่อ input เปลี่ยน
// Component: Angular component decorator
// input: signal-based input declaration

import { FieldTree, FormField } from '@angular/forms/signals';
// FieldTree: TypeScript type ที่ map ทุก field ของ model เป็น form signal tree
//   เช่น FieldTree<{ name: string }> จะมี .name ที่เป็น FormFieldSignal
// FormField: Angular directive ที่ bind form signal เข้ากับ HTML input
//   ใช้งาน: <input [formField]="fieldTree.fieldName" />

import { EventResourceInsertModel } from '../../helpers/google/calendar';
// Interface สำหรับ model ที่ใช้ใน insert form:
// { summary, description, allDay, startDateTime, endDateTime }

@Component({
  selector: 'app-event-field-tree',
  // selector ที่ใช้ใน parent template: <app-event-field-tree [fieldTree]="..." />

  imports: [FormField],
  // FormField directive จาก @angular/forms/signals
  // จำเป็นต้อง import เพื่อใช้ [formField]="..." ใน template

  templateUrl: './event-field-tree.html',
  // template ที่มี fieldset + inputs สำหรับ summary, description, allDay, start, end

  styleUrl: './event-field-tree.scss',
  // styles เฉพาะ component นี้

  changeDetection: ChangeDetectionStrategy.OnPush,
  // เหมาะกับ dumb component ที่ state ทั้งหมดมาจาก input
})

export class EventFieldTree {
  // ชื่อ class: EventFieldTree (tree = StructuredFormFields)

  readonly fieldTree = input.required<FieldTree<EventResourceInsertModel>>();
  // input signal ที่ต้องส่งค่าเสมอ (required)
  // ชนิด: FieldTree<EventResourceInsertModel>
  //   = object ที่ทุก property ของ EventResourceInsertModel ถูก wrap เป็น form signal
  //   เช่น fieldTree.summary = FormFieldSignal<string>
  //        fieldTree.allDay   = FormFieldSignal<boolean>
  // Parent (event-insert-page) สร้าง form() แล้วส่ง FieldTree มาให้
  // Component นี้เป็นแค่ presentation layer — ไม่ได้สร้างหรือจัดการ form state เอง
}
