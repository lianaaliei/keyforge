/**
 * KEYFORGE — backend API
 * Zero external dependencies. Run with: node server.js
 * Persists to db.json next to this file.
 */
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = process.env.PORT || 4000;
const DB_FILE = path.join(__dirname, "db.json");
const SECRET = "keyforge-dev-secret-change-me";

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------
const CATEGORIES = [
  { slug: "keyboards", name: "Keyboards" },
  { slug: "switches", name: "Switches" },
  { slug: "keycaps", name: "Keycap Sets" },
  { slug: "accessories", name: "Accessories" },
];

const seedProducts = () => [
  {
    id: "kb-01", slug: "voidcore-75", name: "Voidcore 75",
    category: "keyboards", price: 189, compareAt: 219, tag: "Bestseller",
    rating: 4.8, reviews: 312, stock: 42,
    colorway: { top: "#1b1b20", side: "#0d0d10", accent: "#c6ff3d" },
    specs: { layout: "75%", switch: "Hot-swap linear", connectivity: "USB-C / 2.4GHz / BT5.0", backlight: "South-facing RGB" },
    description: "A gasket-mounted 75% board tuned for a deep, marbled sound profile. CNC aluminum case, PE foam stack, hot-swap sockets for any 5-pin switch.",
  },
  {
    id: "kb-02", slug: "signal-tkl", name: "Signal TKL",
    category: "keyboards", price: 149, tag: "New",
    rating: 4.6, reviews: 98, stock: 65,
    colorway: { top: "#eeece6", side: "#c9c6bd", accent: "#8b7cff" },
    specs: { layout: "TKL", switch: "Hot-swap tactile", connectivity: "USB-C", backlight: "White backlight" },
    description: "Tenkeyless in warm off-white polycarbonate. Designed for long writing sessions — soft tactile bump, zero rattle.",
  },
