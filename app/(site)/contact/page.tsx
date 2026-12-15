import ContactForm from "./contact-form";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">Contact Us</h1>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Reach us
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <strong className="text-slate-800">Address:</strong> School
              Road, Abuja, FCT, Nigeria
            </li>
            <li>
              <strong className="text-slate-800">Phone:</strong> 0800 000 0000
            </li>
            <li>
              <strong className="text-slate-800">Email:</strong>{" "}
              info@school.edu
            </li>
            <li>
              <strong className="text-slate-800">Office hours:</strong> Monday
              – Friday, 8:00am – 4:00pm
            </li>
          </ul>
          <p className="mt-4 text-xs text-slate-400">
            Update these details in the website content settings.
          </p>
        </section>

        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Send an enquiry
          </h2>
          <div className="mt-3">
            <ContactForm />
          </div>
        </section>
      </div>
    </div>
  );
}
