import mongoose, { Schema, Model } from 'mongoose';
import { KenoResult } from '@/types';

const KenoSchema = new Schema<KenoResult>(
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
          return v.length === 20 && v.every((n) => n >= 1 && n <= 70);
        },
        message: 'Numbers must be 20 numbers between 1 and 70',
      },
    },
    plus5: {
      type: String,
      required: true,
      validate: {
        validator: function (v: string) {
          return /^\d{5}$/.test(v);
        },
        message: 'plus5 must be a 5-digit number',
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

KenoSchema.index({ drawDate: -1, drawNumber: -1 });

export const Keno: Model<KenoResult> =
  mongoose.models.Keno || mongoose.model<KenoResult>('Keno', KenoSchema);
