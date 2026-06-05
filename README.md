# API REST - Invernadero Inteligente

API REST desarrollada con Node.js y Express para un proyecto MVP IoT de un invernadero inteligente.

Esta API permite recibir datos de sensores enviados desde Node-RED, consultar el historial de mediciones, revisar la última lectura de cada ESP32, controlar el estado del relay y generar alertas básicas de temperatura y humedad.

---

## Tecnologías utilizadas

- Node.js
- Express
- CORS
- Render
- Node-RED
- MQTT
- ESP32

---

## Arquitectura del sistema

```text
ESP32 → MQTT → Node-RED → API REST
```

El ESP32 toma lecturas de temperatura y humedad, las envía por MQTT a Node-RED y Node-RED envía los datos a esta API mediante peticiones HTTP.

---

## Instalación

Clonar el repositorio:

```bash
git clone <repositorio>
cd api-invernadero
```

Instalar dependencias:

```bash
npm install
```

---

## Ejecución local

Modo desarrollo:

```bash
npm run dev
```

Modo producción:

```bash
npm start
```

La API estará disponible en:

```text
http://localhost:3000
```

---

## Scripts

```json
"scripts": {
  "start": "node index.js",
  "dev": "nodemon index.js"
}
```

---

# Endpoints

## Verificar estado de la API

### GET /

Respuesta:

```json
{
  "message": "API REST del Invernadero Inteligente funcionando correctamente",
  "status": "OK"
}
```

---

# Sensores

## Guardar datos de sensores

### POST /api/sensores

Body:

```json
{
  "device_id": "esp32_1",
  "temperature": 30,
  "humidity": 58,
  "relay": "OFF"
}
```

Respuesta:

```json
{
  "message": "Datos guardados correctamente",
  "data": {
    "id": 1,
    "device_id": "esp32_1",
    "temperature": 30,
    "humidity": 58,
    "relay": "OFF",
    "timestamp": "2026-06-04T19:00:00.000Z"
  }
}
```

---

## Obtener historial completo

### GET /api/sensores

Respuesta:

```json
{
  "total": 1,
  "data": [
    {
      "id": 1,
      "device_id": "esp32_1",
      "temperature": 30,
      "humidity": 58,
      "relay": "OFF",
      "timestamp": "2026-06-04T19:00:00.000Z"
    }
  ]
}
```

---

## Obtener historial por dispositivo

### GET /api/sensores/:device_id

Ejemplo:

```http
GET /api/sensores/esp32_1
```

Respuesta:

```json
{
  "device_id": "esp32_1",
  "total": 1,
  "data": [
    {
      "id": 1,
      "device_id": "esp32_1",
      "temperature": 30,
      "humidity": 58,
      "relay": "OFF",
      "timestamp": "2026-06-04T19:00:00.000Z"
    }
  ]
}
```

---

## Obtener última lectura

### GET /api/ultimo/:device_id

Ejemplo:

```http
GET /api/ultimo/esp32_1
```

Respuesta:

```json
{
  "message": "Última lectura encontrada",
  "data": {
    "id": 1,
    "device_id": "esp32_1",
    "temperature": 30,
    "humidity": 58,
    "relay": "OFF",
    "timestamp": "2026-06-04T19:00:00.000Z"
  }
}
```

---

# Relay

## Actualizar estado del relay

### POST /api/relay

Body:

```json
{
  "device_id": "esp32_1",
  "command": "ON"
}
```

Respuesta:

```json
{
  "message": "Estado del relay actualizado correctamente",
  "device_id": "esp32_1",
  "relay": "ON"
}
```

---

## Consultar estado del relay

### GET /api/relay/:device_id

Ejemplo:

```http
GET /api/relay/esp32_1
```

Respuesta:

```json
{
  "device_id": "esp32_1",
  "relay": "ON"
}
```

---

# Alertas

## Obtener alertas del dispositivo

### GET /api/alertas/:device_id

Ejemplo:

```http
GET /api/alertas/esp32_1
```

Respuesta:

```json
{
  "device_id": "esp32_1",
  "temperature": 32,
  "humidity": 35,
  "relay": "OFF",
  "alerts": ["Temperatura alta", "Humedad baja"]
}
```

### Reglas de alerta

- Temperatura > 30°C → "Temperatura alta"
- Humedad < 40% → "Humedad baja"
- Si ninguna condición se cumple → "Todo normal"

---

# Integración con Node-RED

Configurar un nodo HTTP Request:

```text
Method: POST
URL: http://localhost:3000/api/sensores
Return: a parsed JSON object
```

Ejemplo de payload:

```json
{
  "device_id": "esp32_1",
  "temperature": 30,
  "humidity": 58,
  "relay": "OFF"
}
```

Nodo Function recomendado:

```javascript
msg.headers = {
  "Content-Type": "application/json",
};

msg.payload = {
  device_id: msg.payload.device_id,
  temperature: msg.payload.temperature,
  humidity: msg.payload.humidity,
  relay: msg.payload.relay,
};

return msg;
```

---

# Consideraciones

Actualmente los datos se almacenan en memoria utilizando arreglos de JavaScript.

Esto significa que:

- Si el servidor se reinicia, los datos se pierden.
- Es suficiente para demostrar el funcionamiento del MVP.
- Para producción se recomienda integrar una base de datos.
