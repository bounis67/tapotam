import { AccountScreen } from "@/features/account/screen";

export const metadata = { title: "Connexion" };
export default async function SignInPage({ searchParams }: PageProps<"/connexion">) {
  return <AccountScreen signup={false} target={(await searchParams).retour} />;
}
