(() => {
  const PHONE = "96170933665";

  // Placeholder fleet: swap names, photos and details for the agency's real cars.
  const cars = [
    { id: "prado", make: "Toyota", model: "Land Cruiser Prado", type: "suv", seats: 7, bags: 4, gear: "Automatic", fuel: "Petrol" },
    { id: "carnival", make: "Kia", model: "Carnival", type: "van", seats: 8, bags: 5, gear: "Automatic", fuel: "Petrol" },
    { id: "santafe", make: "Hyundai", model: "Santa Fe", type: "suv", seats: 7, bags: 3, gear: "Automatic", fuel: "Petrol" },
    { id: "patrol", make: "Nissan", model: "Patrol", type: "suv", seats: 8, bags: 5, gear: "Automatic", fuel: "Petrol" },
    { id: "rav4", make: "Toyota", model: "RAV4 Hybrid", type: "suv", seats: 5, bags: 3, gear: "Automatic", fuel: "Hybrid" },
    { id: "sportage", make: "Kia", model: "Sportage", type: "suv", seats: 5, bags: 3, gear: "Automatic", fuel: "Petrol" }
  ];

  const grid = document.getElementById("grid");
  grid.innerHTML = cars.map(c => `
    <article class="card" data-id="${c.id}" data-type="${c.type}" data-seats="${c.seats}" tabindex="0">
      <div class="card__head">
        <div><p class="card__make">${c.make}</p><h3 class="card__name">${c.model}</h3></div>
        <span class="card__seats">${c.seats} seats</span>
      </div>
      <div class="card__photo"><img src="img/${c.id}.jpg" alt="${c.make} ${c.model}" loading="lazy"></div>
      <div class="card__foot"><span>${c.gear} · ${c.fuel}</span><b>Details</b></div>
    </article>`).join("");

  document.querySelectorAll("#filters button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("#filters button").forEach(x => x.classList.toggle("on", x === b));
    const f = b.dataset.f;
    grid.querySelectorAll(".card").forEach(card => {
      const show = f === "all" || (f === "7" ? +card.dataset.seats >= 7 : card.dataset.type === f);
      card.classList.toggle("hide", !show);
    });
  }));

  const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

  // detail sheet
  const sheet = document.getElementById("sheet");
  const $ = id => document.getElementById(id);
  function open(id) {
    const c = cars.find(x => x.id === id);
    $("s-img").src = `img/${c.id}.jpg`;
    $("s-img").alt = `${c.make} ${c.model}`;
    $("s-make").textContent = c.make;
    $("s-name").textContent = c.model;
    $("s-specs").innerHTML = [["Seats", c.seats], ["Luggage", `${c.bags} bags`], ["Gearbox", c.gear], ["Fuel", c.fuel]]
      .map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("");
    $("s-wa").href = wa(`Hello Car Check, is the ${c.make} ${c.model} available? My dates are: `);
    sheet.classList.add("open");
    sheet.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
  }
  function close() {
    sheet.classList.remove("open");
    sheet.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
  }
  grid.addEventListener("click", e => { const c = e.target.closest(".card"); if (c) open(c.dataset.id); });
  grid.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.classList.contains("card")) open(e.target.dataset.id); });
  $("sClose").addEventListener("click", close);
  sheet.addEventListener("click", e => { if (e.target === sheet) close(); });
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  // booking form
  const sel = $("carSelect");
  sel.innerHTML = cars.map(c => `<option value="${c.id}">${c.make} ${c.model}</option>`).join("");
  $("bookForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const c = cars.find(x => x.id === f.get("car"));
    const lines = [
      "Hello Car Check, I'd like to rent a car.",
      `Car: ${c.make} ${c.model}`,
      `From ${f.get("from")} to ${f.get("to")}`,
      f.get("place") && `Pick-up: ${f.get("place")}`,
      f.get("name") && `Name: ${f.get("name")}`
    ].filter(Boolean);
    window.open(wa(lines.join("\n")), "_blank", "noopener");
  });
})();
