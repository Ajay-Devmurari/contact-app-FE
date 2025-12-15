const express = require("express");
const db = require("../config/db");
const s3Util = require("../config/s3-util");
const { error } = require("console");
const router = express.Router();

// get all contact
router.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM contact");

    const promiseAll = result.rows.map(async (e) => {
      if (e.image_url) {
        e.image = await s3Util.getUploadedPresignedUrl(e.image_url);
      }
      return e;
    });

    const signedImagesContacts = await Promise.all(promiseAll);

    return res.json(signedImagesContacts);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// get single contact by name
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query("SELECT * FROM contact WHERE id = $1", [   
      id
    ]);
    const [row1] = result.rows;
    return res.json(row1 || { message: "contat not found"});
  } catch (error) {
    return res.status(404).json({ error: error.error });
  }
});

// add contact by detail like name , email , phoneno
router.post("/", async (req, res) => {
  try {
    const { name, email, phone_no, image_url } = req.body;
    if (!name || !phone_no) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const result = await db.query(
      "INSERT INTO contact (name, email, phone_no, image_url) VALUES ($1, $2, $3, $4) RETURNING *",
      [name, email, phone_no, image_url]
    );
    return res.status(201).json({
      message: "Contact added",
      contact: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// update user by id
router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { name, email, phone_no, image_url } = req.body;
    if (!name) {
      return res.status(400).json({ message: "New name is required" });
    }

    const result = await db.query(
      `UPDATE contact 
       SET name = $1, email = $2, phone_no = $3, image_url = $4
       WHERE id = $5
       RETURNING *`,
      [name, email, phone_no, image_url, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Contact not found" });
    }

    return res.status(200).json({
      message: "Contact updated",
      contact: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// when execute without enter user name
router.delete("/", (req, res) => {
  return res.status(400).json({ message: "Name is required in URL" });
});

// Delete contact by name
router.delete("/:name", async (req, res) => {
  try {
    const { name } = req.params;
    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    const result = await db.query(
      `DELETE FROM contact
       WHERE LOWER(name) = LOWER($1)
       RETURNING *`,
      [name]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Contact not found" });
    }

    return res.status(200).json({
      message: "Contact deleted",
      deleted_contact: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
