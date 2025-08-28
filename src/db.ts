import mongoose, { model, Schema } from "mongoose";

// Connection string for local MongoDB
const mongoURI = "mongodb://localhost:27017/SecondBrain";

// Connect to MongoDB with error handling
mongoose
  .connect(mongoURI)
  .then(() => {
    console.log("✅ Connected to MongoDB successfully");
  })
  .catch((error) => {
    console.error("❌ MongoDB connection error:", error);
  });

const newUser = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

const contentSchema = new Schema({
  title: {type: String, required: true},
  link: {type: String, required: true},
  type: {type: String, required: true},
  tags: [{type: mongoose.Types.ObjectId, ref: 'Tag'}],
  userId: {type: mongoose.Types.ObjectId, ref: 'User', required: true},
  

})

const LinkSchema = new Schema({
  hash: String,
  userId: { type: mongoose.Types.ObjectId, ref: 'User', required: true, unique: true },
})

export const userModel = model("User", newUser);
export const contentModel = model("Content", contentSchema);
export const linkModel = model("Links", LinkSchema);
