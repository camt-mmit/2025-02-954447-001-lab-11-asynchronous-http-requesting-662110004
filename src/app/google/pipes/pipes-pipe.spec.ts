// ไฟล์นี้คือ Unit Test สำหรับ ExtractNestedDatePipe
// สร้างโดย Angular CLI เป็น boilerplate test สำหรับ pipe
// หมายเหตุ: import ชื่อ PipesPipe แต่ class จริงคือ ExtractNestedDatePipe
// (Angular CLI สร้างชื่อ test จาก filename = pipes-pipe.spec.ts → PipesPipe)

import { PipesPipe } from './pipes-pipe';
// import pipe ที่จะทดสอบ
// หมายเหตุ: ชื่อ export จริงคือ ExtractNestedDatePipe ไม่ใช่ PipesPipe
// Angular CLI สร้าง test file ที่ reference ชื่อผิด (ไม่ส่งผลต่อ production code)

describe('PipesPipe', () => {
  // grouping tests สำหรับ pipe

  it('create an instance', () => {
    // smoke test: ตรวจว่า pipe สร้าง instance ได้
    const pipe = new PipesPipe();
    // สร้าง pipe โดยตรง (pipe ไม่ต้องการ dependency injection)

    expect(pipe).toBeTruthy();
    // ตรวจว่า instance ไม่ใช่ null/undefined
  });
});
