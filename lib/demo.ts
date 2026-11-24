export type DemoAccount = {
  email: string;
  name: string;
  label: string;
};

export function demoAccounts(): DemoAccount[] {
  return [
    { email: "aarav@demo.com", name: "Aarav", label: "New to Bengaluru" },
    { email: "meera@demo.com", name: "Meera", label: "Host with a plan" },
    { email: "admin@demo.com", name: "Admin", label: "Trust & safety" },
  ];
}

export function isDemoMode() {
  return process.env.DEMO_MODE !== "false";
}
