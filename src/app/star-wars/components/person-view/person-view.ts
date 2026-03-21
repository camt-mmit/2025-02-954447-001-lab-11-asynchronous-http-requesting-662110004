// ไฟล์นี้คือ Component สำหรับแสดงรายละเอียดของ Person 1 คน
// แสดง homeworld และ films ด้วย 3 วิธีที่แตกต่างกัน (เพื่อ demo/เปรียบเทียบ):
// 1. async pipe (Observable/Promise ใน template)
// 2. httpResource (Angular signal resource)
// 3. form signals พร้อม metadata

import { AsyncPipe, DatePipe } from '@angular/common';
// AsyncPipe - unwrap Observable/Promise ใน template ด้วย "| async"
// DatePipe - format วันที่ เช่น "2014-12-09" → "Dec 9, 2014"

import { httpResource } from '@angular/common/http';
// httpResource - สร้าง signal resource สำหรับ HTTP request

import {
  ChangeDetectionStrategy,
  Component,
  Resource,
  computed,
  effect,
  input,
  linkedSignal,
  resource,
} from '@angular/core';
// Resource - TypeScript type ของ Angular resource
// computed - signal ที่คำนวณค่าจาก signal อื่น
// effect - รัน side effect เมื่อ signal เปลี่ยน
// linkedSignal - signal ที่ sync กับ source
// resource - สร้าง resource จาก async loader function

import {
  FieldContext,
  applyEach,
  createManagedMetadataKey,
  form,
  metadata,
} from '@angular/forms/signals';
// FieldContext - context ของ form field ใน form signal tree
// applyEach - apply schema ให้กับทุก element ใน array field
// createManagedMetadataKey - สร้าง key สำหรับเก็บ metadata พิเศษใน form field
// form - สร้าง form signal
// metadata - เพิ่ม metadata ให้กับ form field

import { ActivatedRoute, RouterLink } from '@angular/router';
// ActivatedRoute - route context สำหรับ relative navigation
// RouterLink - directive navigation

import { fetchResource } from '../../helpers';
// fetch helper สำหรับดึงข้อมูล async โดยใช้ browser Fetch API

import { ExtractIdPipe } from '../../pipes/extract-id-pipe';
// Pipe ดึง ID จาก SWAPI URL

import { Film, Person, Planet } from '../../types';
// TypeScript interfaces ของข้อมูลจาก SWAPI

@Component({
  selector: 'app-person-view',
  imports: [RouterLink, AsyncPipe, DatePipe, ExtractIdPipe],
  templateUrl: './person-view.html',
  styleUrl: './person-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonView {

  readonly data = input.required<Person>();
  // รับ Person object จาก PersonViewPage

  readonly moduleRoute = input.required<ActivatedRoute>();
  // รับ ActivatedRoute ของ StarWarsRoot เพื่อ navigate relative ไปยัง planets/films

  // =============================================================
  // วิธีที่ 1: Async Pipe (fetch ด้วย Promise ใน template)
  // =============================================================

  protected readonly asyncData = computed(() => {
    // computed signal คำนวณ fetch promises จาก data
    const { homeworld, films } = this.data();
    // destructure homeworld URL และ films URLs จาก Person data

    return {
      homeworld$: fetchResource<Planet>(homeworld),
      // fetch Planet data จาก homeworld URL (Promise<Planet | null>)
      // $ คือ convention สำหรับ async value

      films: films.map((url) => fetchResource<Film>(url)),
      // map URL array เป็น array ของ Promise<Film>
    } as const;
  });

  // =============================================================
  // วิธีที่ 2: httpResource (Angular signal-based resource)
  // =============================================================

  protected readonly homeworldResource = httpResource<Planet>(
    () => this.data().homeworld ?? undefined,
    // factory function: ดึง homeworld URL จาก data signal
    // ?? undefined: httpResource จะไม่ fetch ถ้า URL เป็น undefined
  ).asReadonly();

  protected readonly filmsResource = resource({
    // resource() สร้าง async resource ที่ track params signal
    params: () => this.data().films,
    // params: array ของ film URLs (เปลี่ยนเมื่อ data input เปลี่ยน)

    loader: async ({ params, abortSignal }) =>
      await Promise.all(params.map(async (url) => await fetchResource<Film>(url, abortSignal))),
    // loader: fetch ทุก film URL พร้อมกัน (parallel) ด้วย Promise.all
    // abortSignal ใช้ยกเลิก fetch เมื่อ component destroy
  }).asReadonly();

  // =============================================================
  // วิธีที่ 3: Form Signals พร้อม Metadata (advanced pattern)
  // =============================================================

  protected readonly filmResourceKey = createManagedMetadataKey<
    Resource<Film | undefined>,
    FieldContext<string>
    // type parameters: T = Resource<Film>, Context = FieldContext<string>
  >((ctx) => {
    // factory สร้าง httpResource สำหรับแต่ละ film URL field
    const resource = httpResource<Film>(() => ctx()!.value());
    // ดึงค่า URL จาก form field แล้ว fetch film

    const guardEffectRef = effect((onCleanup) => {
      // effect ที่ track fieldTree signal
      ctx()!.fieldTree();
      // access fieldTree เพื่อ subscribe

      onCleanup(() => {
        // cleanup: destroy effect และ resource เมื่อ field ถูก remove
        guardEffectRef.destroy();
        resource.destroy();
      });
    });

    return resource.asReadonly();
    // return resource เพื่อให้ template ใช้ผ่าน metadata()
  });

  protected readonly filmsForm = form(
    // สร้าง form signal จาก films array ใน data
    linkedSignal(() => this.data().films),
    // linkedSignal sync กับ data().films (re-create form เมื่อ person เปลี่ยน)

    (path) => {
      applyEach(path, (eachPath) => {
        // สำหรับทุก element ใน films array
        metadata(eachPath, this.filmResourceKey, (ctx) => ctx);
        // เพิ่ม filmResourceKey metadata ให้กับแต่ละ film field
        // ทำให้ template สามารถเรียก filmFieldTree().metadata(filmResourceKey) ได้
      });
    },
  );
}
