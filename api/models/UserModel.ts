import mongoose from 'mongoose';

// createdAt and updatedAt respond to loginFirst and loginLatest
var UserSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true },
        username: { type: String, required: true, index: true, unique: true },
        role: { type: String, required: true },
        title: { type: String, required: true },
        groups: { type: Array, required: true },
        loginCounter: { type: Number, required: true },
    },
    { timestamps: true }
);

// // Virtual for user's full name
// UserSchema
//     .virtual("fullName")
//     .get(function () {
//         return this.firstName + " " + this.lastName;
//     });

export default mongoose.model('User', UserSchema);
