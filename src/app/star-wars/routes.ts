// ไฟล์นี้กำหนด routing ทั้งหมดของ Star Wars module
// ถูกโหลดแบบ lazy จาก app.routes.ts เมื่อ user เข้า /star-wars

import { Routes } from '@angular/router';
// Routes คือ type array ของ route definition

import { FilmViewPage } from './pages/film-view-page/film-view-page';
// Page สำหรับแสดงรายละเอียดของ Film 1 เรื่อง

import { FilmsListPage } from './pages/films-list-page/films-list-page';
// Page สำหรับแสดงรายการ Films ทั้งหมดพร้อม search และ pagination

import { PeopleListPage } from './pages/people-list-page/people-list-page';
// Page สำหรับแสดงรายการบุคคล (People) พร้อม search และ pagination

import { PersonViewPage } from './pages/person-view-page/person-view-page';
// Page สำหรับแสดงรายละเอียดของบุคคล 1 คน

import { PlanetViewPage } from './pages/planet-view-page/planet-view-page';
// Page สำหรับแสดงรายละเอียดของดาวเคราะห์ 1 ดวง

import { PlanetsListPage } from './pages/planets-list-page/planets-list-page';
// Page สำหรับแสดงรายการดาวเคราะห์พร้อม search และ pagination

import { StarWarsRoot } from './pages/star-wars-root/star-wars-root';
// Root component ของ Star Wars module - แสดง navigation bar (People/Planets/Films)

export default [
  // export default (ไม่ใช่ named export) เพราะ loadChildren ใช้ dynamic import

  {
    path: '',
    // path ว่าง = /star-wars
    component: StarWarsRoot,
    // Render StarWarsRoot เป็น layout wrapper (มี nav + router-outlet)
    children: [
      // child routes ทั้งหมดจะ render ใน <router-outlet> ของ StarWarsRoot

      { path: '', redirectTo: 'people', pathMatch: 'full' },
      // เมื่อ URL เป็น /star-wars (ตรงๆ) redirect ไปที่ /star-wars/people

      {
        path: 'people',
        // /star-wars/people
        children: [
          { path: '', component: PeopleListPage },
          // /star-wars/people (index) = แสดงรายการ people

          { path: ':id', component: PersonViewPage },
          // /star-wars/people/1, /star-wars/people/5 ฯลฯ
          // :id คือ route parameter ถูก inject เป็น input() ใน PersonViewPage
        ],
      },

      {
        path: 'films',
        // /star-wars/films
        children: [
          { path: '', component: FilmsListPage },
          // /star-wars/films = รายการ films

          { path: ':id', component: FilmViewPage },
          // /star-wars/films/1 = รายละเอียด film
        ],
      },

      {
        path: 'planets',
        // /star-wars/planets
        children: [
          { path: '', component: PlanetsListPage },
          // /star-wars/planets = รายการดาว

          { path: ':id', component: PlanetViewPage },
          // /star-wars/planets/1 = รายละเอียดดาว
        ],
      },
    ],
  },
] as Routes;
// cast เป็น Routes type เพื่อ type safety
