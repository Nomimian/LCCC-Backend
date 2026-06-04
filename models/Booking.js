import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^[\d\s+\-()]{10,20}$/, 'Please enter a valid phone number'],
    },
    service: {
      type: String,
      required: [true, 'Service type is required'],
      enum: [
        'AC Installation',
        'AC Repair',
        'AC Maintenance',
        'Gas Charging',
        'Electrical Repairs',
        'Annual Contracts',
      ],
    },
    area: {
      type: String,
      required: [true, 'Area is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    time: {
      type: String,
      required: [true, 'Preferred time is required'],
      enum: ['8:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM'],
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    assignedTechnician: {
      type: String,
      default: null,
    },
    notes: {
      type: String,
      default: null,
    },
    totalAmount: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
bookingSchema.index({ status: 1, date: 1 });
bookingSchema.index({ phone: 1 });
bookingSchema.index({ createdAt: -1 });

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
