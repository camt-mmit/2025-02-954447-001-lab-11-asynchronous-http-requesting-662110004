// ไฟล์นี้คือ Unit Test สำหรับ PlanetsListPage component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlanetsListPage } from './planets-list-page';
// page แสดง list ของ SWAPI Planets

describe('PlanetsListPage', () => {
  let component: PlanetsListPage;
  let fixture: ComponentFixture<PlanetsListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlanetsListPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlanetsListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // test จริงต้อง mock HttpClient สำหรับ SWAPI requests
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
