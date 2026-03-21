// ไฟล์นี้คือ Unit Test สำหรับ FilmsList component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilmsList } from './films-list';
// dumb component แสดง list ของ SWAPI Films

describe('FilmsList', () => {
  let component: FilmsList;
  let fixture: ComponentFixture<FilmsList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilmsList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilmsList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
