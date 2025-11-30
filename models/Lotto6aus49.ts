import mongoose, { Schema, Model } from 'mongoose';
import { Lotto6aus49Result } from '@/types';

const Lotto6aus49Schema = new Schema<Lotto6aus49Result>(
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
          return v.length === 6 && v.every((n) => n >= 1 && n <= 49);
        },
        message: 'Numbers must be 6 numbers between 1 and 49',
      },
    },
    superNumber: {
      type: Number,
      required: true,
      min: 0,
      max: 9,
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

// Create compound index for efficient queries
Lotto6aus49Schema.index({ drawDate: -1, drawNumber: -1 });

export const Lotto6aus49: Model<Lotto6aus49Result> =
  mongoose.models.Lotto6aus49 || mongoose.model<Lotto6aus49Result>('Lotto6aus49', Lotto6aus49Schema);
