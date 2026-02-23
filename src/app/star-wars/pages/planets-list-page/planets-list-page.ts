import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { disabled, form, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { PlanetsList } from '../../components/planets-list/planets-list'; // Import Component ที่เราเพิ่งแก้
import { planetsListResource, purnEmptyProperties } from '../../helpers'; // Import resource ที่เพิ่งเพิ่ม

@Component({
  selector: 'app-planets-list-page',
  imports: [PlanetsList, RouterLink, DecimalPipe],
  templateUrl: './planets-list-page.html', // ใช้ template เดียวกับ People หรือสร้างใหม่ก็ได้ แต่ในที่นี้จะแยกไฟล์ให้ชัดเจน
  styleUrls: ['./planets-list-page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanetsListPage {
  readonly search = input<string>();
  readonly page = input<string>();

  protected readonly params = computed(
    () =>
      ({
        search: this.search() ?? '',
        page: this.page() ?? '',
      }) as const,
  );

  // เรียกใช้ planetsListResource แทน
  protected readonly resource = planetsListResource(() =>
    purnEmptyProperties(this.params()),
  ).asReadonly();

  protected readonly currentPage = computed(() => +(this.params().page ? this.params().page : '1'));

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
