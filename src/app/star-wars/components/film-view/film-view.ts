// ไฟล์นี้คือ Component สำหรับแสดงรายละเอียดของ Film 1 เรื่อง
// ดึงข้อมูล characters (People) และ planets จาก URL arrays ใน Film object

import { DatePipe } from '@angular/common';
// DatePipe สำหรับ format วันที่ release_date

import { ChangeDetectionStrategy, Component, input, resource } from '@angular/core';
// resource() สร้าง async resource ที่ track params signal

import { ActivatedRoute, RouterLink } from '@angular/router';
// ActivatedRoute สำหรับ relative navigation
// RouterLink directive สำหรับ navigation links

import { fetchResource } from '../../helpers';
// browser fetch helper สำหรับดึงข้อมูลจาก URL

import { ExtractIdPipe } from '../../pipes/extract-id-pipe';
// Pipe ดึง ID จาก SWAPI URL

import { Film, Person, Planet } from '../../types';
// TypeScript interfaces

@Component({
  selector: 'app-film-view',
  imports: [RouterLink, DatePipe, ExtractIdPipe],
  templateUrl: './film-view.html',
  styleUrl: './film-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class FilmView {

  readonly data = input.required<Film>();
  // รับ Film object จาก FilmViewPage

  readonly moduleRoute = input.required<ActivatedRoute>();
  // รับ ActivatedRoute ของ module root เพื่อ navigate ไป people และ planets

  protected readonly charactersResource = resource({
    // resource() สร้าง reactive async resource
    params: () => this.data().characters,
    // params: array ของ character URLs จาก film.characters
    // re-run loader เมื่อ data() เปลี่ยน (เช่น navigate ไป film อื่น)

    loader: async ({ params, abortSignal }) =>
      await Promise.all(params.map(async (url) => await fetchResource<Person>(url, abortSignal))),
    // fetch ทุก character URL พร้อมกัน (parallel)
    // abortSignal ยกเลิก fetch เมื่อ component destroy
  }).asReadonly();

  protected readonly planetsResource = resource({
    // resource สำหรับ planets ที่ปรากฏในหนัง
    params: () => this.data().planets,
    // planets URL array จาก film.planets

    loader: async ({ params, abortSignal }) =>
      await Promise.all(params.map(async (url) => await fetchResource<Planet>(url, abortSignal))),
    // fetch ทุก planet URL พร้อมกัน
  }).asReadonly();
}
