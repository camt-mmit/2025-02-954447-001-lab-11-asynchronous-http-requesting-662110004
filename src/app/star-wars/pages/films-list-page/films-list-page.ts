// ไฟล์นี้คือ Page component สำหรับแสดงรายการ Films จาก Star Wars API
// โครงสร้างเหมือนกับ PeopleListPage ทุกอย่าง แต่ใช้ Films resource และ FilmsList component

import { DecimalPipe } from '@angular/common';
// DecimalPipe สำหรับ format ตัวเลข เช่น {{ count | number }}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
// computed - signal ที่คำนวณจาก signal อื่น
// inject - DI function
// input - signal-based @Input() สำหรับรับ query params
// linkedSignal - signal ที่ sync กับ source แต่ override ได้

import { FormField, disabled, form, submit } from '@angular/forms/signals';
// FormField - directive ผูก input กับ form signal
// disabled - disable form ขณะ loading
// form - สร้าง form signal
// submit - จัดการ form submit พร้อม validation

import { Router, RouterLink } from '@angular/router';
// Router - navigate programmatically
// RouterLink - directive สำหรับ navigation links

import { FilmsList } from '../../components/films-list/films-list';
// Component แสดงรายการ films (รับ data array เป็น input)

import { filmsListResource, purnEmptyProperties } from '../../helpers';
// filmsListResource - Angular httpResource สำหรับ Films API
// purnEmptyProperties - ลบ property ที่ว่างออกก่อน navigate

@Component({
  selector: 'app-films-list-page',
  imports: [FilmsList, FormField, RouterLink, DecimalPipe],
  templateUrl: './films-list-page.html',
  styleUrl: './films-list-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class FilmsListPage {

  readonly search = input<string>();
  // รับ query param ?search=... จาก URL (optional)

  readonly page = input<string>();
  // รับ query param ?page=... จาก URL (optional)

  protected readonly params = computed(
    // รวม search และ page เป็น params object
    () =>
      ({
        search: this.search() ?? '',
        page: this.page() ?? '',
      }) as const,
  );

  protected readonly resource = filmsListResource(() =>
    purnEmptyProperties(this.params()),
    // ส่ง params ที่ไม่ว่างให้ API (ป้องกัน ?search=&page= ใน URL)
  ).asReadonly();

  protected readonly currentPage = computed(() =>
    +(this.params().page ? this.params().page : '1')
    // คำนวณ page ปัจจุบันเป็น number (default = 1)
  );

  protected readonly previousPage = computed(() =>
    // ดึง page number ของหน้าก่อนหน้าจาก SWAPI response
    this.resource.hasValue() && this.resource.value().previous
      ? new URL(this.resource.value().previous!).searchParams.get('page')
      : null,
  );

  protected readonly nextPage = computed(() =>
    // ดึง page number ของหน้าถัดไปจาก SWAPI response
    this.resource.hasValue() && this.resource.value().next
      ? new URL(this.resource.value().next!).searchParams.get('page')
      : null,
  );

  protected readonly form = form(
    // form signal ที่ sync ค่าเริ่มต้นกับ search param ใน URL
    linkedSignal(() => ({ search: this.params().search }) as const),
    (path) => {
      disabled(path, () => this.resource.isLoading());
      // disable form ขณะ API loading ป้องกัน double submit
    },
  );

  private readonly router = inject(Router);

  protected onSearch(): void {
    // submit form และ navigate พร้อม query params ใหม่
    submit(
      this.form,
      async (form) =>
        void this.router.navigate([], {
          queryParams: purnEmptyProperties(form().value()),
          replaceUrl: true,
        }),
    );
  }

  protected clearSearch(): void {
    // ล้าง search field และ submit ใหม่
    this.form.search().value.set('');
    this.onSearch();
  }
}
