/** True in the prototype build (NEXT_PUBLIC_DEMO_MODE=1): sample data, no API, no real payments. */
export const DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "1";
export const DEMO_LOGIN = { email: "demo@pujaweddingstore.com", password: "Demo@2026" };
export const DEMO_CODE = "123456";
