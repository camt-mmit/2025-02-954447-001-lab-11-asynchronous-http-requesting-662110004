// ไฟล์นี้คือ Unit Test สำหรับ ExtractIdPipe
// สร้างโดย Angular CLI เป็น boilerplate test สำหรับ pipe

import { ExtractIdPipe } from './extract-id-pipe';
// pipe ที่ extract ID จาก SWAPI URL เช่น "https://swapi.dev/api/people/1/" → "1"

describe('ExtractIdPipe', () => {
  it('create an instance', () => {
    // smoke test: ตรวจว่า pipe สร้างได้
    const pipe = new ExtractIdPipe();
    // สร้าง pipe โดยตรง (ไม่ต้องการ DI)
    expect(pipe).toBeTruthy();
  });
});
