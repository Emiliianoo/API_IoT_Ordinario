const express = require("express");
const cors = require("cors");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Base de datos temporal en memoria
let sensorHistory = [];
let relayStates = {};

// Ruta principal
app.get("/", (req, res) => {
  res.json({
    message: "API REST del Invernadero Inteligente funcionando correctamente",
    status: "OK",
  });
});

// Recibir datos desde Node-RED
app.post("/api/sensores", (req, res) => {
  const { device_id, temperature, humidity, relay } = req.body;

  if (
    !device_id ||
    temperature === undefined ||
    humidity === undefined ||
    !relay
  ) {
    return res.status(400).json({
      error:
        "Faltan datos. Se requiere device_id, temperature, humidity y relay",
    });
  }

  const newData = {
    id: sensorHistory.length + 1,
    device_id,
    temperature: Number(temperature),
    humidity: Number(humidity),
    relay,
    timestamp: new Date().toISOString(),
  };

  sensorHistory.push(newData);
  relayStates[device_id] = relay;

  res.status(201).json({
    message: "Datos guardados correctamente",
    data: newData,
  });
});

// Consultar todo el historial
app.get("/api/sensores", (req, res) => {
  res.json({
    total: sensorHistory.length,
    data: sensorHistory,
  });
});

// Consultar historial por ESP32
app.get("/api/sensores/:device_id", (req, res) => {
  const { device_id } = req.params;

  const results = sensorHistory.filter((item) => item.device_id === device_id);

  if (results.length === 0) {
    return res.status(404).json({
      error: `No hay datos registrados para ${device_id}`,
    });
  }

  res.json({
    device_id,
    total: results.length,
    data: results,
  });
});

// Consultar última lectura
app.get("/api/ultimo/:device_id", (req, res) => {
  const { device_id } = req.params;

  const results = sensorHistory.filter((item) => item.device_id === device_id);

  if (results.length === 0) {
    return res.status(404).json({
      error: `No hay lecturas recientes para ${device_id}`,
    });
  }

  res.json({
    message: "Última lectura encontrada",
    data: results[results.length - 1],
  });
});

// Actualizar estado del relay
app.post("/api/relay", (req, res) => {
  const { device_id, command } = req.body;

  if (!device_id || !command) {
    return res.status(400).json({
      error: "Se requiere device_id y command",
    });
  }

  if (command !== "ON" && command !== "OFF") {
    return res.status(400).json({
      error: "El comando debe ser ON o OFF",
    });
  }

  relayStates[device_id] = command;

  res.json({
    message: "Estado del relay actualizado correctamente",
    device_id,
    relay: command,
  });
});

// Consultar estado del relay
app.get("/api/relay/:device_id", (req, res) => {
  const { device_id } = req.params;

  if (!relayStates[device_id]) {
    return res.status(404).json({
      error: `No hay estado de relay para ${device_id}`,
    });
  }

  res.json({
    device_id,
    relay: relayStates[device_id],
  });
});

// Alertas básicas
app.get("/api/alertas/:device_id", (req, res) => {
  const { device_id } = req.params;

  const results = sensorHistory.filter((item) => item.device_id === device_id);

  if (results.length === 0) {
    return res.status(404).json({
      error: `No hay datos para generar alertas de ${device_id}`,
    });
  }

  const lastData = results[results.length - 1];
  const alerts = [];

  if (lastData.temperature > 30) {
    alerts.push("Temperatura alta");
  }

  if (lastData.humidity < 40) {
    alerts.push("Humedad baja");
  }

  if (alerts.length === 0) {
    alerts.push("Todo normal");
  }

  res.json({
    device_id,
    temperature: lastData.temperature,
    humidity: lastData.humidity,
    relay: lastData.relay,
    alerts,
  });
});

// Render necesita que el servidor escuche en 0.0.0.0
app.listen(PORT, "0.0.0.0", () => {
  console.log(`API REST corriendo en el puerto ${PORT}`);
});
