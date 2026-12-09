const STORAGE_KEY = "nbbl-manager-v1";

const defaultTournaments = [
  "J1", "J2", "J3", "J4", "COPA ATAQUE", "J6", "J7", "J8", "J9", "COPA"
];

const initialPlayers = [
  ["LBICHUU", 49, [5, 6, 3, 7, 10, 2, 9, 9, 0, 0]],
  ["ZORACK", 44, [6, 5, 6, 10, 6, 5, 6, 0, 0, 0]],
  ["FRESA", 57, [0, 8, 5, 8, 12, 0, 7, 0, 0, 0]],
  ["PANDA", 5, [7, 0, 12, 0, 8, 4, 0, 1, 0, 0]],
  ["OSCAR", 18, [9, 3, 0, 4, 7, 3, 0, 4, 0, 0]],
  ["LETITRIP!", 38, [0, 0, 0, 0, 14, 11, 1, 3, 0, 0]],
  ["PEPE", -13, [0, 4, 10, 0, 1, 7, 2, 5, 0, 0]],
  ["JAVI", -59, [0, 2, 2, 2, 3, 8, 3, 6, 0, 0]],
  ["ALVARO", -41, [0, 0, 1, 1, 5, 6, 4, 7, 0, 0]],
  ["LOBO", -48, [0, 0, 4, 5, 2, 1, 5, 2, 0, 0]],
  ["RANITA", 24, [4, 0, 8, 6, 0, 0, 0, 0, 0, 0]],
  ["FISHINGMASTER", -37, [2, 1, 9, 0, 0, 0, 0, 0, 0, 0]],
  ["PEDRO", -16, [0, 0, 7, 3, 0, 0, 0, 0, 0, 0]],
  ["CrazyPink", 15, [0, 0, 0, 0, 0, 9, 0, 0, 0, 0]],
  ["DAVID", -3, [0, 0, 0, 0, 4, 0, 0, 0, 0, 0]],
  ["GUILLE", -13, [3, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["MANUEL", -20, [1, 0, 0, 0, 0, 0, 0, 0, 0, 0]]
];

function createInitialState() {
  return {
    tournaments: [...defaultTournaments],
    players: initialPlayers.map(([name, score, points], index) => ({
      id: `p${index + 1}`,
      name,
      puntuaje: score,
      points: Object.fromEntries(defaultTournaments.map((tournament, i) => [tournament, points[i] || 0]))
    }))
  };
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.players) && Array.isArray(parsed.tournaments)) return parsed;
    }
  } catch (error) {
    console.warn("No se pudieron cargar los datos guardados.", error);
  }
  return createInitialState();
}

let state = loadState();
let installPrompt = null;

const tableHead = document.getElementById("tableHead");
const tableBody = document.getElementById("tableBody");
const playerCount = document.getElementById("playerCount");
const tournamentCount = document.getElementById("tournamentCount");
const leaderName = document.getElementById("leaderName");
const searchInput = document.getElementById("searchInput");
const saveStatus = document.getElementById("saveStatus");

function totalFor(player) {
  return state.tournaments.reduce((sum, tournament) => sum + (Number(player.points[tournament]) || 0), 0);
}

function sortedPlayers() {
  return [...state.players].sort((a, b) => totalFor(b) - totalFor(a) || a.name.localeCompare(b.name));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  saveStatus.textContent = "✓ Cambios guardados en este dispositivo.";
  renderSummary();
}

function renderSummary() {
  playerCount.textContent = state.players.length;
  tournamentCount.textContent = state.tournaments.length;
  const leader = sortedPlayers()[0];
  leaderName.textContent = leader ? leader.name : "—";
}

function makeInput(value, ariaLabel, onChange, extraClass = "") {
  const input = document.createElement("input");
  input.type = "number";
  input.inputMode = "decimal";
  input.step = "any";
  input.className = `score-input ${extraClass}`.trim();
  input.value = Number(value) || 0;
  input.setAttribute("aria-label", ariaLabel);
  input.addEventListener("change", () => {
    const next = Number(input.value);
    onChange(Number.isFinite(next) ? next : 0);
  });
  return input;
}

