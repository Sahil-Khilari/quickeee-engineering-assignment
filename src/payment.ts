export const cards = {
  Visa: "4111 1111 1111 1111",
  Mastercard: "5555 5555 5555 4444",
  RuPay: "6070 0000 0000 0001",
};
export const banks = [
  "Axis Bank",
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Bank of Baroda",
  "Bank of India",
  "Canara Bank",
  "Federal Bank",
  "IDBI Bank",
  "IDFC FIRST Bank",
  "Indian Bank",
  "IndusInd Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Union Bank of India",
  "Yes Bank",
];
export function network(number: string) {
  const n = number.replaceAll(" ", "");
  if (n.startsWith("4")) return "Visa";
  if (/^5[1-5]/.test(n) || (+n.slice(0, 4) >= 2221 && +n.slice(0, 4) <= 2720))
    return "Mastercard";
  if (/^(60|65|81|82|508|353|356)/.test(n)) return "RuPay";
  return "";
}
export function validExpiry(value: string, date = new Date()) {
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) return false;
  const [month, year] = value.split("/").map(Number);
  return new Date(2000 + year, month) > date;
}
export const validUpi = (id: string) =>
  /^[a-z\d][a-z\d._-]{1,254}@[a-z][a-z\d]{1,63}$/i.test(id);
export const digits = (value: string, length: number) =>
  value.replace(/\D/g, "").slice(0, length);
export function group(value: string, size: number) {
  return (
    value
      .match(new RegExp(".{1," + size + "}", "g"))
      ?.join(size === 4 ? " " : "/") || ""
  );
}
export const addressLabels = {
  name: "Full name",
  phone: "Mobile number",
  street: "Flat, street and area",
  city: "City",
  state: "State",
  pin: "PIN code",
};
export type Address = Record<keyof typeof addressLabels, string>;
export function addressError(field: keyof Address, value: string) {
  if (field === "phone" && !/^[6-9]\d{9}$/.test(value))
    return "Use a 10-digit Indian mobile number.";
  if (field === "pin" && !/^[1-9]\d{5}$/.test(value))
    return "Enter a valid 6-digit PIN code.";
  if (value.trim().length < (field === "street" ? 5 : 2))
    return "Enter " + addressLabels[field].toLowerCase() + ".";
  return "";
}
