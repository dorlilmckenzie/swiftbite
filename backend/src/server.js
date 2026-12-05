require("dotenv").config();

const pool = require("./config/database");
const createApp = require("./app");

const PORT = process.env.PORT || 3000;

const app = createApp(pool);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SwiftBite API is running on port ${PORT}`);
});
