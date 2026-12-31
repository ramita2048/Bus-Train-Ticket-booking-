const cities = ["Coimbatore", "Chennai", "Madurai", "Salem", "Trichy"];
const fares = { Bus: 350, Train: 250 };
let selected = [], trip = {};
const $ = id => document.getElementById(id);

cities.forEach(c => { $("from").add(new Option(c)); $("to").add(new Option(c)); });
$("to").selectedIndex = 1;
const now = new Date();
$("date").min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().split("T")[0];

// Booked seats are saved for each route and date
const key = () => [trip.type, trip.from, trip.to, trip.date].join("_");
const booked = () => JSON.parse(localStorage.getItem(key()) || "[]");

$("search").onclick = () => {
  trip = { type: $("type").value, from: $("from").value, to: $("to").value, date: $("date").value };
  $("ticket").classList.add("hide");
  $("seatBox").classList.add("hide");
  if (trip.from === trip.to) return $("error").textContent = "From and To cannot be the same.";
  if (!trip.date || trip.date < $("date").min) return $("error").textContent = "Please choose a valid date.";
  $("error").textContent = $("error2").textContent = "";
  $("route").textContent = `${trip.type}: ${trip.from} to ${trip.to} on ${trip.date} (Rs.${fares[trip.type]} per seat)`;
  $("seatBox").classList.remove("hide");
  drawSeats();
};

function drawSeats() {
  selected = [];
  $("seats").innerHTML = "";
  for (let n = 1; n <= 24; n++) {
    const b = document.createElement("button");
    b.textContent = n;
    b.className = "seat";
    b.disabled = booked().includes(n);
    b.onclick = () => toggle(n, b);
    $("seats").appendChild(b);
  }
  showTotal();
}

function toggle(n, b) {
  if (selected.includes(n)) selected = selected.filter(s => s !== n);
  else if (selected.length < 6) selected.push(n);
  else return;
  b.classList.toggle("sel");
  showTotal();
}

const showTotal = () =>
  $("total").textContent = `Seats: ${selected.join(", ") || "none"} | Total: Rs.${selected.length * fares[trip.type]}`;

$("book").onclick = () => {
  const name = $("pname").value.trim(), phone = $("phone").value.trim();
  if (!selected.length) return $("error2").textContent = "Select at least one seat.";
  if (!/^[A-Za-z .]{3,}$/.test(name)) return $("error2").textContent = "Enter a valid name.";
  if (!/^[6-9]\d{9}$/.test(phone)) return $("error2").textContent = "Enter a valid 10-digit mobile number.";
  localStorage.setItem(key(), JSON.stringify([...booked(), ...selected]));
  $("ticket").innerHTML = `<h2>Booking Confirmed</h2><p>ID: QT${Date.now().toString().slice(-6)}</p>
    <p>Name: ${name}</p><p>${$("route").textContent}</p><p>${$("total").textContent}</p>`;
  $("ticket").classList.remove("hide");
  $("error2").textContent = "";
  drawSeats();
};
