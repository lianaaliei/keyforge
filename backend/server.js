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
  {
    id: "kb-03", slug: "monolith-full", name: "Monolith Full-Size",
    category: "keyboards", price: 229,
    rating: 4.7, reviews: 154, stock: 18,
    colorway: { top: "#14151a", side: "#07070a", accent: "#ff6b4a" },
    specs: { layout: "100%", switch: "Fixed linear", connectivity: "USB-C", backlight: "Per-key RGB" },
    description: "Full-size workhorse for people who still use the numpad. Milled from a single aluminum billet, brass weight included.",
  },
  {
    id: "kb-04", slug: "atlas-65", name: "Atlas 65",
    category: "keyboards", price: 159, tag: "Limited",
    rating: 4.9, reviews: 71, stock: 9,
    colorway: { top: "#233043", side: "#111a26", accent: "#5be0ff" },
    specs: { layout: "65%", switch: "Hot-swap tactile", connectivity: "USB-C / BT5.0", backlight: "South-facing RGB" },
    description: "Compact 65% in a deep ocean colorway. Limited production run of 400 units, individually numbered backplate.",
  },
  {
    id: "sw-01", slug: "lumen-linear", name: "Lumen Linear Switches (x90)",
    category: "switches", price: 34,
    rating: 4.7, reviews: 210, stock: 300,
    colorway: { top: "#c6ff3d", side: "#8fce1f", accent: "#0b0b0e" },
    specs: { layout: "5-pin", switch: "62g linear", connectivity: "—", backlight: "Translucent housing" },
    description: "Factory-lubed linear switches with a long-pole stem for reduced wobble. Smooth from the first press.",
  },
  {
    id: "sw-02", slug: "amber-tactile", name: "Amber Tactile Switches (x90)",
    category: "switches", price: 36, tag: "New",
    rating: 4.5, reviews: 64, stock: 180,
    colorway: { top: "#ff6b4a", side: "#c94a2c", accent: "#0b0b0e" },
    specs: { layout: "5-pin", switch: "67g tactile", connectivity: "—", backlight: "Translucent housing" },
    description: "A pronounced, rounded tactile bump with almost no post-bump travel. Great for touch typists.",
  },
  {
    id: "sw-03", slug: "violet-silent", name: "Violet Silent Switches (x90)",
    category: "switches", price: 38,
    rating: 4.4, reviews: 47, stock: 150,
    colorway: { top: "#8b7cff", side: "#5c4fd1", accent: "#0b0b0e" },
    specs: { layout: "5-pin", switch: "55g silent linear", connectivity: "—", backlight: "Translucent housing" },
    description: "Dual-stage dampening for open-office typing without the click. Barely audible, still buttery.",
  },
  {
    id: "kc-01", slug: "graphite-pbt", name: "Graphite PBT Keycap Set",
    category: "keycaps", price: 79, tag: "Bestseller",
