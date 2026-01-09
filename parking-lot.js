const express = require("express");
const app = express();
app.use(express.json());

const port = 3000;

app.get("/", (req, res) => {
  res.send("Server is running");
});

let parkingLot = [];
let totalCapacity = 10;
let hourlyRate = 10;

for (let i = 1; i <= totalCapacity; i++) {
  parkingLot.push({
    slotNumber: i,
    isOccupied: false,
    type: null,
    ticketId: null,
    entryTime: null,
  });
}

const generateTicketId = () => {
  return "TICKET-" + Math.random().toString(36).substr(2, 9).toUpperCase();
};

app.get("/get-stats", (req, res) => {
  const isOccupiedCount = parkingLot.filter((slot) => slot.isOccupied).length;
  res.json({ isOccupiedCount });
});

app.post("/park", (req, res) => {
  const { type } = req.body;
  if (type !== "car" && type !== "bike") {
    return res
      .status(400)
      .json({ message: "Invalid vehicle type. Use 'car' or 'bike'." });
  }

  const availableSlot = parkingLot.find((slot) => !slot.isOccupied);

  if (!availableSlot) {
    return res.status(400).json({ message: "Parking is full" });
  }

  availableSlot.isOccupied = true;
  availableSlot.type = type;
  availableSlot.ticketId = generateTicketId();
  availableSlot.entryTime = Date.now();

  res.status(200).json({
    message: "Vehicle parked successfully",
    slotNumber: availableSlot.slotNumber,
    ticketId: availableSlot.ticketId,
  });
});

app.post("/exit", (req, res) => {
  const { ticketId } = req.body;

  if (!ticketId) {
    return res.status(400).json({ message: "Ticket ID is required" });
  }

  const slot = parkingLot.find((s) => s.ticketId === ticketId);

  const exitTime = new Date();
  const durationHours = Math.ceil(
    (exitTime - slot.entryTime) / (1000 * 60 * 60)
  );
  const fare = durationHours * hourlyRate;

  const releaseSLot = slot.slotNumber;
  const vehicleType = slot.type;

  slot.isOccupied = false;
  slot.type = null;
  slot.ticketId = null;
  slot.entryTime = null;

  res.status(200).json({
    message: "Vehicle exited successfully",
    slotNumber: releaseSLot,
    vehicleType: vehicleType,
    durationHours: durationHours,
    fare: fare,
  });
});

app.listen(port, () => {
  console.log(`Server is listening at http://localhost:${port}`);
});
