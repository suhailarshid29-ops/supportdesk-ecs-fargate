const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/supportdesk";

const ticketSchema = new mongoose.Schema({
  subject: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  requester: { type: String, required: true, trim: true },
  department: { type: String, default: "General" },
  priority: { type: String, enum: ["Low", "Medium", "High", "Urgent"], default: "Medium" },
  status: { type: String, enum: ["Open", "In Progress", "Resolved"], default: "Open" },
  category: { type: String, default: "Other" }
}, { timestamps: true });

const Ticket = mongoose.model("Ticket", ticketSchema);

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "OK", service: "SupportDesk API" });
});

app.get("/api/tickets", async (_req, res) => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: "Could not retrieve tickets", error: error.message });
  }
});

app.post("/api/tickets", async (req, res) => {
  try {
    const { subject, requester } = req.body;
    if (!subject?.trim() || !requester?.trim()) {
      return res.status(400).json({ message: "Subject and requester are required." });
    }
    const ticket = await Ticket.create(req.body);
    res.status(201).json(ticket);
  } catch (error) {
    res.status(400).json({ message: "Could not create ticket", error: error.message });
  }
});

app.patch("/api/tickets/:id", async (req, res) => {
  try {
    const allowed = ["status", "priority", "department", "category", "description", "subject", "requester"];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const ticket = await Ticket.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json(ticket);
  } catch (error) {
    res.status(400).json({ message: "Could not update ticket", error: error.message });
  }
});

app.delete("/api/tickets/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndDelete(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json({ message: "Ticket deleted" });
  } catch (error) {
    res.status(400).json({ message: "Could not delete ticket", error: error.message });
  }
});

async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");
    if (await Ticket.countDocuments() === 0) {
      await Ticket.insertMany([
        { subject: "Unable to connect to office Wi-Fi", requester: "Aarav Mehta", department: "Operations", category: "Network", priority: "High", status: "Open", description: "Unable to connect to the office wireless network." },
        { subject: "Laptop running very slowly", requester: "Sarah Khan", department: "Finance", category: "Hardware", priority: "Medium", status: "In Progress", description: "Laptop performance has dropped significantly." },
        { subject: "Request access to shared drive", requester: "Omar Farooq", department: "Marketing", category: "Access", priority: "Low", status: "Resolved", description: "Needs access to the marketing shared drive." },
        { subject: "Email not syncing on mobile", requester: "Maya Thomas", department: "Human Resources", category: "Software", priority: "Urgent", status: "Open", description: "Work email is not syncing on the mobile device." },
        { subject: "Printer showing offline", requester: "Zain Ali", department: "Operations", category: "Hardware", priority: "Medium", status: "In Progress", description: "The shared office printer appears offline." }
      ]);
      console.log("Inserted sample support tickets");
    }
    app.listen(PORT, "0.0.0.0", () => console.log(`SupportDesk API listening on ${PORT}`));
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}
start();