function renderTable() {
  const query = searchInput.value.trim().toLowerCase();
  tableHead.replaceChildren();
  tableBody.replaceChildren();

  const headRow = document.createElement("tr");
  ["#", "JUGADORES", "TOTAL", "Puntuaje", ...state.tournaments, "BORRAR"].forEach((label) => {
    const th = document.createElement("th");
    th.textContent = label;
    headRow.appendChild(th);
  });
  tableHead.appendChild(headRow);

  const players = sortedPlayers().filter(player => player.name.toLowerCase().includes(query));
  players.forEach((player) => {
    const row = document.createElement("tr");
    const rank = sortedPlayers().findIndex(item => item.id === player.id) + 1;

    const rankCell = document.createElement("td");
    const rankSpan = document.createElement("span");
    rankSpan.className = "rank";
    rankSpan.textContent = rank;
    rankCell.appendChild(rankSpan);
    row.appendChild(rankCell);

    const nameCell = document.createElement("td");
    const name = document.createElement("span");
    name.className = "player-name";
    name.textContent = player.name;
    nameCell.appendChild(name);
    row.appendChild(nameCell);

    const totalCell = document.createElement("td");
    totalCell.className = "total-cell";
    totalCell.textContent = totalFor(player);
    row.appendChild(totalCell);

    const manualCell = document.createElement("td");
    manualCell.appendChild(makeInput(player.puntuaje, `${player.name}: Puntuaje`, value => {
      player.puntuaje = value;
      saveState();
    }, "manual"));
    row.appendChild(manualCell);

    state.tournaments.forEach((tournament) => {
      const cell = document.createElement("td");
      cell.appendChild(makeInput(player.points[tournament] ?? 0, `${player.name}: ${tournament}`, value => {
        player.points[tournament] = value;
        saveState();
        renderTable();
      }));
      row.appendChild(cell);
    });

    const deleteCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "✕";
    deleteButton.title = `Eliminar a ${player.name}`;
    deleteButton.setAttribute("aria-label", `Eliminar a ${player.name}`);
    deleteButton.addEventListener("click", () => {
      if (confirm(`¿Eliminar a ${player.name} de la clasificación?`)) {
        state.players = state.players.filter(item => item.id !== player.id);
        saveState();
        renderTable();
      }
    });
    deleteCell.appendChild(deleteButton);
    row.appendChild(deleteCell);
    tableBody.appendChild(row);
  });

  if (players.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = state.tournaments.length + 5;
    cell.textContent = "No hay jugadores que coincidan con la búsqueda.";
    row.appendChild(cell);
    tableBody.appendChild(row);
  }
  renderSummary();
}

function addTournament(name) {
  const cleanName = name.trim();
  if (!cleanName) return;
  if (state.tournaments.some(item => item.toLowerCase() === cleanName.toLowerCase())) {
    alert("Ya existe un torneo con ese nombre.");
    return;
  }
  state.tournaments.push(cleanName);
  state.players.forEach(player => { player.points[cleanName] = 0; });
  saveState();
  renderTable();
}

function addPlayer(name) {
  const cleanName = name.trim();
  if (!cleanName) return;
  if (state.players.some(player => player.name.toLowerCase() === cleanName.toLowerCase())) {
    alert("Ya existe un jugador con ese nombre.");
    return;
  }
  const points = Object.fromEntries(state.tournaments.map(tournament => [tournament, 0]));
  state.players.push({
    id: `p${Date.now()}${Math.random().toString(16).slice(2, 6)}`,
    name: cleanName,
    puntuaje: 0,
    points
  });
  saveState();
  renderTable();
}

document.getElementById("addTournamentBtn").addEventListener("click", () => {
  document.getElementById("tournamentName").value = "";
  document.getElementById("tournamentDialog").showModal();
  document.getElementById("tournamentName").focus();
});

document.getElementById("addPlayerBtn").addEventListener("click", () => {
  document.getElementById("playerName").value = "";
  document.getElementById("playerDialog").showModal();
  document.getElementById("playerName").focus();
});

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => document.getElementById(button.dataset.close).close());
});

document.getElementById("tournamentForm").addEventListener("submit", event => {
  event.preventDefault();
  addTournament(document.getElementById("tournamentName").value);
  document.getElementById("tournamentDialog").close();
});

document.getElementById("playerForm").addEventListener("submit", event => {
  event.preventDefault();
  addPlayer(document.getElementById("playerName").value);
  document.getElementById("playerDialog").close();
});

searchInput.addEventListener("input", renderTable);


