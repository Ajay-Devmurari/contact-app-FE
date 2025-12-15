const express = require("express");
const cors = require("cors");

const PORT = 4000;
const app = express();

app.use(cors());
app.use(express.json());

app.use("/contacts", require("./src/router/contact"));
app.use("/s3", require("./src/router/s3"))

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
