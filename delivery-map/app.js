(() => {
  const orders = {
    "10412": {
      so: "10412",
      customer: "Miller Farms",
      address: "4820 County Rd 12, Greenfield, OH 45123",
      weight: "1.8k lb",
      weightRaw: "1,800 lb",
      total: "$4,090",
      pinId: "pin-miller",
      lines: [
        { id: "MULCH-CY", desc: "Hardwood Mulch", qty: "12", unit: "CY", ext: "$1,440", w: "960 lb" },
        { id: "SOIL-TOP", desc: "Screened Topsoil", qty: "8", unit: "CY", ext: "$1,120", w: "640 lb" },
        { id: "GRAV-57", desc: "#57 Gravel", qty: "4", unit: "TN", ext: "$1,530", w: "200 lb" },
      ],
    },
    "10415": {
      so: "10415",
      customer: "Jones Landscaping",
      address: "219 Maple Ave, Springfield, OH 45503",
      weight: "6.2k lb",
      weightRaw: "6,200 lb",
      total: "$4,250",
      pinId: "pin-jones",
      lines: [
        { id: "PAVER-GRY", desc: "Gray Concrete Pavers", qty: "240", unit: "EA", ext: "$2,160", w: "3,600 lb" },
        { id: "SAND-POLY", desc: "Polymeric Sand", qty: "18", unit: "BG", ext: "$540", w: "900 lb" },
        { id: "EDG-AL", desc: "Aluminum Landscape Edging", qty: "40", unit: "FT", ext: "$320", w: "80 lb" },
        { id: "MULCH-DK", desc: "Dark Brown Mulch", qty: "10", unit: "CY", ext: "$1,230", w: "1,620 lb" },
      ],
    },
    "10418": {
      so: "10418",
      customer: "Man Construction",
      address: "901 Industrial Pkwy, Springfield, OH 45505",
      weight: "320 lb",
      weightRaw: "320 lb",
      total: "$50",
      pinId: "pin-cluster",
      lines: [
        { id: "FAST-KIT", desc: "Hardware Fastener Kit", qty: "2", unit: "KT", ext: "$50", w: "320 lb" },
      ],
    },
    "10421": {
      so: "10421",
      customer: "Kind Bros",
      address: "Unverified / PO Box 77, Rural Route",
      weight: "6,200 lb",
      weightRaw: "6,200 lb",
      total: "$12,900",
      pinId: null,
      unmapped: true,
      lines: [
        { id: "LUM-2X6", desc: "Pressure Treated 2x6x12", qty: "120", unit: "EA", ext: "$4,800", w: "2,400 lb" },
        { id: "LUM-4X4", desc: "Pressure Treated 4x4x8", qty: "48", unit: "EA", ext: "$2,880", w: "1,920 lb" },
        { id: "CONC-80", desc: "Quikrete 80lb Bags", qty: "24", unit: "BG", ext: "$312", w: "1,920 lb" },
        { id: "DECK-SCR", desc: "Deck Screws Bulk", qty: "6", unit: "BX", ext: "$4,908", w: "40 lb" },
      ],
    },
  };

  // Cluster location represents multiple orders at the same ship-to (badge count = 2)
  const pins = [
    {
      id: "pin-miller",
      orderIds: ["10412"],
      left: "26%",
      top: "36%",
      label: { name: "Miller Farms", total: "$4,090", weight: "1.8k lb" },
    },
    {
      id: "pin-jones",
      orderIds: ["10415"],
      left: "50%",
      top: "50%",
      label: { name: "Jones Landscaping", total: "$4,250", weight: "6.2k lb" },
      center: true,
    },
    {
      id: "pin-cluster",
      orderIds: ["10418"],
      left: "72%",
      top: "30%",
      label: { name: "Man Construction", total: "$50", weight: "320 lb" },
      badge: 2,
      clusterNote: "2 orders at this location",
    },
  ];

  const detailPanel = document.getElementById("detail-panel");
  const detailFields = document.getElementById("detail-fields");
  const lineTbody = document.getElementById("line-tbody");
  const mapPins = document.getElementById("map-pins");
  const selectedCount = document.getElementById("selected-count");
  const rows = Array.from(document.querySelectorAll(".order-row"));

  let currentOrderId = "10415";

  function pinSvg() {
    return `
      <svg viewBox="0 0 24 36" aria-hidden="true">
        <path class="pin-fill" d="M12 0C6.5 0 2 4.5 2 10c0 7.5 10 24 10 24s10-16.5 10-24C22 4.5 17.5 0 12 0z"/>
        <circle cx="12" cy="10" r="4.2" fill="#fff"/>
      </svg>
    `;
  }

  function renderPins() {
    // Place the selected order's primary pin at map center
    const layout = pins.map((p) => {
      const isPrimaryForSelection =
        p.orderIds.includes(currentOrderId) && !orders[currentOrderId]?.unmapped;
      if (isPrimaryForSelection) {
        return { ...p, left: "50%", top: "50%" };
      }
      // Keep other pins offset so they do not collide with the centered selection
      if (p.center && !p.orderIds.includes(currentOrderId)) {
        return { ...p, left: "58%", top: "42%" };
      }
      return p;
    });

    mapPins.innerHTML = layout
      .map((p) => {
        const selected =
          p.orderIds.includes(currentOrderId) && !orders[currentOrderId]?.unmapped
            ? " selected"
            : "";
        const cluster = p.badge ? " cluster" : "";
        const badge = p.badge
          ? `<span class="pin-badge" title="${p.clusterNote || ""}">${p.badge}</span>`
          : "";
        return `
          <div
            class="pin${selected}${cluster}"
            id="${p.id}"
            data-pin="${p.id}"
            data-orders="${p.orderIds.join(",")}"
            style="left:${p.left}; top:${p.top};"
            role="button"
            tabindex="0"
            aria-label="${p.label.name}, ${p.label.total}, ${p.label.weight}${p.badge ? `, ${p.badge} orders` : ""}"
          >
            <div class="pin-label">
              <span class="name">${p.label.name}</span>
              <span class="meta">${p.label.total} · ${p.label.weight}</span>
            </div>
            <div class="pin-marker">
              ${badge}
              ${pinSvg()}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderDetail(orderId) {
    const order = orders[orderId];
    if (!order) return;

    const addressClass = order.unmapped ? "field-value warn" : "field-value";
    const addressNote = order.unmapped
      ? `<div class="field span-2"><span class="field-label">Map Status</span><span class="field-value warn">Address could not be located on the map.</span></div>`
      : "";

    detailFields.innerHTML = `
      <div class="field">
        <span class="field-label">Sales Order Number</span>
        <span class="field-value mono">${order.so}</span>
      </div>
      <div class="field">
        <span class="field-label">Customer</span>
        <span class="field-value">${order.customer}</span>
      </div>
      <div class="field span-2">
        <span class="field-label">Ship To Address</span>
        <span class="${addressClass}">${order.address}</span>
      </div>
      <div class="field">
        <span class="field-label">Total Weight</span>
        <span class="field-value">${order.weightRaw}</span>
      </div>
      <div class="field">
        <span class="field-label">Order Total</span>
        <span class="field-value">${order.total}</span>
      </div>
      ${addressNote}
    `;

    lineTbody.innerHTML = order.lines
      .map(
        (line) => `
        <tr>
          <td class="mono">${line.id}</td>
          <td>${line.desc}</td>
          <td class="num">${line.qty}</td>
          <td>${line.unit}</td>
          <td class="num">${line.ext}</td>
          <td class="num">${line.w}</td>
        </tr>
      `
      )
      .join("");
  }

  function selectOrder(orderId, { fromPin } = {}) {
    if (!orders[orderId]) return;
    currentOrderId = orderId;

    rows.forEach((row) => {
      const selected = row.dataset.order === orderId;
      row.classList.toggle("selected", selected);
      if (selected && !fromPin) {
        row.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    });

    selectedCount.textContent = "1";
    detailPanel.classList.remove("is-collapsed");
    renderDetail(orderId);
    renderPins();
  }

  // Row interactions
  rows.forEach((row) => {
    row.addEventListener("click", () => selectOrder(row.dataset.order));
    row.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectOrder(row.dataset.order);
      }
    });
  });

  // Pin interactions (delegated)
  mapPins.addEventListener("click", (e) => {
    const pin = e.target.closest(".pin");
    if (!pin) return;
    const orderIds = (pin.dataset.orders || "").split(",").filter(Boolean);
    if (orderIds[0]) selectOrder(orderIds[0], { fromPin: true });
  });

  mapPins.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const pin = e.target.closest(".pin");
    if (!pin) return;
    e.preventDefault();
    const orderIds = (pin.dataset.orders || "").split(",").filter(Boolean);
    if (orderIds[0]) selectOrder(orderIds[0], { fromPin: true });
  });

  document.getElementById("btn-close-detail").addEventListener("click", () => {
    detailPanel.classList.add("is-collapsed");
  });

  document.getElementById("btn-close-dialog").addEventListener("click", () => {
    document.querySelector(".dialog-backdrop").style.display = "none";
  });

  document.getElementById("btn-cancel").addEventListener("click", () => {
    document.querySelector(".dialog-backdrop").style.display = "none";
  });

  // Initial render
  renderDetail(currentOrderId);
  renderPins();
})();
