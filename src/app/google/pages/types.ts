// ไฟล์นี้ประกาศ FormPage interface สำหรับ page components ที่มี form
// ใช้เป็น type contract กับ canDeactivate guard เพื่อตรวจสอบ dirty state ก่อน navigate ออก

export interface FormPage {
  // Interface ที่ page components ทุกตัวที่มี form ต้อง implement
  // ทำหน้าที่เป็น "contract" — บอกว่า component นี้มี form และ guard สามารถตรวจสอบได้

  /**
   * Indicates whether the form contained within the page has unsaved changes.
   */
  dirty(): boolean;
  // method ตรวจสอบว่า form มีข้อมูลที่ยังไม่ save หรือไม่
  // คืน true ถ้า user กรอกข้อมูลแล้วแต่ยังไม่ save
  // ใช้โดย canDeactivate guard ใน google/routes.ts:
  //   ถ้า dirty() = true → แสดง confirm dialog ก่อนออกจากหน้า
  //   ถ้า dirty() = false → ออกได้เลย ไม่มีข้อมูลสูญหาย

  /**
   * Called when the form should be submitted.  The implementation may
   * perform validation and any asynchronous persistence work required.
   */
  save(): Promise<void>;
  // method สำหรับ submit form และ save ข้อมูลไปยัง API
  // เป็น async (Promise<void>) เพราะต้อง call HTTP API
  // implementation ใน component จะ: validate → call service → navigate back หรือ show error

  /**
   * Invoked when the user cancels the operation and wishes to navigate away
   * without saving.
   */
  cancel(): void;
  // method สำหรับ cancel form และ navigate กลับโดยไม่ save
  // canDeactivate guard จะถาม confirm ก่อน ถ้า dirty() = true
}
