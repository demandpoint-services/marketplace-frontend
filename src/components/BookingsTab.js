import BookingList from "./BookingList";

export default function BookingsTab({ bookings, onSelect }) {
  return (
    <section>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Bookings</h2>
        <p className="mt-2 text-sm text-white/45">
          Review and manage incoming client requests.
        </p>
      </div>
      <BookingList bookings={bookings} onSelect={onSelect} />
    </section>
  );
}
