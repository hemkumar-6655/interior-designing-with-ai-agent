// server.ts
import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

// src/lib/catalog.ts
var WALL_PALETTE = [
  { id: "limewash_ivory", name: "Limewash Ivory", color: "#ECE8E0" },
  { id: "warm_stone", name: "Warm Stone", color: "#DED6C8" },
  { id: "muted_sand", name: "Muted Sand", color: "#D3C5B0" },
  { id: "soft_greige", name: "Soft Greige", color: "#C8C2B8" },
  { id: "sage_olive", name: "Muted Olive", color: "#9DA08B" },
  { id: "clay_taupe", name: "Clay Taupe", color: "#B4A292" },
  { id: "charcoal_plaster", name: "Charcoal Plaster", color: "#45433E" }
];
var FLOOR_MATERIALS = [
  {
    id: "european_oak",
    name: "European Oak",
    description: "Wide-plank matte brushed timber",
    defaultTint: "#C8AE8C",
    swatchHex: "#B89B75"
  },
  {
    id: "herringbone_oak",
    name: "Herringbone Oak",
    description: "Architectural parquet oak pattern",
    defaultTint: "#BE9F78",
    swatchHex: "#A88961"
  },
  {
    id: "smoked_walnut",
    name: "Smoked Walnut",
    description: "Rich espresso-toned hardwood planks",
    defaultTint: "#7A5F49",
    swatchHex: "#634B38"
  },
  {
    id: "honed_travertine",
    name: "Honed Travertine",
    description: "Large-format porous limestone slabs",
    defaultTint: "#D8CFC2",
    swatchHex: "#CEC3B2"
  },
  {
    id: "terrazzo_stone",
    name: "Terrazzo Stone",
    description: "Warm aggregate mineral composite",
    defaultTint: "#D4CEC4",
    swatchHex: "#C2BBAE"
  },
  {
    id: "microcement",
    name: "Microcement",
    description: "Seamless architectural stone floor",
    defaultTint: "#B2ADA4",
    swatchHex: "#9C978E"
  }
];
var CEILING_FINISHES = [
  { id: "matte_white", name: "Soft Plaster White", color: "#F3F1EC" },
  { id: "warm_plaster", name: "Warm Limestone", color: "#E4DDD2" },
  { id: "oak_slats", name: "European Oak Slats", color: "#BFA07B" },
  { id: "dark_charcoal", name: "Matte Charcoal", color: "#393733" }
];
var LIGHTING_PRESETS = [
  {
    id: "morning_daylight",
    name: "Morning Daylight",
    description: "Crisp north-facing architectural light",
    brightness: 1.12,
    exposure: 1.08,
    warmth: 0.35
  },
  {
    id: "golden_hour",
    name: "Golden Hour",
    description: "Soft low afternoon sunlight",
    brightness: 1.05,
    exposure: 1.05,
    warmth: 0.78
  },
  {
    id: "evening_warm",
    name: "Evening Warm",
    description: "Intimate pendant and floor lamp glow",
    brightness: 0.74,
    exposure: 0.96,
    warmth: 0.92
  },
  {
    id: "studio_neutral",
    name: "Studio Neutral",
    description: "Balanced gallery-grade inspection light",
    brightness: 1.18,
    exposure: 1.12,
    warmth: 0.25
  }
];
var MATERIAL_SAMPLES = [
  {
    id: "mat_calacatta_marble",
    name: "Calacatta Viola Marble",
    category: "flooring",
    libraryGroups: ["materials", "bathroom", "kitchen"],
    tags: ["marble", "stone", "countertop", "veined"],
    floorMaterialId: "honed_travertine",
    materialSampleType: "marble",
    description: "Polished Italian marble slab with dramatic warm-grey architectural veining.",
    dimensions: { width: 1.2, depth: 1.2, height: 0.02 },
    priceUsd: 210,
    variants: [
      { id: "ivory_vein", label: "Ivory / Grey Vein", color: "#EDEAE4", secondaryColor: "#7A736A" },
      { id: "warm_gold", label: "Calacatta Gold", color: "#F0ECE3", secondaryColor: "#9E8560" },
      { id: "nero_marquina", label: "Charcoal Marble", color: "#373532", secondaryColor: "#D6D0C5" }
    ]
  },
  {
    id: "mat_speckled_granite",
    name: "Honed River Granite",
    category: "flooring",
    libraryGroups: ["materials", "kitchen", "outdoor"],
    tags: ["granite", "stone", "countertop", "durable"],
    floorMaterialId: "terrazzo_stone",
    materialSampleType: "granite",
    description: "Dense crystalline granite slab suited for heavy-use kitchen counters and terraces.",
    dimensions: { width: 1.2, depth: 1.2, height: 0.03 },
    priceUsd: 185,
    variants: [
      { id: "warm_pebble", label: "Warm Pebble", color: "#B8B1A6", secondaryColor: "#5B564F" },
      { id: "basalt_dark", label: "Charcoal Basalt", color: "#4A4844", secondaryColor: "#918C84" }
    ]
  },
  {
    id: "mat_glazed_zellige_tile",
    name: "Handcrafted Zellige Tile",
    category: "walls",
    libraryGroups: ["materials", "bathroom", "kitchen"],
    tags: ["tiles", "ceramic", "backsplash", "glazed"],
    wallFinishId: "warm_stone",
    materialSampleType: "tiles",
    description: "Kiln-glazed running-bond ceramic wall tiles with subtle artisanal color shift.",
    dimensions: { width: 0.9, depth: 0.9, height: 0.015 },
    priceUsd: 140,
    variants: [
      { id: "ivory_glaze", label: "Warm Ivory", color: "#E8E2D7", secondaryColor: "#C9C0B1" },
      { id: "sage_glaze", label: "Muted Sage", color: "#8C947C", secondaryColor: "#6C735E" },
      { id: "terracotta", label: "Desert Clay", color: "#B88469", secondaryColor: "#93644D" }
    ]
  },
  {
    id: "mat_concrete_board",
    name: "Architectural Microconcrete",
    category: "flooring",
    libraryGroups: ["materials", "living_room", "architecture"],
    tags: ["concrete", "minimal", "plaster", "industrial"],
    floorMaterialId: "microcement",
    materialSampleType: "concrete",
    description: "Low-sheen hand-troweled mineral concrete finish with tonal cloud variation.",
    dimensions: { width: 1.2, depth: 1.2, height: 0.02 },
    priceUsd: 135,
    variants: [
      { id: "raw_grey", label: "Warm Greige", color: "#B5AFA5", secondaryColor: "#8B857C" },
      { id: "slate_cast", label: "Graphite Cast", color: "#585550", secondaryColor: "#3C3A36" }
    ]
  },
  {
    id: "mat_stoneware_ceramic",
    name: "Matte Stoneware Ceramic",
    category: "decor",
    libraryGroups: ["materials", "bathroom", "kitchen", "decor"],
    tags: ["ceramic", "porcelain", "vessel", "matte"],
    materialSampleType: "ceramic",
    description: "Fine speckled mineral stoneware finish for architectural basins and tableware.",
    dimensions: { width: 0.8, depth: 0.8, height: 0.02 },
    priceUsd: 95,
    variants: [
      { id: "raw_linen", label: "Raw Chalk", color: "#E6DFD3", secondaryColor: "#9C9283" },
      { id: "sandstone", label: "Warm Clay", color: "#C1A78E", secondaryColor: "#826A54" }
    ]
  },
  {
    id: "mat_botanical_wallpaper",
    name: "Woven Grasscloth Wallpaper",
    category: "walls",
    libraryGroups: ["materials", "bedroom", "living_room", "dining_room"],
    tags: ["wallpaper", "textile", "accent wall", "pattern"],
    wallFinishId: "muted_sand",
    materialSampleType: "wallpaper",
    description: "Tactile geometric linen-backed wallcovering bringing quiet rhythm to feature walls.",
    dimensions: { width: 1, depth: 1, height: 5e-3 },
    priceUsd: 110,
    variants: [
      { id: "champagne", label: "Sand Geo", color: "#E2D9CB", secondaryColor: "#9D8E78" },
      { id: "olive_silk", label: "Olive Silk", color: "#8F937E", secondaryColor: "#5B5E4E" }
    ]
  },
  {
    id: "mat_fluted_glass",
    name: "Low-Iron Architectural Glass",
    category: "openings",
    libraryGroups: ["materials", "openings", "bathroom", "architecture"],
    tags: ["glass", "transparent", "partition", "shower"],
    materialSampleType: "glass",
    description: "Tempered low-iron transparent glazing with bronze channel perimeter framing.",
    dimensions: { width: 1, depth: 1, height: 0.012 },
    priceUsd: 165,
    variants: [
      { id: "clear_bronze", label: "Clear / Bronze", color: "#DDE8E8", secondaryColor: "#8A7152" },
      { id: "smoked_charcoal", label: "Smoked Tint", color: "#88908E", secondaryColor: "#2F2D29" }
    ]
  },
  {
    id: "mat_boucle_fabric",
    name: "Belgian Boucl\xE9 Upholstery",
    category: "sofas",
    libraryGroups: ["materials", "living_room", "bedroom", "furniture"],
    tags: ["fabric", "boucle", "linen", "upholstery", "textile"],
    materialSampleType: "fabric",
    description: "Heavyweight woven performance fabric sample for sofas, armchairs, and headboards.",
    dimensions: { width: 0.8, depth: 0.8, height: 0.02 },
    priceUsd: 88,
    variants: [
      { id: "ivory", label: "Ivory Boucl\xE9", color: "#EDE9E0", secondaryColor: "#C5BBA8" },
      { id: "cognac", label: "Cognac Weave", color: "#9D6D47", secondaryColor: "#6F4A2E" },
      { id: "olive", label: "Muted Olive", color: "#6F7359", secondaryColor: "#4E513E" },
      { id: "charcoal", label: "Charcoal Wool", color: "#45433F", secondaryColor: "#2E2D2A" }
    ]
  }
];
var ASSET_CATALOG = [
  // SOFAS
  {
    id: "asset_sofa_l",
    name: "Sora Modular L-Sofa",
    category: "sofas",
    libraryGroups: ["living_room", "furniture"],
    tags: ["sofa", "sectional", "lounge", "linen", "leather"],
    modelId: "sofa_l_sectional",
    description: "Low-profile linen sectional with deep architectural seat cushions and oak plinth base.",
    dimensions: { width: 2.9, depth: 1.95, height: 0.78 },
    priceUsd: 3850,
    variants: [
      { id: "linen_sand", label: "Sand Linen", color: "#D7CFC2", secondaryColor: "#6F5844" },
      { id: "oat_boucle", label: "Ivory Boucl\xE9", color: "#ECE8DF", secondaryColor: "#8B7355" },
      { id: "cognac_leather", label: "Cognac Leather", color: "#8F5D3A", secondaryColor: "#3E2E22" },
      { id: "olive_velvet", label: "Muted Olive", color: "#6E7257", secondaryColor: "#4B443B" },
      { id: "slate_wool", label: "Charcoal Wool", color: "#4B4A47", secondaryColor: "#2B2926" }
    ]
  },
  {
    id: "asset_sofa_3",
    name: "Veda Three-Seat Sofa",
    category: "sofas",
    libraryGroups: ["living_room", "furniture", "office"],
    tags: ["sofa", "couch", "three seat", "leather"],
    modelId: "sofa_three_seat",
    description: "Refined contemporary sofa with tapered walnut legs and tailored bolsters.",
    dimensions: { width: 2.3, depth: 0.94, height: 0.8 },
    priceUsd: 2650,
    variants: [
      { id: "ivory_linen", label: "Ivory Linen", color: "#E8E2D7", secondaryColor: "#5B4635" },
      { id: "taupe_weave", label: "Taupe Weave", color: "#AEA193", secondaryColor: "#4E3D30" },
      { id: "saddle_leather", label: "Saddle Leather", color: "#94623D", secondaryColor: "#3E2E22" },
      { id: "moss_textile", label: "Moss Olive", color: "#63684F", secondaryColor: "#3E332A" }
    ]
  },
  // CHAIRS
  {
    id: "asset_armchair_boucle",
    name: "Kala Lounge Armchair",
    category: "chairs",
    libraryGroups: ["living_room", "bedroom", "office", "furniture"],
    tags: ["armchair", "chair", "boucle", "accent"],
    modelId: "armchair_boucle",
    description: "Curved barrel silhouette upholstered in tactile boucl\xE9 on solid ash legs.",
    dimensions: { width: 0.82, depth: 0.8, height: 0.78 },
    priceUsd: 920,
    variants: [
      { id: "cream_boucle", label: "Cream Boucl\xE9", color: "#EAE5DC", secondaryColor: "#8F7356" },
      { id: "olive_linen", label: "Olive Linen", color: "#6F7359", secondaryColor: "#5A4634" },
      { id: "cognac_tone", label: "Warm Saddle", color: "#9D6E48", secondaryColor: "#3E332A" }
    ]
  },
  {
    id: "asset_recliner_lounge",
    name: "Aurelia Lounge Recliner",
    category: "chairs",
    libraryGroups: ["living_room", "office", "furniture"],
    tags: ["recliner", "ottoman", "leather", "reading chair", "walnut"],
    modelId: "recliner_lounge",
    description: "Bentwood-shell lounge recliner paired with matching swivel ottoman and tufted cushions.",
    dimensions: { width: 0.86, depth: 1.15, height: 1.02 },
    priceUsd: 1880,
    variants: [
      { id: "saddle_walnut", label: "Cognac / Walnut", color: "#8C5B38", secondaryColor: "#5A402E" },
      { id: "charcoal_oak", label: "Charcoal / Smoked Oak", color: "#3F3D39", secondaryColor: "#4A3A2C" },
      { id: "sand_ash", label: "Warm Sand / Ash", color: "#D6CEC0", secondaryColor: "#9E8262" }
    ]
  },
  {
    id: "asset_dining_chair",
    name: "Atelier Dining Chair",
    category: "chairs",
    libraryGroups: ["dining_room", "kitchen", "furniture"],
    tags: ["dining", "chair", "oak"],
    modelId: "dining_chair",
    description: "Wrap-around upholstered backrest with slender smoked-oak joinery.",
    dimensions: { width: 0.56, depth: 0.54, height: 0.8 },
    priceUsd: 440,
    variants: [
      { id: "stone_boucle", label: "Stone Boucl\xE9", color: "#D6CEC1", secondaryColor: "#5E4A39" },
      { id: "espresso_oak", label: "Charcoal Fabric", color: "#4A4742", secondaryColor: "#403227" },
      { id: "olive_seat", label: "Muted Olive", color: "#6E725A", secondaryColor: "#5A4634" }
    ]
  },
  {
    id: "asset_bar_stool",
    name: "Soren Leather Bar Stool",
    category: "chairs",
    libraryGroups: ["kitchen", "dining_room", "furniture"],
    tags: ["stool", "dining stool", "counter stool", "kitchen island", "leather"],
    modelId: "bar_stool_leather",
    description: "Counter-height saddle leather stool with slender dark steel legs and brass footrest.",
    dimensions: { width: 0.44, depth: 0.44, height: 0.94 },
    priceUsd: 390,
    variants: [
      { id: "cognac_black", label: "Cognac Leather", color: "#96613A", secondaryColor: "#2D2C29" },
      { id: "espresso_bronze", label: "Espresso Leather", color: "#4D3B2E", secondaryColor: "#2D2C29" },
      { id: "sand_linen", label: "Sand Boucl\xE9", color: "#D8CFC2", secondaryColor: "#3D3A35" }
    ]
  },
  {
    id: "asset_office_chair",
    name: "Studio Task Chair",
    category: "chairs",
    libraryGroups: ["office", "furniture"],
    tags: ["office", "desk chair", "ergonomic", "swivel"],
    modelId: "office_chair",
    description: "Ergonomic upholstered swivel chair with brushed bronze star base.",
    dimensions: { width: 0.64, depth: 0.62, height: 0.94 },
    priceUsd: 780,
    variants: [
      { id: "olive_wool", label: "Olive Wool", color: "#5F6349", secondaryColor: "#8A7152" },
      { id: "pewter_leather", label: "Warm Charcoal", color: "#43413D", secondaryColor: "#8A7152" }
    ]
  },
  // TABLES
  {
    id: "asset_coffee_travertine",
    name: "Monolith Travertine Table",
    category: "tables",
    libraryGroups: ["living_room", "furniture"],
    tags: ["coffee table", "travertine", "stone", "low table"],
    modelId: "coffee_table_travertine",
    description: "Architectural low coffee table carved with recessed plinth footing.",
    dimensions: { width: 1.35, depth: 0.82, height: 0.36 },
    priceUsd: 1280,
    variants: [
      { id: "honed_travertine", label: "Honed Travertine", color: "#D6CBB8" },
      { id: "warm_limestone", label: "Pale Limestone", color: "#E3DDD2" },
      { id: "smoked_oak", label: "Smoked Oak", color: "#674F3C" }
    ]
  },
  {
    id: "asset_side_plinth",
    name: "Cove Plinth Side Table",
    category: "tables",
    libraryGroups: ["living_room", "bedroom", "furniture"],
    tags: ["side table", "nightstand", "bedside", "plinth"],
    modelId: "side_table_plinth",
    description: "Compact sculptural cube plinth for lamps, vessels, or bedside placement.",
    dimensions: { width: 0.46, depth: 0.46, height: 0.54 },
    priceUsd: 420,
    variants: [
      { id: "travertine", label: "Travertine", color: "#D8CEBE" },
      { id: "walnut", label: "Solid Walnut", color: "#684F3B" },
      { id: "olive_stone", label: "Matte Olive", color: "#6D715B" }
    ]
  },
  {
    id: "asset_dining_table",
    name: "Tala Solid Dining Table",
    category: "tables",
    libraryGroups: ["dining_room", "furniture"],
    tags: ["dining table", "oak", "six seater", "slab"],
    modelId: "dining_table_oak",
    description: "Seats six to eight on chamfered architectural slab legs.",
    dimensions: { width: 2.35, depth: 1, height: 0.76 },
    priceUsd: 2450,
    variants: [
      { id: "smoked_oak", label: "Smoked Oak", color: "#6D533F" },
      { id: "natural_oak", label: "European Oak", color: "#BC9F7B" },
      { id: "stone_top", label: "Honed Stone", color: "#CEC5B6" }
    ]
  },
  {
    id: "asset_writing_desk",
    name: "Marlow Walnut Desk",
    category: "tables",
    libraryGroups: ["office", "bedroom", "furniture"],
    tags: ["desk", "writing desk", "study", "walnut"],
    modelId: "writing_desk",
    description: "Minimalist writing desk with inset drawers and tapered legs.",
    dimensions: { width: 1.65, depth: 0.76, height: 0.75 },
    priceUsd: 1620,
    variants: [
      { id: "walnut", label: "American Walnut", color: "#6B4F3B", secondaryColor: "#8A7152" },
      { id: "natural_oak", label: "White Oak", color: "#C2A582", secondaryColor: "#5B4B3C" }
    ]
  },
  // BEDS & BEDROOM
  {
    id: "asset_bed_platform",
    name: "Nori Linen Platform Bed",
    category: "beds",
    libraryGroups: ["bedroom", "furniture"],
    tags: ["bed", "king bed", "mattress", "linen", "platform"],
    modelId: "bed_platform_king",
    description: "Low-slung oak platform frame with upholstered headboard, layered linen duvet, and pillows.",
    dimensions: { width: 2.1, depth: 2.25, height: 1.05 },
    priceUsd: 3150,
    variants: [
      { id: "ivory_oak", label: "Ivory Linen / Oak", color: "#ECE8DF", secondaryColor: "#B59671" },
      { id: "oat_walnut", label: "Oatmeal / Walnut", color: "#D7CFC1", secondaryColor: "#664E3A" },
      { id: "sage_oak", label: "Muted Sage / Oak", color: "#8F947E", secondaryColor: "#B59671" }
    ]
  },
  {
    id: "asset_dressing_table",
    name: "Vela Dressing Table",
    category: "tables",
    libraryGroups: ["bedroom", "furniture"],
    tags: ["dressing table", "vanity", "mirror", "stool", "bedroom"],
    modelId: "dressing_table_mirror",
    description: "Fluted walnut dressing desk with brass pulls, arched vanity mirror, and upholstered stool.",
    dimensions: { width: 1.24, depth: 0.56, height: 1.48 },
    priceUsd: 1490,
    variants: [
      { id: "limestone_walnut", label: "Limestone / Walnut", color: "#E2DBD0", secondaryColor: "#6C503B" },
      { id: "ivory_oak", label: "Ivory / White Oak", color: "#EFECE6", secondaryColor: "#BFA17D" }
    ]
  },
  {
    id: "asset_floor_mirror",
    name: "Arch Bronze Floor Mirror",
    category: "decor",
    libraryGroups: ["bedroom", "living_room", "bathroom", "decor"],
    tags: ["mirror", "full length", "arched", "brass"],
    modelId: "floor_mirror_arch",
    description: "Full-length architectural arched mirror framed in hand-rubbed bronze or oak.",
    dimensions: { width: 0.78, depth: 0.28, height: 1.9 },
    priceUsd: 740,
    variants: [
      { id: "brushed_bronze", label: "Brushed Bronze", color: "#8E7351", secondaryColor: "#2D2C29" },
      { id: "matte_black", label: "Blackened Steel", color: "#2F2E2B", secondaryColor: "#242321" },
      { id: "natural_oak", label: "Natural Oak", color: "#BFA07A", secondaryColor: "#5B4635" }
    ]
  },
  // WARDROBES & CABINETS
  {
    id: "asset_wardrobe",
    name: "Fluted Tall Wardrobe",
    category: "wardrobes",
    libraryGroups: ["bedroom", "furniture"],
    tags: ["wardrobe", "closet", "storage", "fluted"],
    modelId: "wardrobe_tall",
    description: "Full-height architectural wardrobe with recessed vertical fluting and bronze pulls.",
    dimensions: { width: 1.85, depth: 0.62, height: 2.35 },
    priceUsd: 2980,
    variants: [
      { id: "walnut_flute", label: "Fluted Walnut", color: "#6E533E", secondaryColor: "#9C8260" },
      { id: "linen_lacquer", label: "Warm Sand Lacquer", color: "#DCD4C8", secondaryColor: "#8A7152" }
    ]
  },
  {
    id: "asset_media_console",
    name: "Linea Media Console & TV",
    category: "cabinets",
    libraryGroups: ["living_room", "furniture"],
    tags: ["tv", "media console", "cabinet", "credenza"],
    modelId: "media_console_tv",
    description: "Floating-look slatted console paired with a matte bezel 65-inch flat display.",
    dimensions: { width: 2.4, depth: 0.44, height: 1.55 },
    priceUsd: 2150,
    variants: [
      { id: "walnut_matte", label: "Walnut / Matte Black", color: "#6C513D", secondaryColor: "#252422" },
      { id: "oak_stone", label: "Oak / Charcoal", color: "#BFA27D", secondaryColor: "#2D2C29" }
    ]
  },
  {
    id: "asset_bookshelf",
    name: "Archival Tall Bookshelf",
    category: "cabinets",
    libraryGroups: ["living_room", "office", "furniture", "decor"],
    tags: ["bookshelf", "shelving", "books", "storage"],
    modelId: "bookshelf_arch",
    description: "Open architectural joinery with curated ceramic vessels and neutral volumes.",
    dimensions: { width: 1.5, depth: 0.36, height: 2.2 },
    priceUsd: 1740,
    variants: [
      { id: "dark_walnut", label: "Smoked Walnut", color: "#614A38", secondaryColor: "#D6CFC2" },
      { id: "pale_oak", label: "Natural Oak", color: "#BC9F7B", secondaryColor: "#EAE4DA" }
    ]
  },
  // KITCHEN & BATHROOM
  {
    id: "asset_kitchen_island",
    name: "Honed Limestone Island",
    category: "appliances",
    libraryGroups: ["kitchen", "dining_room"],
    tags: ["kitchen island", "countertop", "sink", "limestone"],
    modelId: "kitchen_island",
    description: "Monolithic waterfall kitchen island with inset sink, bronze faucet, and seating overhang.",
    dimensions: { width: 2.55, depth: 1.05, height: 0.92 },
    priceUsd: 4950,
    variants: [
      { id: "limestone_bronze", label: "Limestone / Bronze", color: "#DBD3C5", secondaryColor: "#8A7152" },
      { id: "terrazzo_black", label: "Terrazzo / Matte Black", color: "#CCC5B9", secondaryColor: "#2D2C29" }
    ]
  },
  {
    id: "asset_kitchen_run",
    name: "Fluted Kitchen Cabinetry",
    category: "appliances",
    libraryGroups: ["kitchen"],
    tags: ["modular cabinet", "kitchen cabinets", "cooktop", "hood"],
    modelId: "kitchen_cabinet_run",
    description: "Base and upper architectural cabinets with stone backsplash, cooktop, and plaster hood.",
    dimensions: { width: 3.4, depth: 0.65, height: 2.4 },
    priceUsd: 6400,
    variants: [
      { id: "walnut_stone", label: "Walnut / Stone", color: "#6A4F3A", secondaryColor: "#DCD4C8" },
      { id: "sage_stone", label: "Olive / Limestone", color: "#6E725A", secondaryColor: "#E1DACE" }
    ]
  },
  {
    id: "asset_fridge",
    name: "Integrated Tall Fridge",
    category: "appliances",
    libraryGroups: ["kitchen"],
    tags: ["refrigerator", "fridge", "appliance"],
    modelId: "fridge_tall",
    description: "Flush panel-ready French-door refrigerator with linear bronze handles.",
    dimensions: { width: 0.92, depth: 0.72, height: 2.1 },
    priceUsd: 3200,
    variants: [
      { id: "brushed_steel", label: "Brushed Pewter", color: "#9D9992", secondaryColor: "#56534D" },
      { id: "panel_walnut", label: "Walnut Panel", color: "#6B503B", secondaryColor: "#9C8260" }
    ]
  },
  {
    id: "asset_oven_tower",
    name: "Built-In Double Oven Tower",
    category: "appliances",
    libraryGroups: ["kitchen"],
    tags: ["oven", "microwave", "appliance", "tall cabinet"],
    modelId: "oven_built_in",
    description: "Full-height kitchen appliance column housing black-glass convection oven and speed oven.",
    dimensions: { width: 0.74, depth: 0.64, height: 2.1 },
    priceUsd: 3650,
    variants: [
      { id: "steel_walnut", label: "Steel / Walnut", color: "#9D9A94", secondaryColor: "#674E3A" },
      { id: "black_oak", label: "Matte Black / Oak", color: "#383633", secondaryColor: "#BC9F7B" }
    ]
  },
  {
    id: "asset_bath_vanity",
    name: "Stone Vessel Vanity",
    category: "appliances",
    libraryGroups: ["bathroom", "furniture"],
    tags: ["washbasin", "sink", "bathroom cabinet", "mirror", "vanity"],
    modelId: "bathroom_vanity",
    description: "Floating travertine basin counter with circular mirror and brushed bronze tapware.",
    dimensions: { width: 1.5, depth: 0.52, height: 1.85 },
    priceUsd: 2100,
    variants: [
      { id: "travertine_oak", label: "Travertine / Oak", color: "#D8CFC2", secondaryColor: "#8B7055" },
      { id: "charcoal_stone", label: "Slate / Walnut", color: "#5A5854", secondaryColor: "#664D3A" }
    ]
  },
  {
    id: "asset_bathtub",
    name: "Sculptural Soaking Tub",
    category: "appliances",
    libraryGroups: ["bathroom"],
    tags: ["bathtub", "tub", "spa", "freestanding"],
    modelId: "bathtub_freestanding",
    description: "Matte cast-stone freestanding bathtub with floor-mounted bronze filler.",
    dimensions: { width: 1.75, depth: 0.85, height: 0.62 },
    priceUsd: 3400,
    variants: [
      { id: "matte_ivory", label: "Matte Limestone", color: "#EFECE6", secondaryColor: "#8A7152" },
      { id: "warm_sand", label: "Warm Sand Stone", color: "#DDD4C6", secondaryColor: "#8A7152" }
    ]
  },
  {
    id: "asset_toilet",
    name: "Minimalist Ceramic Toilet",
    category: "appliances",
    libraryGroups: ["bathroom"],
    tags: ["toilet", "wc", "ceramic", "bathroom"],
    modelId: "toilet_minimal",
    description: "Skirted one-piece porcelain toilet with soft-close seat and brushed bronze flush plate.",
    dimensions: { width: 0.42, depth: 0.68, height: 0.82 },
    priceUsd: 860,
    variants: [
      { id: "matte_white", label: "Matte Porcelain", color: "#F0EDE8", secondaryColor: "#8A7152" },
      { id: "warm_linen", label: "Soft Bisque", color: "#DDD5C8", secondaryColor: "#8A7152" }
    ]
  },
  {
    id: "asset_shower",
    name: "Frameless Walk-In Shower",
    category: "appliances",
    libraryGroups: ["bathroom", "architecture"],
    tags: ["shower", "glass enclosure", "rainfall", "bronze"],
    modelId: "shower_enclosure",
    description: "Low-iron glass walk-in shower with recessed stone tray, linear drain, and brass rain head.",
    dimensions: { width: 1.24, depth: 1.06, height: 2.15 },
    priceUsd: 2850,
    variants: [
      { id: "bronze_travertine", label: "Bronze / Travertine", color: "#8A7152", secondaryColor: "#D6CBB8" },
      { id: "black_slate", label: "Matte Black / Slate", color: "#2E2D2A", secondaryColor: "#56534E" }
    ]
  },
  // OUTDOOR & GARDEN
  {
    id: "asset_outdoor_lounger",
    name: "Solana Teak Pool Lounger",
    category: "chairs",
    libraryGroups: ["outdoor", "furniture"],
    tags: ["outdoor", "pool", "sunbed", "lounger", "teak", "garden"],
    modelId: "outdoor_lounger",
    description: "Slatted architectural teak sun lounger with weather-resistant linen cushion and bolster.",
    dimensions: { width: 0.78, depth: 2.02, height: 0.76 },
    priceUsd: 1320,
    variants: [
      { id: "ivory_teak", label: "Ivory Linen / Teak", color: "#ECE8DF", secondaryColor: "#9C7A54" },
      { id: "olive_teak", label: "Olive Linen / Teak", color: "#787C63", secondaryColor: "#9C7A54" },
      { id: "stone_dark", label: "Stone / Walnut", color: "#C8C0B2", secondaryColor: "#5B4635" }
    ]
  },
  {
    id: "asset_outdoor_planter",
    name: "Architectural Agave Planter",
    category: "decor",
    libraryGroups: ["outdoor", "plants", "decor"],
    tags: ["planter", "garden", "agave", "outdoor plant", "pot"],
    modelId: "outdoor_planter_tall",
    description: "Tapered cast-stone exterior vessel planted with sculptural Mediterranean agave.",
    dimensions: { width: 0.62, depth: 0.62, height: 1.24 },
    priceUsd: 460,
    variants: [
      { id: "limestone_sage", label: "Limestone / Sage", color: "#6E7A5E", secondaryColor: "#CFC6B8" },
      { id: "charcoal_agave", label: "Charcoal / Blue-Green", color: "#586E66", secondaryColor: "#413E3A" }
    ]
  },
  // LIGHTING
  {
    id: "asset_floor_lamp",
    name: "Arc Bronze Floor Lamp",
    category: "lighting",
    libraryGroups: ["lighting", "living_room", "bedroom", "office"],
    tags: ["floor lamp", "lamp", "bronze", "linen shade"],
    modelId: "floor_lamp_arc",
    description: "Slender brushed-bronze stem with weighted travertine plinth and linen drum shade.",
    dimensions: { width: 0.55, depth: 0.72, height: 1.72 },
    priceUsd: 590,
    variants: [
      { id: "bronze_linen", label: "Bronze / Linen", color: "#8A7152", secondaryColor: "#F3EDE1" },
      { id: "black_linen", label: "Matte Black / Ivory", color: "#2F2E2B", secondaryColor: "#EFECE6" }
    ]
  },
  {
    id: "asset_pendant",
    name: "Alabaster Dome Pendant",
    category: "lighting",
    libraryGroups: ["lighting", "dining_room", "kitchen", "living_room"],
    tags: ["pendant light", "ceiling light", "alabaster", "hanging"],
    modelId: "pendant_alabaster",
    description: "Suspended translucent stone shade emitting warm diffused overhead ambiance.",
    dimensions: { width: 0.65, depth: 0.65, height: 0.8 },
    priceUsd: 840,
    ceilingMounted: true,
    variants: [
      { id: "alabaster_bronze", label: "Alabaster / Bronze", color: "#F2ECE1", secondaryColor: "#8A7152" },
      { id: "smoked_glass", label: "Muted Sand / Brass", color: "#DDD2C0", secondaryColor: "#9C8260" }
    ]
  },
  {
    id: "asset_chandelier",
    name: "Linear Brass Chandelier",
    category: "lighting",
    libraryGroups: ["lighting", "dining_room", "living_room"],
    tags: ["chandelier", "dining light", "brass", "globes", "ceiling light"],
    modelId: "chandelier_linear",
    description: "Suspended five-globe linear chandelier finished in warm brushed brass and opal glass.",
    dimensions: { width: 1.48, depth: 0.34, height: 0.76 },
    priceUsd: 1640,
    ceilingMounted: true,
    variants: [
      { id: "opal_brass", label: "Opal / Brass", color: "#F6EFE2", secondaryColor: "#9C7E52" },
      { id: "amber_black", label: "Warm Opal / Bronze", color: "#F0DEC0", secondaryColor: "#3B352D" }
    ]
  },
  {
    id: "asset_wall_sconce",
    name: "Fluted Alabaster Sconce",
    category: "lighting",
    libraryGroups: ["lighting", "bedroom", "bathroom", "living_room"],
    tags: ["wall light", "sconce", "brass", "alabaster"],
    modelId: "wall_sconce_brass",
    description: "Vertical twin-cylinder wall sconce casting soft bidirectional ambient light.",
    dimensions: { width: 0.14, depth: 0.16, height: 0.52 },
    priceUsd: 340,
    wallMounted: true,
    variants: [
      { id: "brass_ivory", label: "Alabaster / Brass", color: "#F5EFE3", secondaryColor: "#9A7D52" },
      { id: "bronze_warm", label: "Warm Opal / Bronze", color: "#EDE1CA", secondaryColor: "#3E362C" }
    ]
  },
  {
    id: "asset_table_lamp",
    name: "Ceramic Table Lamp",
    category: "lighting",
    libraryGroups: ["lighting", "bedroom", "living_room", "office", "decor"],
    tags: ["table lamp", "bedside lamp", "ceramic"],
    modelId: "table_lamp_ceramic",
    description: "Hand-thrown stoneware base crowned with a pleated parchment shade.",
    dimensions: { width: 0.34, depth: 0.34, height: 0.52 },
    priceUsd: 260,
    variants: [
      { id: "raw_clay", label: "Stone Ceramic", color: "#CEC5B6", secondaryColor: "#F4EFE6" },
      { id: "olive_glaze", label: "Olive Glaze", color: "#6E7259", secondaryColor: "#F2ECE0" }
    ]
  },
  // PLANTS & HOME DECOR
  {
    id: "asset_olive_tree",
    name: "Potted Olive Tree",
    category: "decor",
    libraryGroups: ["plants", "living_room", "outdoor", "decor"],
    tags: ["plant", "olive tree", "indoor plant", "greenery"],
    modelId: "plant_olive_tree",
    description: "Sculptural indoor olive tree in a hand-textured limestone planter.",
    dimensions: { width: 0.85, depth: 0.85, height: 1.75 },
    priceUsd: 380,
    variants: [
      { id: "limestone_pot", label: "Limestone Planter", color: "#5F6A4F", secondaryColor: "#D6CFC2" },
      { id: "charcoal_pot", label: "Charcoal Vessel", color: "#525D44", secondaryColor: "#3E3C38" }
    ]
  },
  {
    id: "asset_fiddle_fig",
    name: "Fiddle Leaf Fig Tree",
    category: "decor",
    libraryGroups: ["plants", "living_room", "office", "decor"],
    tags: ["plant", "fig tree", "indoor plant", "ceramic pot"],
    modelId: "fiddle_leaf_fig",
    description: "Broad glossy indoor fig tree styled in a lathe-turned stoneware planter.",
    dimensions: { width: 0.72, depth: 0.72, height: 1.88 },
    priceUsd: 340,
    variants: [
      { id: "clay_vessel", label: "Warm Clay Vessel", color: "#45613F", secondaryColor: "#C9B9A6" },
      { id: "charcoal_vessel", label: "Charcoal Vessel", color: "#3F5838", secondaryColor: "#3A3835" }
    ]
  },
  {
    id: "asset_rug",
    name: "Handwoven Wool Rug",
    category: "decor",
    libraryGroups: ["decor", "living_room", "bedroom", "dining_room"],
    tags: ["rug", "carpet", "wool", "woven"],
    modelId: "rug_woven",
    description: "Generous low-pile boucl\xE9 wool area rug anchoring seating and dining zones.",
    dimensions: { width: 3.4, depth: 2.5, height: 0.025 },
    priceUsd: 1180,
    variants: [
      { id: "oatmeal_weave", label: "Oatmeal Weave", color: "#DDD5C7", secondaryColor: "#C5BBA9" },
      { id: "stone_border", label: "Warm Stone", color: "#CCC4B6", secondaryColor: "#9E9484" },
      { id: "olive_border", label: "Olive Edge", color: "#DCD6C9", secondaryColor: "#6C7058" }
    ]
  },
  {
    id: "asset_wall_art",
    name: "Abstract Linen Canvas",
    category: "decor",
    libraryGroups: ["decor", "living_room", "bedroom", "dining_room", "office"],
    tags: ["painting", "artwork", "canvas", "frame"],
    modelId: "wall_art_linen",
    description: "Large gallery-framed textile artwork in warm earth and charcoal tones.",
    dimensions: { width: 1.35, depth: 0.06, height: 1.05 },
    priceUsd: 680,
    wallMounted: true,
    variants: [
      { id: "earth_oak", label: "Earth / Oak Frame", color: "#C6B49D", secondaryColor: "#8B7055" },
      { id: "minimal_slate", label: "Stone / Walnut Frame", color: "#B4AEA4", secondaryColor: "#564333" }
    ]
  },
  {
    id: "asset_curtain_pair",
    name: "Sheer Linen Curtain Pair",
    category: "decor",
    libraryGroups: ["decor", "living_room", "bedroom", "openings"],
    tags: ["curtains", "drapes", "linen", "window treatment"],
    modelId: "curtain_linen_pair",
    description: "Floor-to-ceiling pleated linen drapery hung on a slender brushed-bronze track rod.",
    dimensions: { width: 2.5, depth: 0.18, height: 2.45 },
    priceUsd: 620,
    variants: [
      { id: "ivory_linen", label: "Sheer Ivory", color: "#EDE9E1", secondaryColor: "#8A7152" },
      { id: "warm_oat", label: "Oatmeal Linen", color: "#D6CCBD", secondaryColor: "#8A7152" },
      { id: "muted_olive", label: "Olive Linen", color: "#868A74", secondaryColor: "#3C3934" }
    ]
  },
  {
    id: "asset_ceramic_sculpture",
    name: "Amphora Vase & Sculpture",
    category: "decor",
    libraryGroups: ["decor", "living_room", "dining_room", "office"],
    tags: ["vase", "sculpture", "ceramic", "decor object", "tabletop"],
    modelId: "sculpture_ceramic_vase",
    description: "Curated travertine tray pairing a glazed amphora vase with dried stems and sculptural arch.",
    dimensions: { width: 0.48, depth: 0.28, height: 0.78 },
    priceUsd: 245,
    variants: [
      { id: "ivory_stone", label: "Ivory / Sandstone", color: "#EAE5DC", secondaryColor: "#B8A894" },
      { id: "olive_terracotta", label: "Olive / Clay", color: "#6E7358", secondaryColor: "#A9785C" }
    ]
  },
  // ARCHITECTURAL ELEMENTS
  {
    id: "asset_fluted_panel",
    name: "Fluted Timber Wall Panel",
    category: "walls",
    libraryGroups: ["architecture", "living_room", "bedroom", "office"],
    tags: ["panel", "acoustic", "wood slats", "fluted", "architecture"],
    modelId: "fluted_wall_panel",
    description: "Floor-to-ceiling vertical timber slat cladding for feature walls and acoustic warmth.",
    dimensions: { width: 1.24, depth: 0.06, height: 2.55 },
    priceUsd: 540,
    variants: [
      { id: "natural_oak", label: "European Oak", color: "#C1A37E", secondaryColor: "#322E28" },
      { id: "smoked_walnut", label: "Smoked Walnut", color: "#6A4E3A", secondaryColor: "#252320" },
      { id: "charcoal_ash", label: "Charcoal Ash", color: "#3E3C38", secondaryColor: "#1E1D1A" }
    ]
  },
  {
    id: "asset_arch_column",
    name: "Travertine Plinth Column",
    category: "walls",
    libraryGroups: ["architecture", "living_room", "outdoor"],
    tags: ["column", "pillar", "travertine", "architecture", "plinth"],
    modelId: "arch_column_plinth",
    description: "Minimalist classical architectural column with chamfered square plinth and capital.",
    dimensions: { width: 0.48, depth: 0.48, height: 2.62 },
    priceUsd: 1120,
    variants: [
      { id: "honed_travertine", label: "Honed Travertine", color: "#DAD1C3", secondaryColor: "#C5B9A7" },
      { id: "limewash_ivory", label: "Limewash Plaster", color: "#EDE9E1", secondaryColor: "#D6CEC2" }
    ]
  },
  // DOORS & WINDOWS (Library references — openings are configured in Room tab)
  {
    id: "asset_opening_window",
    name: "Floor-to-Ceiling Glazing",
    category: "openings",
    libraryGroups: ["openings", "architecture"],
    tags: ["window", "glazing", "frame", "bronze"],
    materialSampleType: "glass",
    description: "Blackened-bronze mullion architectural window configured through the Studio Room tab.",
    dimensions: { width: 2.6, depth: 0.16, height: 2.2 },
    priceUsd: 1950,
    variants: [
      { id: "bronze_frame", label: "Dark Bronze", color: "#D4E0E0", secondaryColor: "#2F2D29" },
      { id: "natural_oak", label: "Oak Mullions", color: "#DAE3E0", secondaryColor: "#9C7E5A" }
    ]
  },
  {
    id: "asset_opening_door",
    name: "Flush Timber Interior Door",
    category: "openings",
    libraryGroups: ["openings", "architecture"],
    tags: ["door", "timber", "walnut", "interior"],
    materialSampleType: "wood",
    description: "Frameless architectural walnut door configured through the Studio Room tab.",
    dimensions: { width: 0.95, depth: 0.14, height: 2.15 },
    priceUsd: 890,
    variants: [
      { id: "walnut", label: "Smoked Walnut", color: "#694F3A", secondaryColor: "#413023" },
      { id: "ivory", label: "Matte Ivory", color: "#E8E3DA", secondaryColor: "#B8B0A4" }
    ]
  },
  // FLOORING (Quick apply in Room or Asset Library)
  ...FLOOR_MATERIALS.map((f) => {
    const sampleType = f.id === "european_oak" || f.id === "herringbone_oak" || f.id === "smoked_walnut" ? "wood" : f.id === "microcement" ? "concrete" : f.id === "terrazzo_stone" ? "granite" : "marble";
    return {
      id: `floor_${f.id}`,
      name: f.name,
      category: "flooring",
      libraryGroups: ["materials"],
      tags: ["flooring", "floor", sampleType, f.name.toLowerCase()],
      floorMaterialId: f.id,
      materialSampleType: sampleType,
      description: f.description,
      dimensions: { width: 1, depth: 1, height: 0.02 },
      priceUsd: 120,
      variants: [{ id: f.id, label: f.name, color: f.swatchHex }]
    };
  }),
  // WALLS & CEILING (Quick apply in Room or Asset Library)
  ...WALL_PALETTE.map((w) => ({
    id: `wall_${w.id}`,
    name: w.name,
    category: "walls",
    libraryGroups: ["materials"],
    tags: ["wall", "plaster", "limewash", "paint", w.name.toLowerCase()],
    wallFinishId: w.id,
    materialSampleType: "concrete",
    description: "Matte architectural limewash mineral plaster finish.",
    dimensions: { width: 1, depth: 1, height: 0.01 },
    priceUsd: 45,
    variants: [{ id: w.id, label: w.name, color: w.color }]
  })),
  // CURATED MATERIALS & TEXTURES (marble, granite, wood, concrete, ceramic, tiles, wallpaper, glass, fabric)
  ...MATERIAL_SAMPLES
];
function getAssetById(assetId) {
  return ASSET_CATALOG.find((a) => a.id === assetId);
}

