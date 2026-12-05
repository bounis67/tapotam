import Link from "next/link";
export const metadata = { title: "Aide et données" };
export default function Help() {
  return (
    <main id="contenu" className="shell help-page">
      <header className="editorial-heading">
        <p className="eyebrow">L’atelier</p>
        <h1>Aide et données.</h1>
      </header>
      <article>
        <h2>Choisir une séance</h2>
        <p>
          <Link href="/apprendre">Apprendre</Link> guide les dix doigts sur AZERTY et conserve les progrès sur
          ton compte. <Link href="/libre">Libre</Link> accueille les textes de la bibliothèque et tes propres
          passages. <Link href="/jouer">Jouer</Link> propose des défis courts.
        </p>
        <h2>Comprendre le bilan</h2>
        <p>
          La précision tient compte des frappes erronées, même corrigées. Dans Libre, la vitesse correspond
          aux caractères corrects divisés par cinq, rapportés au temps actif en minutes. Une pause interrompt
          le décompte.
        </p>
        <h2>Reprendre et réviser</h2>
        <p>
          Essaie le geste dans le tutoriel, puis tape sur la ligne qui défile. Si tu fais une erreur, la ligne montre ta frappe et la lettre attendue. Tu peux couper le son, rouvrir le guide ou recommencer le passage. Ta position est enregistrée au fil de la frappe. Finir la leçon ouvre la suivante. L’espace <Link href="/reviser">Révisions</Link> propose les rappels à J+3, J+7 et J+30. Un rappel à 90 % de précision fait avancer son calendrier.
        </p>
        <h2>Où vont mes données ?</h2>
        <p>
          Le compte conserve l’adresse e-mail, une empreinte salée du mot de passe, les séances et leurs
          résultats. Le cookie de session permet de rester connecté. Les erreurs de leçon sont comptées par
          caractère attendu. Les textes personnels du mode Libre, ses brouillons et les records du jeu sont
          stockés sur ce navigateur. Ton marque-page du roman est aussi synchronisé sur ton compte quand tu es connecté. En mode invité, il est conservé sur cet appareil.
        </p>
        <h2>Gérer mes accès</h2>
        <p>
          Tu peux vérifier ou modifier ton adresse, changer de mot de passe et supprimer le compte et sa
          progression depuis <Link href="/compte">Mon compte</Link>. Un{" "}
          <Link href="/mot-de-passe/oublie">lien de récupération</Link> permet de retrouver l’accès. La
          suppression des données locales est disponible dans les modes Libre et Jouer.
        </p>
      </article>
    </main>
  );
}
