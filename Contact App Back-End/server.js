const express = require("express");
const cors = require("cors");
const contactRouter = require("./src/router/contact_router");
const PORT = 4000;
const app = express();
app.use(cors());
app.use(express.json());
app.use("/contacts", contactRouter);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
