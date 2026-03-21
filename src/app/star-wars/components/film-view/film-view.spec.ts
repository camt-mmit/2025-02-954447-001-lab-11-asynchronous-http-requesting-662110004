// ไฟล์นี้คือ Unit Test สำหรับ FilmView component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilmView } from './film-view';
// component แสดงรายละเอียด film + characters + planets

describe('FilmView', () => {
  let component: FilmView;
  let fixture: ComponentFixture<FilmView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilmView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilmView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
