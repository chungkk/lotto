import mongoose, { Schema, Model } from 'mongoose';
import { EurojackpotResult } from '@/types';

const EurojackpotSchema = new Schema<EurojackpotResult>(
  {
    drawDate: {
      type: Date,
      required: true,
      index: true,
    },
    numbers: {
      type: [Number],
      required: true,
      validate: {
        validator: function (v: number[]) {
          return v.length === 5 && v.every((n) => n >= 1 && n <= 50);
        },
        message: 'Numbers must be 5 numbers between 1 and 50',
      },
    },
    euroNumbers: {
      type: [Number],
      required: true,
      validate: {
        validator: function (v: number[]) {
          return v.length === 2 && v.every((n) => n >= 1 && n <= 12);
        },
        message: 'Euro numbers must be 2 numbers between 1 and 12',
      },
    },
    drawNumber: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

EurojackpotSchema.index({ drawDate: -1, drawNumber: -1 });

export const Eurojackpot: Model<EurojackpotResult> =
  mongoose.models.Eurojackpot || mongoose.model<EurojackpotResult>('Eurojackpot', EurojackpotSchema);
