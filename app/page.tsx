import WorkloadForm from "../components/WorkloadForm";
import { APP_NAME, TAGLINE } from "../lib/brand";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-6 sm:p-8">
      <h1 className="text-3xl font-bold text-gray-900">{APP_NAME}</h1>
      <p className="mt-2 mb-8 text-gray-700">
        {TAGLINE} Describe how you use AI models below.
      </p>
      <WorkloadForm />
    </main>
  );
}