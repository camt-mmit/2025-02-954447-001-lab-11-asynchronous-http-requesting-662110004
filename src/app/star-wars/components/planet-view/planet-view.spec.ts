// ไฟล์นี้คือ Unit Test สำหรับ PlanetView component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlanetView } from './planet-view';
// component แสดงรายละเอียด planet + residents + films

describe('PlanetView', () => {
  let component: PlanetView;
  let fixture: ComponentFixture<PlanetView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlanetView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlanetView);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // test จริงต้อง set data input และ mock HttpClient
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
