// ไฟล์นี้คือ Component สำหรับแสดงรายละเอียดของดาวเคราะห์ 1 ดวง
// ดึงข้อมูล residents (People) และ films จาก URL arrays ใน Planet object

import { DatePipe } from '@angular/common';
// DatePipe format วันที่ created/edited

import { ChangeDetectionStrategy, Component, input, resource } from '@angular/core';
// resource() สร้าง async resource

import { ActivatedRoute, RouterLink } from '@angular/router';
import { fetchResource } from '../../helpers';
import { ExtractIdPipe } from '../../pipes/extract-id-pipe';

import { Person, Planet, Film } from '../../types';
// TypeScript interfaces

@Component({
  selector: 'app-planet-view',
  imports: [RouterLink, DatePipe, ExtractIdPipe],
  templateUrl: './planet-view.html',
  styleUrl: './planet-view.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanetView {

  readonly data = input.required<Planet>();
  // รับ Planet object จาก PlanetViewPage

  readonly moduleRoute = input.required<ActivatedRoute>();
  // รับ ActivatedRoute ของ module root เพื่อ navigate ไป people และ films

  protected readonly residentsResource = resource({
    // resource สำหรับผู้อาศัยบนดาว
    params: () => this.data().residents,
    // residents URL array จาก planet.residents

    loader: async (
      { params, abortSignal },
    ) =>
      await Promise.all(params.map(async (url) => await fetchResource<Person>(url, abortSignal))),
    // fetch ทุก resident (Person) พร้อมกัน
  }).asReadonly();

  protected readonly filmsResource = resource({
    // resource สำหรับ films ที่ดาวนี้ปรากฏ
    params: () => this.data().films,
    // films URL array จาก planet.films

    loader: async ({ params, abortSignal }) =>
      await Promise.all(params.map(async (url) => await fetchResource<Film>(url, abortSignal))),
    // fetch ทุก film พร้อมกัน
  }).asReadonly();
}
