import { expect, test } from "vitest";
import {
  addressError,
  validExpiry,
  validUpi,
  group,
  cards,
  network,
} from "./payment";
test("supported card networks and grouping", () => {
  for (const [brand, n] of Object.entries(cards))
    expect(network(n)).toBe(brand);
  expect(network("0000")).toBe("");
  expect(group("123456789", 4)).toBe("1234 5678 9");
});
test("expiry remains valid through the last day of the month", () => {
  const now = new Date(2026, 11, 31);
  expect(validExpiry("12/26", now)).toBe(true);
  for (const s of ["13/26", "00/30", "11/26", "12/2"])
    expect(validExpiry(s, now)).toBe(false);
});
test("invalid address and UPI fields", () => {
  expect(validUpi("art.print@upi")).toBe(true);
  for (const s of ["art@", "@upi", "art@@bank", "a b@ok"])
    expect(validUpi(s)).toBe(false);
  expect(addressError("pin", "012345")).toBeTruthy();
  expect(addressError("phone", "1234567890")).toBeTruthy();
  expect(addressError("street", "  ")).toBeTruthy();
});
