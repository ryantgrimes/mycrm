import ContactList from "@/components/ContactList";

export default function ContactsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
        <p className="text-gray-500 mt-1">
          Manage your contacts and sync with Microsoft 365.
        </p>
      </div>
      <ContactList />
    </div>
  );
}
