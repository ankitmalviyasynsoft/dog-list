import mongoose, { Schema, Types } from "mongoose";

export interface ISubBreed {
  _id: Types.ObjectId;
  name: string;
  normalizedName: string;
}

export interface IDog {
  _id: Types.ObjectId;
  name: string;
  normalizedName: string;
  slug: string;
  subBreeds: ISubBreed[];
  createdAt: Date;
  updatedAt: Date;
}

const subBreedSchema = new Schema<ISubBreed>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 80,
    },
    normalizedName: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
  },
  { _id: true }
);

const dogSchema = new Schema<IDog>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 80,
    },
    normalizedName: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    subBreeds: {
      type: [subBreedSchema],
      default: [],
      validate: {
        validator(items: ISubBreed[]): boolean {
          const seen = new Set<string>();
          for (const item of items) {
            const key = item.normalizedName.toLowerCase();
            if (seen.has(key)) {
              return false;
            }
            seen.add(key);
          }
          return true;
        },
        message: "Duplicate sub-breeds are not allowed within the same breed.",
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

dogSchema.index({ "subBreeds.normalizedName": 1 });

export const DogModel =
  (mongoose.models.Dog as mongoose.Model<IDog> | undefined) ??
  mongoose.model<IDog>("Dog", dogSchema);
