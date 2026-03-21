// ไฟล์นี้คือ Page component สำหรับแสดงรายการดาวเคราะห์ (Planets) จาก Star Wars API
// โครงสร้างเหมือนกับ PeopleListPage และ FilmsListPage

import { DecimalPipe } from '@angular/common';
// DecimalPipe สำหรับ format ตัวเลข

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';

import { disabled, form, submit } from '@angular/forms/signals';
// ไม่ import FormField เพราะ PlanetsListPage ไม่ได้ใช้ใน template ตรงๆ

import { Router, RouterLink } from '@angular/router';

import { PlanetsList } from '../../components/planets-list/planets-list';
// Component แสดงรายการดาวเคราะห์

import { planetsListResource, purnEmptyProperties } from '../../helpers';
// planetsListResource - Angular httpResource สำหรับ Planets API

@Component({
  selector: 'app-planets-list-page',
  imports: [PlanetsList, RouterLink, DecimalPipe],
  // PlanetsListPage ไม่ใช้ FormField ใน imports (ดู template)
  templateUrl: './planets-list-page.html',
  styleUrls: ['./planets-list-page.scss'],
  // styleUrls (plural) เพราะ import หลายไฟล์ได้
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanetsListPage {

  readonly search = input<string>();
  // รับ query param ?search=... จาก URL

  readonly page = input<string>();
  // รับ query param ?page=...

  protected readonly params = computed(
    () =>
      ({
        search: this.search() ?? '',
        page: this.page() ?? '',
      }) as const,
  );

  protected readonly resource = planetsListResource(() =>
    purnEmptyProperties(this.params()),
    // ลบ property ว่างก่อนส่งให้ API
  ).asReadonly();

  protected readonly currentPage = computed(() =>
    +(this.params().page ? this.params().page : '1')
  );

  protected readonly previousPage = computed(() =>
    this.resource.hasValue() && this.resource.value().previous
      ? new URL(this.resource.value().previous!).searchParams.get('page')
      : null,
  );

  protected readonly nextPage = computed(() =>
    this.resource.hasValue() && this.resource.value().next
      ? new URL(this.resource.value().next!).searchParams.get('page')
      : null,
  );

  protected readonly form = form(
    linkedSignal(() => ({ search: this.params().search }) as const),
    (path) => {
      disabled(path, () => this.resource.isLoading());
      // disable form ขณะ API loading
    },
  );

  private readonly router = inject(Router);

  protected onSearch(): void {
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
    this.form.search().value.set('');
    this.onSearch();
  }
}