document.getElementById("exportBtn").addEventListener("click", async () => {
  if (typeof ExcelJS === "undefined") {
    alert("No se ha podido cargar el exportador de Excel. Comprueba tu conexión a Internet.");
    return;
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "NBBL Tournament Manager";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Clasificación", {
    views: [{ state: "frozen", ySplit: 4 }]
  });

  const headers = [
    "PUESTO",
    "JUGADOR",
    "TOTAL",
    "PUNTUAJE",
    ...state.tournaments
  ];

  const lastColumn = headers.length;
  const players = sortedPlayers();

  // Título
  sheet.mergeCells(1, 1, 1, lastColumn);
  const title = sheet.getCell(1, 1);
  title.value = "NBBL | CLASIFICACIÓN OFICIAL";
  title.font = {
    name: "Arial",
    size: 20,
    bold: true,
    color: { argb: "FFFFFFFF" }
  };
  title.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF151B2B" }
  };
  title.alignment = { vertical: "middle", horizontal: "center" };
  sheet.getRow(1).height = 42;

  // Fecha de exportación
  sheet.mergeCells(2, 1, 2, lastColumn);
  const subtitle = sheet.getCell(2, 1);
  subtitle.value =
    "Clasificación de jugadores · Actualizada el " +
    new Date().toLocaleDateString("es-ES");
  subtitle.font = {
    name: "Arial",
    size: 10,
    italic: true,
    color: { argb: "FF555555" }
  };
  subtitle.alignment = { horizontal: "center", vertical: "middle" };
  sheet.getRow(2).height = 25;

  // Espacio entre título y tabla
  sheet.getRow(3).height = 10;

  // Encabezados
  const headerRow = sheet.getRow(4);
  headerRow.values = headers;
  headerRow.height = 30;

  headerRow.eachCell(cell => {
    cell.font = {
      name: "Arial",
      bold: true,
      color: { argb: "FFFFFFFF" },
      size: 10
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF26334D" }
    };
    cell.alignment = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true
    };
    cell.border = {
      top: { style: "thin", color: { argb: "FF26334D" } },
      bottom: { style: "medium", color: { argb: "FFD4A63A" } }
    };
  });

  // Jugadores ordenados por clasificación
  players.forEach((player, index) => {
    const row = sheet.addRow([
      index + 1,
      player.name,
      totalFor(player),
      player.puntuaje,
      ...state.tournaments.map(t => player.points[t] ?? 0)
    ]);

    row.height = 24;

    let background = index % 2 === 0 ? "FFF3F5F9" : "FFFFFFFF";

    if (index === 0) background = "FFFFE8A3";
    if (index === 1) background = "FFE1E7EF";
    if (index === 2) background = "FFF2D6C2";

    row.eachCell((cell, columnNumber) => {
      cell.font = {
        name: "Arial",
        size: 10,
        bold: index < 3,
        color: { argb: "FF202938" }
      };

      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: background }
      };

      cell.alignment = {
        vertical: "middle",
        horizontal: columnNumber === 2 ? "left" : "center"
      };

      cell.border = {
        bottom: { style: "thin", color: { argb: "FFDCE1E8" } }
      };
    });

    // Destacar el total
    row.getCell(3).font = {
      name: "Arial",
      size: 11,
      bold: true,
      color: { argb: "FF176B43" }
    };
  });

  // Anchura de columnas
  sheet.columns = [
    { width: 10 },
    { width: 22 },
    { width: 12 },
    { width: 14 },
    ...state.tournaments.map(() => ({ width: 14 }))
  ];

  // Filtros para localizar jugadores
  sheet.autoFilter = {
    from: { row: 4, column: 1 },
    to: { row: 4 + players.length, column: lastColumn }
  };

  // Preparar impresión horizontal
  sheet.pageSetup.orientation = "landscape";
  sheet.pageSetup.fitToPage = true;
  sheet.pageSetup.fitToWidth = 1;
  sheet.pageSetup.fitToHeight = 0;
  sheet.pageSetup.paperSize = 9;
  sheet.pageSetup.margins = {
    left: 0.25,
    right: 0.25,
    top: 0.5,
    bottom: 0.5,
    header: 0.2,
    footer: 0.2
  };

  sheet.headerFooter.oddFooter =
    "&CNBBL · Clasificación oficial · Página &P de &N";

  try {
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Clasificacion_NBBL.xlsx";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error("Error al exportar Excel:", error);
    alert("No se ha podido crear el Excel. Inténtalo de nuevo.");
  }
});

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  document.getElementById("installBtn").classList.remove("hidden");
});

document.getElementById("installBtn").addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  document.getElementById("installBtn").classList.add("hidden");
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => console.warn("No se pudo activar el modo sin conexión.", error));
  });
}

renderTable();
