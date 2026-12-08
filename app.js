// QUESTION 18 - PART A
// Soft Delete Implementation
// Technology: Node.js, Express.js, MongoDB and Mongoose

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

// 1. DATABASE CONNECTION
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/soft_delete_db";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((error) => console.error("Database Error:", error.message));

// 2. USER SCHEMA
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    deleted_at: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  }
);

// 3. MONGOOSE QUERY MIDDLEWARE
// Exclude soft-deleted records from normal read/update queries.
// Set { withDeleted: true } on a query when deleted records are needed.
function excludeDeleted() {
  if (!this.getOptions().withDeleted) {
    this.where({ deleted_at: null });
  }
}

userSchema.pre("find", excludeDeleted);
userSchema.pre("findOne", excludeDeleted);
userSchema.pre("countDocuments", excludeDeleted);
userSchema.pre("findOneAndUpdate", excludeDeleted);
userSchema.pre("updateOne", excludeDeleted);
userSchema.pre("updateMany", excludeDeleted);

// Exclude deleted records from aggregation pipelines by default.
userSchema.pre("aggregate", function () {
  if (!this.options.withDeleted) {
    this.pipeline().unshift({
      $match: { deleted_at: null }
    });
  }
});

// 4. SOFT DELETE METHOD
userSchema.statics.softDelete = function (id) {
  return this.findOneAndUpdate(
    { _id: id, deleted_at: null },
    { $set: { deleted_at: new Date() } },
    { new: true }
  );
};

// 5. RESTORE METHOD
userSchema.statics.restore = function (id) {
  return this.findOneAndUpdate(
    { _id: id },
    { $set: { deleted_at: null } },
    { new: true }
  ).setOptions({ withDeleted: true });
};

const User = mongoose.model("User", userSchema);

// 6. HOME ROUTE
app.get("/", (req, res) => {
  res.send("Question 18 - Soft Delete API is Running!");
});

// 7. CREATE USER
app.post("/api/users", async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({
      message: "User created successfully",
      data: user
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 8. GET ACTIVE USERS
app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json({
      message: "Active users fetched successfully",
      data: users
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 9. GET DELETED USERS
app.get("/api/users/deleted", async (req, res) => {
  try {
    const users = await User.find()
      .setOptions({ withDeleted: true })
      .where({ deleted_at: { $ne: null } });

    res.json({
      message: "Deleted users fetched successfully",
      data: users
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 10. UPDATE ACTIVE USER
app.put("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, deleted_at: null },
      req.body,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        message: "Active user not found"
      });
    }

    res.json({
      message: "User updated successfully",
      data: user
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 11. SOFT DELETE ACTIVE USER
app.delete("/api/users/:id", async (req, res) => {
  try {
    const user = await User.softDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "Active user not found"
      });
    }

    res.json({
      message: "User soft deleted successfully",
      data: user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 12. RESTORE DELETED USER
app.patch("/api/users/:id/restore", async (req, res) => {
  try {
    const user = await User.restore(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      message: "User restored successfully",
      data: user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 13. PERMANENT DELETE
// This endpoint intentionally bypasses soft-delete query middleware.
app.delete("/api/users/:id/permanent", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const result = await User.collection.deleteOne({
      _id: new mongoose.Types.ObjectId(req.params.id)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User permanently deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 14. START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
