type BookingStatus = "confirmed" | "cancelled";

interface ICreateBooking {
  event_id: number;
  tickets_booked: number;
}

interface IBooking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

interface IUserBooking {
  id: number;
  event: {
    id: number;
    title: string;
    date: Date;
    location: string;
  };
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
}

export type {
  BookingStatus,
  ICreateBooking,
  IBooking,
  IUserBooking,
};