import EmailView from "@/components/EmailView";

export default function EmailPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Email</h1>
        <p className="text-gray-500 mt-1">
          View and send emails through Microsoft 365.
        </p>
      </div>
      <EmailView />
    </div>
  );
}