// src/lib/sceneLogic.ts
var VALID_WALL_SURFACES = /* @__PURE__ */ new Set([
  "plaster",
  "wallpaper",
  "marble",
  "stone",
  "wood",
  "tiles",
  "concrete"
]);
var VALID_MATERIAL_TYPES = /* @__PURE__ */ new Set([
  "default",
  "fabric",
  "leather",
  "velvet",
  "wood",
  "metal",
  "glass"
]);
var VALID_FLOOR_IDS = new Set(FLOOR_MATERIALS.map((f) => f.id));
var VALID_WALL_IDS = new Set(WALL_PALETTE.map((w) => w.id));
var VALID_CEILING_IDS = new Set(CEILING_FINISHES.map((c) => c.id));
var VALID_LIGHTING_IDS = new Set(LIGHTING_PRESETS.map((l) => l.id));
var VALID_WALL_SIDES = /* @__PURE__ */ new Set(["north", "south", "east", "west"]);
var VALID_CATEGORIES = /* @__PURE__ */ new Set([
  "sofas",
  "chairs",
  "tables",
  "beds",
  "wardrobes",
  "cabinets",
  "appliances",
  "lighting",
  "decor",
  "openings",
  "flooring",
  "walls"
]);
function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}
function isValidHexColor(value) {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value.trim());
}
function clampItemToRoom(item, dims) {
  const halfW = dims.width / 2;
  const halfL = dims.length / 2;
  const scale = clamp(item.scale, 0.6, 1.6);
  const cos = Math.abs(Math.cos(item.rotationY));
  const sin = Math.abs(Math.sin(item.rotationY));
  const effHalfW = (item.dimensions.width * cos + item.dimensions.depth * sin) * scale / 2;
  const effHalfD = (item.dimensions.width * sin + item.dimensions.depth * cos) * scale / 2;
  const pad = 0.08;
  const maxX = Math.max(0, halfW - Math.min(effHalfW, halfW - 0.1) - pad);
  const maxZ = Math.max(0, halfL - Math.min(effHalfD, halfL - 0.1) - pad);
  const nextX = clamp(item.position.x, -maxX, maxX);
  const nextZ = clamp(item.position.z, -maxZ, maxZ);
  let nextY = 0;
  if (item.ceilingMounted) {
    nextY = Math.max(1.85, dims.height - item.dimensions.height * scale * 0.9);
  } else if (item.wallMounted) {
    nextY = clamp(item.position.y, 0.4, Math.max(1.1, dims.height - 0.35));
  } else if (Number.isFinite(item.position.y)) {
    nextY = clamp(item.position.y, 0, Math.max(0.2, dims.height - 0.3));
  }
  return {
    ...item,
    scale,
    position: {
      x: Number(nextX.toFixed(3)),
      y: Number(nextY.toFixed(3)),
      z: Number(nextZ.toFixed(3))
    }
  };
}
function createSceneItemFromAsset(assetId, dims, options) {
  const asset = getAssetById(assetId);
  if (!asset || !asset.modelId) return null;
  const variant = asset.variants.find((v) => v.id === options?.variantId) ?? asset.variants[0];
  const defaultY = asset.ceilingMounted ? dims.height - asset.dimensions.height * 0.9 : asset.wallMounted ? 1.55 : 0;
  const defaultZ = asset.wallMounted ? -dims.length / 2 + 0.06 : 0;
  const raw = {
    id: options?.id ?? `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    assetId: asset.id,
    modelId: asset.modelId,
    name: asset.name,
    category: asset.category,
    position: {
      x: options?.x ?? 0,
      y: options?.y ?? defaultY,
      z: options?.z ?? defaultZ
    },
    rotationY: options?.rotationY ?? 0,
    scale: options?.scale ?? 1,
    variantId: variant.id,
    color: variant.color,
    secondaryColor: variant.secondaryColor,
    originalColor: variant.color,
    originalSecondaryColor: variant.secondaryColor,
    dimensions: { ...asset.dimensions },
    priceUsd: asset.priceUsd,
    wallMounted: asset.wallMounted,
    ceilingMounted: asset.ceilingMounted
  };
  return clampItemToRoom(raw, dims);
}
function validateDesignCommand(raw) {
  if (!raw || typeof raw !== "object") return null;
  const cmd = raw;
  const type = cmd.type;
  switch (type) {
    case "set_wall_color": {
      if (!isValidHexColor(cmd.color)) return null;
      const result = {
        type: "set_wall_color",
        color: cmd.color.trim()
      };
      if (typeof cmd.finish === "string" && VALID_WALL_IDS.has(cmd.finish)) {
        result.finish = cmd.finish;
      }
      if (typeof cmd.wallSide === "string" && VALID_WALL_SIDES.has(cmd.wallSide)) {
        result.wallSide = cmd.wallSide;
      }
      if (typeof cmd.surfaceType === "string" && VALID_WALL_SURFACES.has(cmd.surfaceType)) {
        result.surfaceType = cmd.surfaceType;
      }
      if (typeof cmd.roughness === "number" && Number.isFinite(cmd.roughness)) {
        result.roughness = clamp(cmd.roughness, 0.1, 1);
      }
      if (typeof cmd.accentWallSide === "string" && VALID_WALL_SIDES.has(cmd.accentWallSide) && isValidHexColor(cmd.accentWallColor)) {
        result.accentWallSide = cmd.accentWallSide;
        result.accentWallColor = cmd.accentWallColor.trim();
      }
      return result;
    }
    case "set_floor_material": {
      if (typeof cmd.material !== "string" || !VALID_FLOOR_IDS.has(cmd.material)) {
        return null;
      }
      const result = {
        type: "set_floor_material",
        material: cmd.material
      };
      if (isValidHexColor(cmd.colorTint)) {
        result.colorTint = cmd.colorTint.trim();
      }
      if (typeof cmd.roughness === "number" && Number.isFinite(cmd.roughness)) {
        result.roughness = clamp(cmd.roughness, 0.08, 1);
      }
      return result;
    }
    case "set_ceiling_finish": {
      if (typeof cmd.finish !== "string" || !VALID_CEILING_IDS.has(cmd.finish)) {
        return null;
      }
      return {
        type: "set_ceiling_finish",
        finish: cmd.finish,
        ...isValidHexColor(cmd.color) ? { color: cmd.color.trim() } : {},
        ...typeof cmd.showCeiling === "boolean" ? { showCeiling: cmd.showCeiling } : {}
      };
    }
    case "set_lighting": {
      const result = { type: "set_lighting" };
      if (typeof cmd.preset === "string" && VALID_LIGHTING_IDS.has(cmd.preset)) {
        result.preset = cmd.preset;
      }
      if (typeof cmd.brightness === "number" && Number.isFinite(cmd.brightness)) {
        result.brightness = clamp(cmd.brightness, 0.5, 1.6);
      }
      if (typeof cmd.exposure === "number" && Number.isFinite(cmd.exposure)) {
        result.exposure = clamp(cmd.exposure, 0.75, 1.45);
      }
      if (typeof cmd.warmth === "number" && Number.isFinite(cmd.warmth)) {
        result.warmth = clamp(cmd.warmth, 0, 1);
      }
      return result;
    }
    case "add_item": {
      if (typeof cmd.assetId !== "string") return null;
      const asset = getAssetById(cmd.assetId);
      if (!asset || !asset.modelId) return null;
      return {
        type: "add_item",
        assetId: asset.id,
        ...typeof cmd.x === "number" && Number.isFinite(cmd.x) ? { x: cmd.x } : {},
        ...typeof cmd.z === "number" && Number.isFinite(cmd.z) ? { z: cmd.z } : {},
        ...typeof cmd.rotationY === "number" && Number.isFinite(cmd.rotationY) ? { rotationY: cmd.rotationY } : {},
        ...typeof cmd.variantId === "string" ? { variantId: cmd.variantId } : {}
      };
    }
    case "replace_item": {
      if (typeof cmd.newAssetId !== "string") return null;
      const asset = getAssetById(cmd.newAssetId);
      if (!asset || !asset.modelId) return null;
      return {
        type: "replace_item",
        newAssetId: asset.id,
        ...typeof cmd.targetItemId === "string" ? { targetItemId: cmd.targetItemId } : {},
        ...typeof cmd.targetCategory === "string" && VALID_CATEGORIES.has(cmd.targetCategory) ? { targetCategory: cmd.targetCategory } : {},
        ...typeof cmd.variantId === "string" ? { variantId: cmd.variantId } : {}
      };
    }
    case "move_item": {
      if (typeof cmd.itemId !== "string" || typeof cmd.x !== "number" || typeof cmd.z !== "number" || !Number.isFinite(cmd.x) || !Number.isFinite(cmd.z)) {
        return null;
      }
      return {
        type: "move_item",
        itemId: cmd.itemId,
        x: cmd.x,
        z: cmd.z,
        ...typeof cmd.y === "number" && Number.isFinite(cmd.y) ? { y: cmd.y } : {},
        ...typeof cmd.rotationY === "number" && Number.isFinite(cmd.rotationY) ? { rotationY: cmd.rotationY } : {}
      };
    }
    case "scale_item": {
      if (typeof cmd.itemId !== "string" || typeof cmd.scale !== "number" || !Number.isFinite(cmd.scale)) {
        return null;
      }
      return {
        type: "scale_item",
        itemId: cmd.itemId,
        scale: clamp(cmd.scale, 0.6, 1.6)
      };
    }
    case "recolor_item": {
      if (!isValidHexColor(cmd.color)) return null;
      return {
        type: "recolor_item",
        color: cmd.color.trim(),
        ...isValidHexColor(cmd.secondaryColor) ? { secondaryColor: cmd.secondaryColor.trim() } : {},
        ...typeof cmd.materialType === "string" && VALID_MATERIAL_TYPES.has(cmd.materialType) ? { materialType: cmd.materialType } : {},
        ...typeof cmd.itemId === "string" ? { itemId: cmd.itemId } : {},
        ...typeof cmd.targetCategory === "string" && VALID_CATEGORIES.has(cmd.targetCategory) ? { targetCategory: cmd.targetCategory } : {}
      };
    }
    case "remove_item": {
      if (typeof cmd.itemId !== "string") return null;
      return { type: "remove_item", itemId: cmd.itemId };
    }
    case "resize_room": {
      return {
        type: "resize_room",
        ...typeof cmd.width === "number" && Number.isFinite(cmd.width) ? { width: clamp(cmd.width, 3, 14) } : {},
        ...typeof cmd.length === "number" && Number.isFinite(cmd.length) ? { length: clamp(cmd.length, 3, 14) } : {},
        ...typeof cmd.height === "number" && Number.isFinite(cmd.height) ? { height: clamp(cmd.height, 2.4, 4.8) } : {}
      };
    }
    case "auto_arrange":
      return { type: "auto_arrange" };
    default:
      return null;
  }
}

// src/lib/photoTo3d.ts
var MAX_PHOTO_RAW_BYTES = 12 * 1024 * 1024;
var VALID_ROOM_TYPES = /* @__PURE__ */ new Set([
  "living",
  "bedroom",
  "kitchen",
  "dining",
  "bathroom",
  "office",
  "study",
  "studio"
]);
var VALID_WALL_SIDES2 = /* @__PURE__ */ new Set(["north", "south", "east", "west"]);
var VALID_WALL_SURFACES2 = /* @__PURE__ */ new Set([
  "plaster",
  "wallpaper",
  "marble",
  "stone",
  "wood",
  "tiles",
  "concrete"
]);
var VALID_FLOOR_IDS2 = new Set(FLOOR_MATERIALS.map((f) => f.id));
var VALID_CEILING_IDS2 = new Set(CEILING_FINISHES.map((c) => c.id));
var VALID_LIGHTING_IDS2 = new Set(LIGHTING_PRESETS.map((l) => l.id));
var VALID_WALL_FINISH_IDS = new Set(WALL_PALETTE.map((w) => w.id));
var VALID_MATERIAL_TYPES2 = /* @__PURE__ */ new Set([
  "default",
  "fabric",
  "leather",
  "velvet",
  "wood",
  "metal",
  "glass"
]);
function closestWallFinish(hex) {
  const toRgb = (h) => ({
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16)
  });
  const target = toRgb(isValidHexColor(hex) ? hex : "#ECE8E0");
  let best = "limewash_ivory";
  let bestDist = Infinity;
  for (const preset of WALL_PALETTE) {
    const p = toRgb(preset.color);
    const d = (p.r - target.r) ** 2 + (p.g - target.g) ** 2 + (p.b - target.b) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = preset.id;
    }
  }
  return best;
}
function sanitizePhotoAnalysis(raw, userDimensions) {
  const obj = raw && typeof raw === "object" ? raw : {};
  const rawDims = obj.dimensions && typeof obj.dimensions === "object" ? obj.dimensions : {};
  const hasUserW = typeof userDimensions?.width === "number" && Number.isFinite(userDimensions.width);
  const hasUserL = typeof userDimensions?.length === "number" && Number.isFinite(userDimensions.length);
  const hasUserH = typeof userDimensions?.height === "number" && Number.isFinite(userDimensions.height);
  const userProvidedAll = hasUserW && hasUserL;
  const width = clamp(
    hasUserW ? userDimensions.width : Number(rawDims.width) || 5.2,
    3,
    14
  );
  const length = clamp(
    hasUserL ? userDimensions.length : Number(rawDims.length) || 4.6,
    3,
    14
  );
  const height = clamp(
    hasUserH ? userDimensions.height : Number(rawDims.height) || 2.85,
    2.4,
    4.8
  );
  const roomType = typeof obj.roomType === "string" && VALID_ROOM_TYPES.has(obj.roomType) ? obj.roomType : "living";
  const rawWalls = obj.walls && typeof obj.walls === "object" ? obj.walls : {};
  const primaryColor = isValidHexColor(rawWalls.primaryColor) ? rawWalls.primaryColor.toUpperCase() : "#ECE8E0";
  const surfaceType = typeof rawWalls.surfaceType === "string" && VALID_WALL_SURFACES2.has(rawWalls.surfaceType) ? rawWalls.surfaceType : "plaster";
  const rawFloor = obj.floor && typeof obj.floor === "object" ? obj.floor : {};
  const floorMaterial = typeof rawFloor.material === "string" && VALID_FLOOR_IDS2.has(rawFloor.material) ? rawFloor.material : "european_oak";
  const rawCeiling = obj.ceiling && typeof obj.ceiling === "object" ? obj.ceiling : {};
  const ceilingFinish = typeof rawCeiling.finish === "string" && VALID_CEILING_IDS2.has(rawCeiling.finish) ? rawCeiling.finish : "matte_white";
  const ceilingColor = isValidHexColor(rawCeiling.color) ? rawCeiling.color.toUpperCase() : "#F3F1EC";
  const rawLighting = obj.lighting && typeof obj.lighting === "object" ? obj.lighting : {};
  const lightingPreset = typeof rawLighting.preset === "string" && VALID_LIGHTING_IDS2.has(rawLighting.preset) ? rawLighting.preset : "morning_daylight";
  const rawOpenings = Array.isArray(obj.openings) ? obj.openings : [];
  const openings = rawOpenings.slice(0, 8).map((entry, idx) => {
    const o = entry && typeof entry === "object" ? entry : {};
    const type = o.type === "door" ? "door" : "window";
    const wall = typeof o.wall === "string" && VALID_WALL_SIDES2.has(o.wall) ? o.wall : type === "window" ? "west" : "east";
    const span = wall === "north" || wall === "south" ? width : length;
    const w = clamp(Number(o.width) || (type === "window" ? 1.8 : 0.95), 0.6, Math.max(0.8, span - 0.6));
    const h = clamp(Number(o.height) || (type === "window" ? 1.6 : 2.1), 0.7, Math.max(0.9, height - 0.25));
    const maxOffset = Math.max(0, span / 2 - w / 2 - 0.2);
    return {
      id: `op_${type}_${idx + 1}`,
      type,
      wall,
      offset: Number(clamp(Number(o.offset) || 0, -maxOffset, maxOffset).toFixed(2)),
      width: Number(w.toFixed(2)),
      height: Number(h.toFixed(2)),
      sillHeight: type === "door" ? 0 : Number(clamp(Number(o.sillHeight) ?? 0.7, 0, Math.max(0, height - h - 0.1)).toFixed(2)),
      confidence: o.confidence === "detected" ? "detected" : "estimated",
      notes: typeof o.notes === "string" ? o.notes.slice(0, 140) : void 0
    };
  });
  const rawItems = Array.isArray(obj.detectedItems) ? obj.detectedItems : [];
  const detectedItems = rawItems.slice(0, 18).map((entry, idx) => {
    const it = entry && typeof entry === "object" ? entry : {};
    const matched = typeof it.matchedAssetId === "string" && getAssetById(it.matchedAssetId)?.modelId ? it.matchedAssetId : void 0;
    return {
      id: `det_${idx + 1}`,
      label: typeof it.label === "string" && it.label.trim() ? it.label.trim().slice(0, 60) : `Item ${idx + 1}`,
      category: typeof it.category === "string" && it.category.trim() ? it.category.trim().slice(0, 30) : "furniture",
      approximateColor: isValidHexColor(it.approximateColor) ? it.approximateColor.toUpperCase() : void 0,
      approximateMaterial: typeof it.approximateMaterial === "string" ? it.approximateMaterial.slice(0, 40) : void 0,
      action: it.action === "preserve" || it.action === "remove" ? it.action : "replace",
      matchedAssetId: matched,
      confidence: it.confidence === "detected" ? "detected" : "estimated"
    };
  });
  const warnings = Array.isArray(obj.uncertaintyWarnings) ? obj.uncertaintyWarnings.filter((w) => typeof w === "string" && w.trim().length > 0).slice(0, 6) : [];
  if (!userProvidedAll && !warnings.some((w) => /dimension|measure|estimate/i.test(w))) {
    warnings.unshift("Dimensions are estimated from visual perspective. Please confirm width, length, and ceiling height before generating the 3D room.");
  }
  return {
    roomType,
    roomTypeConfidence: obj.roomTypeConfidence === "detected" ? "detected" : "estimated",
    dimensions: {
      width: Number(width.toFixed(2)),
      length: Number(length.toFixed(2)),
      height: Number(height.toFixed(2)),
      source: userProvidedAll ? "user" : "estimated",
      confidence: userProvidedAll ? "high" : rawDims.confidence === "medium" || rawDims.confidence === "high" ? rawDims.confidence : "low",
      note: typeof rawDims.note === "string" && rawDims.note.trim() ? rawDims.note.slice(0, 220) : userProvidedAll ? "Using user-provided room measurements." : "Approximate size inferred from visible architectural cues."
    },
    walls: {
      primaryColor,
      surfaceType,
      notes: typeof rawWalls.notes === "string" ? rawWalls.notes.slice(0, 180) : void 0
    },
    floor: {
      material: floorMaterial,
      colorTint: isValidHexColor(rawFloor.colorTint) ? rawFloor.colorTint.toUpperCase() : void 0,
      notes: typeof rawFloor.notes === "string" ? rawFloor.notes.slice(0, 180) : void 0
    },
    ceiling: {
      finish: ceilingFinish,
      color: ceilingColor,
      notes: typeof rawCeiling.notes === "string" ? rawCeiling.notes.slice(0, 180) : void 0
    },
    lighting: {
      preset: lightingPreset,
      sources: Array.isArray(rawLighting.sources) ? rawLighting.sources.filter((s) => typeof s === "string").slice(0, 6) : []
    },
    openings,
    detectedItems,
    architecturalFeatures: Array.isArray(obj.architecturalFeatures) ? obj.architecturalFeatures.filter((f) => typeof f === "string").slice(0, 8) : [],
    cornersVisible: Math.max(0, Math.min(4, Math.round(Number(obj.cornersVisible) || 0))),
    summary: typeof obj.summary === "string" && obj.summary.trim() ? obj.summary.slice(0, 320) : "Analysed room structure, finishes, lighting, and visible furnishings.",
    uncertaintyWarnings: warnings,
    dimensionConfirmationNeeded: !userProvidedAll || Boolean(obj.dimensionConfirmationNeeded)
  };
}
function buildEditableSceneFromPhotoSpec(rawSpec, analysis, fallbackName = "Photo-to-3D Room") {
  const spec = rawSpec && typeof rawSpec === "object" ? rawSpec : {};
  const dims = {
    width: clamp(analysis.dimensions.width, 3, 14),
    length: clamp(analysis.dimensions.length, 3, 14),
    height: clamp(analysis.dimensions.height, 2.4, 4.8)
  };
  const openings = analysis.openings.map((op) => {
    const span = op.wall === "north" || op.wall === "south" ? dims.width : dims.length;
    const w = clamp(op.width, 0.6, Math.max(0.8, span - 0.5));
    const h = clamp(op.height, 0.7, Math.max(0.9, dims.height - 0.2));
    const maxOffset = Math.max(0, span / 2 - w / 2 - 0.15);
    return {
      id: op.id,
      type: op.type,
      wall: op.wall,
      offset: Number(clamp(op.offset, -maxOffset, maxOffset).toFixed(2)),
      width: Number(w.toFixed(2)),
      height: Number(h.toFixed(2)),
      sillHeight: op.type === "door" ? 0 : Number(clamp(op.sillHeight, 0, Math.max(0, dims.height - h - 0.1)).toFixed(2))
    };
  });
  const rawSurfaces = spec.surfaces && typeof spec.surfaces === "object" ? spec.surfaces : {};
  const wallColor = isValidHexColor(rawSurfaces.wallColor) ? rawSurfaces.wallColor.toUpperCase() : analysis.walls.primaryColor;
  const wallFinish = typeof rawSurfaces.wallFinish === "string" && VALID_WALL_FINISH_IDS.has(rawSurfaces.wallFinish) ? rawSurfaces.wallFinish : closestWallFinish(wallColor);
  const wallSurfaceType = typeof rawSurfaces.wallSurfaceType === "string" && VALID_WALL_SURFACES2.has(rawSurfaces.wallSurfaceType) ? rawSurfaces.wallSurfaceType : analysis.walls.surfaceType;
  const floorMaterial = typeof rawSurfaces.floorMaterial === "string" && VALID_FLOOR_IDS2.has(rawSurfaces.floorMaterial) ? rawSurfaces.floorMaterial : analysis.floor.material;
  const floorPreset = FLOOR_MATERIALS.find((f) => f.id === floorMaterial) ?? FLOOR_MATERIALS[0];
  const floorColorTint = isValidHexColor(rawSurfaces.floorColorTint) ? rawSurfaces.floorColorTint.toUpperCase() : analysis.floor.colorTint ?? floorPreset.defaultTint;
  const ceilingFinish = typeof rawSurfaces.ceilingFinish === "string" && VALID_CEILING_IDS2.has(rawSurfaces.ceilingFinish) ? rawSurfaces.ceilingFinish : analysis.ceiling.finish;
  const ceilingPreset = CEILING_FINISHES.find((c) => c.id === ceilingFinish) ?? CEILING_FINISHES[0];
  const perWallOverrides = {};
  if (rawSurfaces.walls && typeof rawSurfaces.walls === "object") {
    for (const side of ["north", "south", "east", "west"]) {
      const cfg = rawSurfaces.walls[side];
      if (cfg && isValidHexColor(cfg.color)) {
        perWallOverrides[side] = {
          color: cfg.color.toUpperCase(),
          ...typeof cfg.surfaceType === "string" && VALID_WALL_SURFACES2.has(cfg.surfaceType) ? { surfaceType: cfg.surfaceType } : {},
          ...typeof cfg.roughness === "number" && Number.isFinite(cfg.roughness) ? { roughness: clamp(cfg.roughness, 0.1, 1) } : {}
        };
      }
    }
  }
  const rawLighting = spec.lighting && typeof spec.lighting === "object" ? spec.lighting : {};
  const lightingPreset = typeof rawLighting.preset === "string" && VALID_LIGHTING_IDS2.has(rawLighting.preset) ? rawLighting.preset : analysis.lighting.preset;
  const lightBase = LIGHTING_PRESETS.find((l) => l.id === lightingPreset) ?? LIGHTING_PRESETS[0];
  const items = [];
  const warnings = [...analysis.uncertaintyWarnings];
  const rawItems = Array.isArray(spec.items) ? spec.items : [];
  let rejectedCount = 0;
  rawItems.slice(0, 26).forEach((entry, idx) => {
    const it = entry && typeof entry === "object" ? entry : {};
    const assetId = typeof it.assetId === "string" ? it.assetId.trim() : "";
    const asset = getAssetById(assetId);
    if (!asset || !asset.modelId) {
      rejectedCount += 1;
      return;
    }
    const baseItem = createSceneItemFromAsset(asset.id, dims, {
      id: `photo_item_${idx + 1}_${Math.random().toString(36).slice(2, 6)}`,
      x: typeof it.x === "number" && Number.isFinite(it.x) ? it.x : 0,
      y: typeof it.y === "number" && Number.isFinite(it.y) ? it.y : void 0,
      z: typeof it.z === "number" && Number.isFinite(it.z) ? it.z : 0,
      rotationY: typeof it.rotationY === "number" && Number.isFinite(it.rotationY) ? it.rotationY : 0,
      scale: typeof it.scale === "number" && Number.isFinite(it.scale) ? clamp(it.scale, 0.7, 1.35) : 1,
      variantId: typeof it.variantId === "string" ? it.variantId : void 0
    });
    if (!baseItem) return;
    if (isValidHexColor(it.color)) {
      baseItem.color = it.color.toUpperCase();
    }
    if (isValidHexColor(it.secondaryColor)) {
      baseItem.secondaryColor = it.secondaryColor.toUpperCase();
    }
    if (typeof it.materialType === "string" && VALID_MATERIAL_TYPES2.has(it.materialType)) {
      baseItem.materialOverride = { materialType: it.materialType };
    }
    items.push(clampItemToRoom(baseItem, dims));
  });
  if (rejectedCount > 0) {
    warnings.push(`${rejectedCount} suggested object(s) did not match a valid 3D catalog asset and were omitted.`);
  }
  const roomType = typeof spec.roomType === "string" && VALID_ROOM_TYPES.has(spec.roomType) ? spec.roomType : analysis.roomType;
  const scene = {
    id: `scene_photo_${Date.now()}`,
    name: typeof spec.name === "string" && spec.name.trim() ? spec.name.trim().slice(0, 64) : fallbackName,
    roomType,
    dimensions: dims,
    openings,
    surfaces: {
      wallColor,
      wallFinish,
      wallSurfaceType,
      wallRoughness: typeof rawSurfaces.wallRoughness === "number" && Number.isFinite(rawSurfaces.wallRoughness) ? clamp(rawSurfaces.wallRoughness, 0.15, 1) : 0.86,
      ...Object.keys(perWallOverrides).length > 0 ? { walls: perWallOverrides } : {},
      floorMaterial,
      floorColorTint,
      floorRoughness: typeof rawSurfaces.floorRoughness === "number" && Number.isFinite(rawSurfaces.floorRoughness) ? clamp(rawSurfaces.floorRoughness, 0.1, 0.95) : 0.52,
      ceilingFinish,
      ceilingColor: isValidHexColor(rawSurfaces.ceilingColor) ? rawSurfaces.ceilingColor.toUpperCase() : ceilingPreset.color,
      showCeiling: true
    },
    lighting: {
      preset: lightingPreset,
      brightness: typeof rawLighting.brightness === "number" && Number.isFinite(rawLighting.brightness) ? clamp(rawLighting.brightness, 0.55, 1.5) : lightBase.brightness,
      exposure: typeof rawLighting.exposure === "number" && Number.isFinite(rawLighting.exposure) ? clamp(rawLighting.exposure, 0.8, 1.35) : lightBase.exposure,
      warmth: typeof rawLighting.warmth === "number" && Number.isFinite(rawLighting.warmth) ? clamp(rawLighting.warmth, 0, 1) : lightBase.warmth
    },
    items,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  const estimatedCostUsd = items.reduce((sum, item) => sum + item.priceUsd, 0);
  return {
    scene,
    rationale: typeof spec.rationale === "string" && spec.rationale.trim() ? spec.rationale.trim() : "Generated an editable 3D room from your uploaded photo analysis and real GRUHABUDDY catalog furniture.",
    warnings,
    budgetNote: typeof spec.budgetNote === "string" ? spec.budgetNote : void 0,
    estimatedCostUsd,
    placedAssetCount: items.length,
    preservedOpeningsCount: openings.length
  };
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env.PORT) || 3e3;
var isProd = process.env.NODE_ENV === "production";
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
}
var VALID_ASSETS_SUMMARY = ASSET_CATALOG.filter((a) => Boolean(a.modelId)).map(
  (a) => `- ${a.id} (${a.category}): "${a.name}", $${a.priceUsd}, dims ${a.dimensions.width}x${a.dimensions.depth}x${a.dimensions.height}m, variants: ${a.variants.map((v) => `${v.id}=${v.color}`).join(", ")}`
).join("\n");
var VALID_FLOORS = FLOOR_MATERIALS.map((f) => `${f.id} (${f.name})`).join(", ");
var VALID_WALLS = WALL_PALETTE.map((w) => `${w.id}=${w.color} (${w.name})`).join(", ");
var VALID_LIGHTS = LIGHTING_PRESETS.map((l) => `${l.id} (${l.name})`).join(", ");
var DESIGN_SYSTEM_INSTRUCTION = `You are the senior architectural interior designer inside GRUHABUDDY.
You receive a user's design request plus the current 3D room JSON summary.
Respond ONLY with JSON matching the provided schema.
Return a concise, warm, architectural rationale in "message" and an ordered array of concrete scene-editing commands in "commands".
Always produce valid commands that actually edit the room rather than only giving advice.

Available floor materials: ${VALID_FLOORS}
Available wall finishes: ${VALID_WALLS}
Available lighting presets: ${VALID_LIGHTS}
Available ceiling finishes: matte_white, warm_plaster, oak_slats, dark_charcoal
Available 3D assets (use exact assetId strings):
${VALID_ASSETS_SUMMARY}

Rules:
- Room coordinates are centered at (0,0). X ranges roughly [-width/2 + 0.5, width/2 - 0.5], Z ranges roughly [-length/2 + 0.5, length/2 - 0.5].
- North wall is -Z, South wall is +Z, West wall (windows) is -X, East wall (door) is +X.
- For "luxury" or "Modern Luxury", favor honed_travertine or smoked_walnut flooring, warm_stone or limewash_ivory walls, golden_hour lighting, chandelier_linear or pendant_alabaster, plant_olive_tree, wall_art_linen, and sculpture_ceramic_vase.
- For "Minimalist", favor microcement or european_oak flooring, limewash_ivory walls, studio_neutral lighting, uncluttered spacing, and neutral linen/stone finishes.
- For "Contemporary", favor herringbone_oak flooring, soft_greige walls, sculptural chairs, linear lighting, and balanced charcoal/bronze contrast.
- For "Scandinavian", favor pale european_oak flooring, limewash_ivory walls, morning_daylight brightness, boucl\xE9 armchairs, fiddle_leaf_fig, and warm oak accents.
- For "Industrial", favor microcement flooring, charcoal_plaster accent wall, dark leather seating, studio_neutral lighting, and blackened metal accents.
- For "Japandi", favor european_oak flooring, warm_stone or muted_sand walls, low-profile furniture, ceramic vases, fiddle_leaf_fig or olive tree, and golden_hour warmth.
- For "Modern Classic", favor herringbone_oak flooring, warm_stone walls, fluted_wall_panel, arch_column_plinth, chandelier_linear, and tailored drapery (curtain_linen_pair).
- For "Traditional Indian", favor honed_travertine or smoked_walnut flooring, clay_taupe or muted_sand walls, warm golden_hour lighting, rich walnut joinery, woven rugs, and brass sconces/chandeliers.
- Never move, replace, recolor, or remove any item marked locked: true.
- You can target an individual wall with set_wall_color by passing wallSide ("north"|"south"|"east"|"west"), surfaceType ("plaster"|"wallpaper"|"marble"|"stone"|"wood"|"tiles"|"concrete"), and roughness (0.1-1.0).
- You can change a piece's surface finish with recolor_item by passing materialType ("fabric"|"leather"|"velvet"|"wood"|"metal"|"glass").
- For "brighter", use morning_daylight or studio_neutral, higher brightness (1.2-1.45), higher exposure (1.12-1.3), and lighter wall colors.
- For replacing a sofa, use replace_item with targetCategory="sofas" and newAssetId="asset_sofa_l" (for L-shaped) or "asset_sofa_3".
- For budgeting requests, consider prices listed above, remove/replace costly items only if requested, and write a brief estimate summary in "budgetNote".
- Keep "message" concise (1-3 sentences explaining the design rationale).`;
var RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    message: { type: "string", description: "Concise explanation of the changes applied to the room." },
    budgetNote: { type: "string", description: "Optional brief budget summary if relevant." },
    commands: {
      type: "array",
      description: "Ordered list of structured 3D scene modification commands.",
      items: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: [
              "set_wall_color",
              "set_floor_material",
              "set_ceiling_finish",
              "set_lighting",
              "add_item",
              "replace_item",
              "move_item",
              "scale_item",
              "recolor_item",
              "remove_item",
              "resize_room",
              "auto_arrange"
            ]
          },
          color: { type: "string" },
          secondaryColor: { type: "string" },
          finish: { type: "string" },
          wallSide: { type: "string", enum: ["north", "south", "east", "west"] },
          surfaceType: {
            type: "string",
            enum: ["plaster", "wallpaper", "marble", "stone", "wood", "tiles", "concrete"]
          },
          roughness: { type: "number" },
          materialType: {
            type: "string",
            enum: ["default", "fabric", "leather", "velvet", "wood", "metal", "glass"]
          },
          accentWallSide: { type: "string" },
          accentWallColor: { type: "string" },
          material: { type: "string" },
          colorTint: { type: "string" },
          showCeiling: { type: "boolean" },
          preset: { type: "string" },
          brightness: { type: "number" },
          exposure: { type: "number" },
          warmth: { type: "number" },
          assetId: { type: "string" },
          newAssetId: { type: "string" },
          targetItemId: { type: "string" },
          targetCategory: { type: "string" },
          itemId: { type: "string" },
          variantId: { type: "string" },
          x: { type: "number" },
          y: { type: "number" },
          z: { type: "number" },
          rotationY: { type: "number" },
          scale: { type: "number" },
          width: { type: "number" },
          length: { type: "number" },
          height: { type: "number" }
        },
        required: ["type"]
      }
    }
  },
  required: ["message", "commands"]
};
var ALLOWED_IMAGE_MIMES = /* @__PURE__ */ new Set(["image/jpeg", "image/png", "image/webp"]);
var MAX_UPLOAD_IMAGES = 6;
var MAX_IMAGE_BASE64_LEN = 36e5;
function validateImagePayload(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: "Please upload at least one room photograph." };
  }
  if (raw.length > MAX_UPLOAD_IMAGES) {
    return { ok: false, error: `Please upload at most ${MAX_UPLOAD_IMAGES} photographs.` };
  }
  const images = [];
  for (const entry of raw) {
    const item = entry;
    const mime = typeof item?.mimeType === "string" ? item.mimeType : "";
    const data = typeof item?.base64 === "string" ? item.base64 : typeof item?.data === "string" ? item.data : "";
    if (!ALLOWED_IMAGE_MIMES.has(mime)) {
      return { ok: false, error: "Only JPG, JPEG, PNG, and WEBP photographs are supported." };
    }
    const clean = data.trim().replace(/\s+/g, "");
    if (!clean || clean.length > MAX_IMAGE_BASE64_LEN || !/^[A-Za-z0-9+/=]+$/.test(clean)) {
      return { ok: false, error: "One or more uploaded photographs are invalid or too large." };
    }
    images.push({ mime_type: mime, data: clean });
  }
  return { ok: true, images };
}
var PHOTO_ANALYSIS_INSTRUCTION = `You are a senior architectural surveyor and interior vision analyst inside GRUHABUDDY.
Examine the uploaded room photograph(s) carefully and return ONLY JSON matching the schema.

Critical honesty rules:
- NEVER pretend you know exact millimeter dimensions from photographs. If user dimensions were provided, honor them; otherwise mark dimensions.source="estimated", dimensions.confidence="low" (or "medium" only when multiple angles show clear proportions and standard furniture scale cues), and set dimensionConfirmationNeeded=true.
- Explicitly note visible architectural features (windows, doors, columns, niches, beams, recessed lighting, baseboards, curtains, flooring seams).
- Coordinate convention for openings: North wall is -Z, South wall is +Z, West wall is -X, East wall is +X. Assign visible windows/doors consistently to walls based on perspective (e.g., far straight-ahead wall = "north", left wall = "west", right wall = "east", wall behind camera = "south").
- For each detected object, identify its label, category, approximate hex color, approximate material, whether it was clearly visible ("detected") or inferred ("estimated"), and optionally match it to an exact assetId from this library:
${VALID_ASSETS_SUMMARY}
- Available floor materials: ${VALID_FLOORS}
- Available wall surface types: plaster, wallpaper, marble, stone, wood, tiles, concrete
- Available ceiling finishes: matte_white, warm_plaster, oak_slats, dark_charcoal
- Available lighting presets: ${VALID_LIGHTS}`;
var PHOTO_ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    roomType: {
      type: "string",
      enum: ["living", "bedroom", "kitchen", "dining", "bathroom", "office", "study", "studio"]
    },
    roomTypeConfidence: { type: "string", enum: ["detected", "estimated"] },
    dimensions: {
      type: "object",
      properties: {
        width: { type: "number" },
        length: { type: "number" },
        height: { type: "number" },
        confidence: { type: "string", enum: ["low", "medium", "high"] },
        note: { type: "string" }
      },
      required: ["width", "length", "height", "confidence", "note"]
    },
    walls: {
      type: "object",
      properties: {
        primaryColor: { type: "string" },
        surfaceType: {
          type: "string",
          enum: ["plaster", "wallpaper", "marble", "stone", "wood", "tiles", "concrete"]
        },
        notes: { type: "string" }
      },
      required: ["primaryColor", "surfaceType"]
    },
    floor: {
      type: "object",
      properties: {
        material: { type: "string" },
        colorTint: { type: "string" },
        notes: { type: "string" }
      },
      required: ["material"]
    },
    ceiling: {
      type: "object",
      properties: {
        finish: { type: "string" },
        color: { type: "string" },
        notes: { type: "string" }
      },
      required: ["finish", "color"]
    },
    lighting: {
      type: "object",
      properties: {
        preset: { type: "string" },
        sources: { type: "array", items: { type: "string" } }
      },
      required: ["preset", "sources"]
    },
    openings: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["window", "door"] },
          wall: { type: "string", enum: ["north", "south", "east", "west"] },
          offset: { type: "number" },
          width: { type: "number" },
          height: { type: "number" },
          sillHeight: { type: "number" },
          confidence: { type: "string", enum: ["detected", "estimated"] },
          notes: { type: "string" }
        },
        required: ["type", "wall", "width", "height", "confidence"]
      }
    },
    detectedItems: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          category: { type: "string" },
          approximateColor: { type: "string" },
          approximateMaterial: { type: "string" },
          matchedAssetId: { type: "string" },
          confidence: { type: "string", enum: ["detected", "estimated"] }
        },
        required: ["label", "category", "confidence"]
      }
    },
    architecturalFeatures: { type: "array", items: { type: "string" } },
    cornersVisible: { type: "integer" },
    summary: { type: "string" },
    uncertaintyWarnings: { type: "array", items: { type: "string" } },
    dimensionConfirmationNeeded: { type: "boolean" }
  },
  required: ["roomType", "dimensions", "walls", "floor", "ceiling", "lighting", "openings", "detectedItems", "summary"]
};
var PHOTO_GENERATE_INSTRUCTION = `You are the lead 3D spatial designer inside GRUHABUDDY.
Given a verified room analysis (with dimensions and preserved doors/windows) and the user's design requirements, produce an ACTUAL EDITABLE 3D ROOM SPECIFICATION as JSON using ONLY real assetId values from the catalog below.

Coordinate system:
- Room floor center is (0, 0, 0). X goes from -width/2 (west) to +width/2 (east). Z goes from -length/2 (north) to +length/2 (south). Y is vertical (0 = floor).
- Do NOT place large furniture directly in front of doors (leave >= 1.0m swing/walkway clearance) or blocking tall windows.
- Place sofas facing the focal wall/TV/coffee table, rugs beneath seating/beds (scale appropriately), side tables beside sofas/beds, dining chairs tucked around dining tables, wall art near a wall (e.g. z \u2248 -length/2 + 0.08 or x \u2248 \xB1width/2), chandeliers/pendants centered over seating/dining zones.
- Honor the user's style, colours, materials, budget, and preserve/remove instructions.
- Every item must use an exact assetId string from the catalog below. Never invent asset IDs.

Available floor materials: ${VALID_FLOORS}
Available wall finishes: ${VALID_WALLS}
Available lighting presets: ${VALID_LIGHTS}
Available ceiling finishes: matte_white, warm_plaster, oak_slats, dark_charcoal
Available 3D catalog assets (exact assetId | dims | price):
${VALID_ASSETS_SUMMARY}`;
var PHOTO_GENERATE_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    roomType: {
      type: "string",
      enum: ["living", "bedroom", "kitchen", "dining", "bathroom", "office", "study", "studio"]
    },
    rationale: { type: "string" },
    budgetNote: { type: "string" },
    surfaces: {
      type: "object",
      properties: {
        wallColor: { type: "string" },
        wallFinish: { type: "string" },
        wallSurfaceType: {
          type: "string",
          enum: ["plaster", "wallpaper", "marble", "stone", "wood", "tiles", "concrete"]
        },
        wallRoughness: { type: "number" },
        walls: {
          type: "object",
          properties: {
            north: { type: "object", properties: { color: { type: "string" }, surfaceType: { type: "string" }, roughness: { type: "number" } } },
            south: { type: "object", properties: { color: { type: "string" }, surfaceType: { type: "string" }, roughness: { type: "number" } } },
            east: { type: "object", properties: { color: { type: "string" }, surfaceType: { type: "string" }, roughness: { type: "number" } } },
            west: { type: "object", properties: { color: { type: "string" }, surfaceType: { type: "string" }, roughness: { type: "number" } } }
          }
        },
        floorMaterial: { type: "string" },
        floorColorTint: { type: "string" },
        floorRoughness: { type: "number" },
        ceilingFinish: { type: "string" },
        ceilingColor: { type: "string" }
      },
      required: ["wallColor", "floorMaterial", "ceilingFinish"]
    },
    lighting: {
      type: "object",
      properties: {
        preset: { type: "string" },
        brightness: { type: "number" },
        exposure: { type: "number" },
        warmth: { type: "number" }
      },
      required: ["preset"]
    },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          assetId: { type: "string" },
          variantId: { type: "string" },
          x: { type: "number" },
          y: { type: "number" },
          z: { type: "number" },
          rotationY: { type: "number" },
          scale: { type: "number" },
          color: { type: "string" },
          secondaryColor: { type: "string" },
          materialType: {
            type: "string",
            enum: ["default", "fabric", "leather", "velvet", "wood", "metal", "glass"]
          }
        },
        required: ["assetId", "x", "z"]
      }
    }
  },
  required: ["name", "roomType", "rationale", "surfaces", "lighting", "items"]
};
async function startServer() {
  const app = express();
  app.use(express.json({ limit: "16mb" }));
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      aiConfigured: Boolean(getGeminiClient())
    });
  });
  app.post("/api/ai-design", async (req, res) => {
    const { prompt, scene } = req.body ?? {};
    if (typeof prompt !== "string" || prompt.trim().length === 0) {
      res.status(400).json({ error: "Please enter a design instruction." });
      return;
    }
    if (prompt.trim().length > 800) {
      res.status(400).json({ error: "Please keep your design request under 800 characters." });
      return;
    }
    if (!scene || !scene.dimensions || !Array.isArray(scene.items)) {
      res.status(400).json({ error: "Current 3D room state is missing or invalid." });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "The AI Design Assistant requires a configured GEMINI_API_KEY in Settings > Secrets. All manual 3D room editing, materials, lighting, and asset placement remain fully available."
      });
      return;
    }
    const sceneDigest = {
      name: scene.name,
      roomType: scene.roomType,
      dimensions: scene.dimensions,
      openings: scene.openings,
      surfaces: scene.surfaces,
      lighting: scene.lighting,
      items: scene.items.map((item) => ({
        id: item.id,
        assetId: item.assetId,
        name: item.name,
        category: item.category,
        x: Number(item.position.x.toFixed(2)),
        z: Number(item.position.z.toFixed(2)),
        width: item.dimensions.width,
        depth: item.dimensions.depth,
        rotationY: Number(item.rotationY.toFixed(2)),
        scale: item.scale,
        color: item.color,
        priceUsd: item.customPriceUsd ?? item.priceUsd,
        ...item.locked ? { locked: true } : {},
        ...item.hidden ? { hidden: true } : {}
      }))
    };
    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction: DESIGN_SYSTEM_INSTRUCTION,
        input: `Current 3D room state:
${JSON.stringify(sceneDigest)}

User request:
${prompt.trim()}`,
        store: false,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: RESPONSE_SCHEMA
        }
      });
      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "AI assistant returned an empty response. Please try again." });
        return;
      }
      const parsed = JSON.parse(rawText);
      const validCommands = [];
      if (Array.isArray(parsed.commands)) {
        for (const candidate of parsed.commands) {
          const validated = validateDesignCommand(candidate);
          if (validated) validCommands.push(validated);
        }
      }
      res.json({
        message: typeof parsed.message === "string" ? parsed.message : "Updated your 3D room.",
        budgetNote: typeof parsed.budgetNote === "string" ? parsed.budgetNote : void 0,
        commands: validCommands,
        rejectedCount: Array.isArray(parsed.commands) ? parsed.commands.length - validCommands.length : 0
      });
    } catch (err) {
      const status = err?.status ?? 500;
      const errMsg = err instanceof Error ? err.message : "Unexpected AI service error.";
      if (status === 429) {
        res.status(429).json({
          error: "AI quota reached. You can check your API key tier in Settings > Secrets and try again."
        });
        return;
      }
      if (status === 400 || status === 403) {
        res.status(status).json({
          error: "Please check your configured API key in Settings > Secrets."
        });
        return;
      }
      console.error("AI design error:", errMsg);
      res.status(502).json({ error: "Unable to reach the AI Design Assistant right now. Please try again." });
    }
  });
  app.post("/api/photo-analyze", async (req, res) => {
    const body = req.body ?? {};
    const validated = validateImagePayload(body.images);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Photo-to-3D vision analysis requires a configured GEMINI_API_KEY in Settings > Secrets."
      });
      return;
    }
    const userDims = body.optionalDimensions && typeof body.optionalDimensions === "object" ? {
      width: Number(body.optionalDimensions.width) || void 0,
      length: Number(body.optionalDimensions.length) || void 0,
      height: Number(body.optionalDimensions.height) || void 0
    } : void 0;
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 600) : "";
    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction: PHOTO_ANALYSIS_INSTRUCTION,
        input: [
          ...validated.images.map((img) => ({
            type: "image",
            mime_type: img.mime_type,
            data: img.data
          })),
          {
            type: "text",
            text: `Analyse these ${validated.images.length} room photograph(s).
User-provided dimensions (meters, override estimates if present): ${JSON.stringify(userDims ?? {})}
Additional notes: ${notes || "None"}`
          }
        ],
        store: false,
        generation_config: { thinking_level: "low" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: PHOTO_ANALYSIS_SCHEMA
        }
      });
      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Vision analysis returned an empty response. Please try again." });
        return;
      }
      const parsed = JSON.parse(rawText);
      const analysis = sanitizePhotoAnalysis(parsed, userDims);
      res.json({ analysis });
    } catch (err) {
      const status = err?.status ?? 500;
      const errMsg = err instanceof Error ? err.message : "Unexpected vision analysis error.";
      if (status === 429) {
        res.status(429).json({
          error: "AI quota reached. Please check your API key tier in Settings > Secrets and try again."
        });
        return;
      }
      if (status === 400 || status === 403) {
        res.status(status).json({
          error: "Please check your configured API key in Settings > Secrets."
        });
        return;
      }
      console.error("Photo analysis error:", errMsg);
      res.status(502).json({ error: "Unable to analyse the uploaded photograph(s) right now." });
    }
  });
  app.post("/api/photo-generate-scene", async (req, res) => {
    const body = req.body ?? {};
    if (!body.analysis || !body.analysis.dimensions || !Array.isArray(body.analysis.openings)) {
      res.status(400).json({ error: "Verified room analysis is required before generating the 3D scene." });
      return;
    }
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Photo-to-3D scene generation requires a configured GEMINI_API_KEY in Settings > Secrets."
      });
      return;
    }
    const safeAnalysis = sanitizePhotoAnalysis(body.analysis, {
      width: body.analysis.dimensions.width,
      length: body.analysis.dimensions.length,
      height: body.analysis.dimensions.height
    });
    safeAnalysis.openings = body.analysis.openings;
    safeAnalysis.detectedItems = Array.isArray(body.analysis.detectedItems) ? body.analysis.detectedItems : safeAnalysis.detectedItems;
    const reqInfo = body.requirements ?? {
      instructions: "",
      roomType: "auto",
      style: "Modern Luxury",
      preferredColors: "",
      furniturePreferences: "",
      materialPreferences: "",
      preserveItems: "",
      removeItems: ""
    };
    const optionalImages = Array.isArray(body.images) && body.images.length > 0 ? validateImagePayload(body.images.slice(0, 2)) : null;
    const promptText = `Verified Room Analysis (JSON):
${JSON.stringify(safeAnalysis)}

User Design Requirements:
${JSON.stringify(reqInfo)}

Design a cohesive, well-proportioned, genuinely editable 3D room inside these exact dimensions (${safeAnalysis.dimensions.width}m \xD7 ${safeAnalysis.dimensions.length}m \xD7 ${safeAnalysis.dimensions.height}m) without blocking doors or windows. Select between 6 and 16 complementary real catalog assets.`;
    try {
      const inputBlocks = [];
      if (optionalImages && optionalImages.ok) {
        for (const img of optionalImages.images) {
          inputBlocks.push({ type: "image", mime_type: img.mime_type, data: img.data });
        }
      }
      inputBlocks.push({ type: "text", text: promptText });
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction: PHOTO_GENERATE_INSTRUCTION,
        input: inputBlocks,
        store: false,
        generation_config: { thinking_level: "medium" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: PHOTO_GENERATE_SCHEMA
        }
      });
      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "3D scene generator returned an empty response. Please try again." });
        return;
      }
      const parsed = JSON.parse(rawText);
      const result = buildEditableSceneFromPhotoSpec(
        parsed,
        safeAnalysis,
        `Redesigned ${safeAnalysis.roomType[0].toUpperCase()}${safeAnalysis.roomType.slice(1)} Room`
      );
      res.json(result);
    } catch (err) {
      const status = err?.status ?? 500;
      const errMsg = err instanceof Error ? err.message : "Unexpected 3D generation error.";
      if (status === 429) {
        res.status(429).json({
          error: "AI quota reached. Please check your API key tier in Settings > Secrets and try again."
        });
        return;
      }
      if (status === 400 || status === 403) {
        res.status(status).json({
          error: "Please check your configured API key in Settings > Secrets."
        });
        return;
      }
      console.error("Photo generate scene error:", errMsg);
      res.status(502).json({ error: "Unable to generate the 3D room right now. Please try again." });
    }
  });
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GRUHABUDDY server running on http://localhost:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
