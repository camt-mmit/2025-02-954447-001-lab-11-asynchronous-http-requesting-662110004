// ไฟล์นี้คือ Page component สำหรับแสดงรายการบุคคล (People) จาก Star Wars API
// มี search form และ pagination navigation

import { DecimalPipe } from '@angular/common';
// DecimalPipe ใช้ format ตัวเลข เช่น 82 → "82" หรือ 1000 → "1,000"
// ใช้ใน template: {{ count | number }}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
// computed - signal ที่คำนวณค่าจาก signal อื่น (re-compute อัตโนมัติเมื่อ dependency เปลี่ยน)
// inject - dependency injection function
// input - Angular signal-based input() (แทน @Input() decorator)
// linkedSignal - signal ที่ sync กับ source signal แต่สามารถ override ได้

import { FormField, disabled, form, submit } from '@angular/forms/signals';
// FormField - directive ผูก input element เข้ากับ form field signal
// disabled - validator/effect ที่ disable form เมื่อ condition เป็น true
// form - สร้าง form signal จาก initial value + schema
// submit - จัดการ form submission พร้อม validation

import { Router, RouterLink } from '@angular/router';
// Router - service สำหรับ navigate programmatically
// RouterLink - directive สำหรับ navigation links

import { PeopleList } from '../../components/people-list/people-list';
// Component แสดงรายการบุคคล (รับ data array เป็น input)

import { peopleListResource, purnEmptyProperties } from '../../helpers';
// peopleListResource - สร้าง Angular httpResource สำหรับ People API
// purnEmptyProperties - ลบ property ที่ว่างออกก่อน navigate

@Component({
  selector: 'app-people-list-page',
  imports: [PeopleList, FormField, RouterLink, DecimalPipe],
  // imports ทุกอย่างที่ใช้ใน template
  templateUrl: './people-list-page.html',
  styleUrl: './people-list-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PeopleListPage {

  // =============================================================
  // Route Parameter Inputs (จาก URL query params)
  // =============================================================

  readonly search = input<string>();
  // รับ query param ?search=... จาก URL
  // เป็น optional (ไม่ต้องมีก็ได้)
  // Angular ผูกให้อัตโนมัติเพราะ withComponentInputBinding() ใน app.config.ts

  readonly page = input<string>();
  // รับ query param ?page=... จาก URL

  // =============================================================
  // Computed State
  // =============================================================

  protected readonly params = computed(
    // computed signal คำนวณ params object จาก search และ page inputs
    // re-compute อัตโนมัติเมื่อ search() หรือ page() เปลี่ยน
    () =>
      ({
        search: this.search() ?? '',
        // ถ้า search ไม่มีค่า (undefined) ให้ใช้ string ว่าง
        page: this.page() ?? '',
        // ถ้า page ไม่มีค่า ให้ใช้ string ว่าง
      }) as const,
  );

  protected readonly resource = peopleListResource(() =>
    purnEmptyProperties(this.params()), 
    // ส่ง params ที่ไม่มีค่าว่างให้ httpResource
    // เช่น { search: '' } จะถูกลบออก → API จะไม่ส่ง ?search= ใน URL
  ).asReadonly();
  // .asReadonly() ทำให้ component อื่นไม่สามารถ reload หรือแก้ไข resource ได้โดยตรง

  protected readonly currentPage = computed(() =>
    // คำนวณหน้าปัจจุบันเป็นตัวเลข
    +(this.params().page ? this.params().page : '1')
    // + แปลง string เป็น number เช่น "2" → 2
    // ถ้า page ว่าง ถือว่าเป็นหน้า 1
  );

  protected readonly previousPage = computed(() =>
    // ดึง page number ของหน้าก่อนหน้า (null ถ้าไม่มี)
    this.resource.hasValue() && this.resource.value().previous
      ? new URL(this.resource.value().previous!).searchParams.get('page')
      // ดึง ?page=... จาก URL ที่ SWAPI ส่งมา
      : null,
  );

  protected readonly nextPage = computed(() =>
    // ดึง page number ของหน้าถัดไป (null ถ้าไม่มี)
    this.resource.hasValue() && this.resource.value().next
      ? new URL(this.resource.value().next!).searchParams.get('page')
      : null,
  );

  // =============================================================
  // Search Form
  // =============================================================

  protected readonly form = form(
    // สร้าง form signal จาก initial value ที่ sync กับ params signal
    linkedSignal(() => ({ search: this.params().search }) as const),
    // linkedSignal sync ค่าเริ่มต้นของ form กับ search param ใน URL
    // เมื่อ URL เปลี่ยน (เช่น back/forward) form จะ update ตาม

    (path) => {
      disabled(path, () => this.resource.isLoading());
      // disable form ทั้งหมดขณะ loading API เพื่อป้องกัน double submit
    },
  );

  private readonly router = inject(Router);
  // inject Router เพื่อ navigate programmatically เมื่อ submit search

  // =============================================================
  // Event Handlers
  // =============================================================

  protected onSearch(): void {
    // จัดการเมื่อ submit search form
    submit(
      this.form,
      async (form) =>
        void this.router.navigate([], {
          // navigate ไปที่ URL เดิม ([] = current route)
          queryParams: purnEmptyProperties(form().value()),
          // อัปเดต query params ด้วยค่าจาก form (ลบค่าว่างออก)
          replaceUrl: true,
          // ใช้ replaceUrl เพื่อไม่เพิ่ม history entry (back button ไม่ย้อนไปที่ search เก่า)
        }),
    );
  }

  protected clearSearch(): void {
    // ล้าง search แล้ว submit ใหม่
    this.form.search().value.set('');
    // set ค่า search field เป็น string ว่าง
    this.onSearch();
    // navigate ไปที่ URL โดยไม่มี search param
  }
}
