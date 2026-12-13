import { beforeEach, describe, expect, it } from "vitest";
import { checkPassword, createSessionValue, verifySessionValue } from "./session";

beforeEach(() => {
  process.env.SESSION_SECRET = "test-secret-0123456789";
  process.env.FAMILY_PASSWORD = "hello";
});

describe("session", () => {
  it("cookie hợp lệ được chấp nhận", () => {
    expect(verifySessionValue(createSessionValue())).toBe(true);
  });
  it("cookie hết hạn bị từ chối", () => {
    const v = createSessionValue(0);
    expect(verifySessionValue(v, Date.now())).toBe(false);
  });
  it("cookie bị sửa bị từ chối", () => {
    const [exp, sig] = createSessionValue().split(".");
    expect(verifySessionValue(`${Number(exp) + 1}.${sig}`)).toBe(false);
    expect(verifySessionValue(`${exp}.x${sig.slice(1)}`)).toBe(false);
    expect(verifySessionValue("garbage")).toBe(false);
    expect(verifySessionValue(undefined)).toBe(false);
  });
  it("cookie ký bằng secret khác bị từ chối", () => {
    const v = createSessionValue();
    process.env.SESSION_SECRET = "another-secret-0123456789";
    expect(verifySessionValue(v)).toBe(false);
  });
  it("kiểm tra mật khẩu", () => {
    expect(checkPassword("hello")).toBe(true);
    expect(checkPassword("hellO")).toBe(false);
  });
});
