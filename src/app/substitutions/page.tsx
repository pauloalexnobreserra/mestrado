import { AppHeader } from "@/components/app-header";
import { SubstitutionForm } from "./substitution-form";

export default function SubstitutionsPage() {
  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Recomendação de Substituições" />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <SubstitutionForm />
      </main>
    </div>
  );
}
