// ไฟล์นี้คือ Unit Test สำหรับ PlanetViewPage component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlanetViewPage } from './planet-view-page';
// page แสดงรายละเอียดของ SWAPI Planet

describe('PlanetViewPage', () => {
  let component: PlanetViewPage;
  let fixture: ComponentFixture<PlanetViewPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlanetViewPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlanetViewPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
