import { AccountScreen } from "@/features/account/screen";

export const metadata = { title: "Inscription" };
export default async function SignUpPage({ searchParams }: PageProps<"/inscription">) {
  return <AccountScreen signup target={(await searchParams).retour} />;
}
