import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import os from "os";

function resolveDataDir(): string {
  const localDir = path.join(process.cwd(), "data");
  try {
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
    fs.accessSync(localDir, fs.constants.W_OK);
    return localDir;
  } catch {
    const tmpDir = path.join(os.tmpdir(), "lumina-dental-data");
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }
    return tmpDir;
  }
}

const DATA_DIR = resolveDataDir();
const DB_PATH = path.join(DATA_DIR, "clinic.db");

let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!dbInstance) {
    dbInstance = new Database(DB_PATH);
    dbInstance.pragma("journal_mode = WAL");
    dbInstance.pragma("busy_timeout = 5000");
    dbInstance.pragma("foreign_keys = ON");
    initializeSchema(dbInstance);
  }
  return dbInstance;
}

function initializeSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS clinic_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      short_description TEXT NOT NULL,
      full_description TEXT NOT NULL,
      price_from INTEGER NOT NULL,
      price_to INTEGER NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 45,
      icon_name TEXT NOT NULL DEFAULT 'Sparkles',
      featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS dentists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialty TEXT NOT NULL,
      qualifications TEXT NOT NULL,
      experience_years INTEGER NOT NULL DEFAULT 5,
      bio TEXT NOT NULL,
      image_url TEXT NOT NULL,
      available_days TEXT NOT NULL DEFAULT '[1,2,3,4,5]'
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_ref TEXT UNIQUE NOT NULL,
      service_id INTEGER NOT NULL,
      dentist_id INTEGER,
      appointment_date TEXT NOT NULL,
      appointment_time TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      patient_email TEXT NOT NULL,
      patient_phone TEXT NOT NULL,
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (service_id) REFERENCES services(id)
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_first_name TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      quote TEXT NOT NULL,
      is_sample INTEGER NOT NULL DEFAULT 1,
      published INTEGER NOT NULL DEFAULT 1
    );
  `);

  const settingsCount = db
    .prepare("SELECT COUNT(*) as count FROM clinic_settings")
    .get() as { count: number };

  if (settingsCount.count === 0) {
    seedDatabase(db);
  }
}

function seedDatabase(db: Database.Database) {
  const insertSetting = db.prepare(
    "INSERT OR IGNORE INTO clinic_settings (key, value) VALUES (?, ?)"
  );
  const defaultSettings: Record<string, string> = {
    clinic_name: "Lumina Dental Studio",
    tagline: "Modern, Personalized Dental Care",
    city: "New Jersey",
    state: "NJ",
    address: "New Jersey, NJ",
    phone: "(551) 758-9472",
    whatsapp_number: "15517589472",
    email: "care@luminadentalstudio.com",
    hours_mon_thu: "8:00 AM – 6:00 PM",
    hours_fri: "8:00 AM – 4:00 PM",
    hours_sat: "9:00 AM – 2:00 PM",
    hours_sun: "Closed (Emergency On-Call)",
    hero_headline: "Your Smile Deserves Exceptional Care.",
    hero_subheadline:
      "Experience comfortable, personalized dental care with a team dedicated to keeping your smile healthy, confident, and beautiful.",
    cta_headline: "Ready to Love Your Smile Again?",
    cta_subheadline:
      "Your journey to a healthier, more confident smile starts here.",
  };

  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }

  const insertService = db.prepare(`
    INSERT INTO services (slug, name, category, short_description, full_description, price_from, price_to, duration_minutes, icon_name, featured, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const services = [
    [
      "general-dentistry",
      "General Dentistry",
      "Preventive & General",
      "Comprehensive oral health care including exams, digital X-rays, and preventive treatments.",
      "Our general dentistry services focus on preserving your natural teeth and supporting lifelong oral health through thorough diagnostics, gentle cleanings, and personalized preventive care plans.",
      120,
      350,
      45,
      "Stethoscope",
      1,
      1,
    ],
    [
      "cosmetic-dentistry",
      "Cosmetic Dentistry",
      "Cosmetic",
      "Tailored aesthetic treatments designed to brighten, balance, and enhance your natural smile.",
      "From subtle enamel contouring to full smile makeovers, our cosmetic dentistry combines artistry with digital smile design to achieve natural-looking, harmonious results.",
      450,
      2500,
      60,
      "Sparkles",
      1,
      2,
    ],
    [
      "teeth-whitening",
      "Teeth Whitening",
      "Cosmetic",
      "Safe, dentist-supervised in-office and take-home whitening for noticeably brighter teeth.",
      "Lift years of coffee, tea, and everyday staining with our enamel-safe professional whitening systems, delivering predictable brightness with minimal sensitivity.",
      299,
      650,
      60,
      "Sun",
      1,
      3,
    ],
    [
      "dental-implants",
      "Dental Implants",
      "Restorative",
      "Permanent, natural-looking tooth replacements that restore full chewing strength and confidence.",
      "Using 3D CBCT-guided placement and biocompatible titanium posts, our dental implants integrate seamlessly with your jawbone to support custom porcelain crowns.",
      2800,
      5500,
      90,
      "ShieldCheck",
      1,
      4,
    ],
    [
      "dental-veneers",
      "Dental Veneers",
      "Cosmetic",
      "Ultra-thin porcelain shells crafted to refine tooth shape, color, and symmetry.",
      "Custom-shaded porcelain veneers correct chips, gaps, and deep discoloration while preserving healthy tooth structure for a radiant, natural smile.",
      1100,
      2400,
      75,
      "Gem",
      1,
      5,
    ],
    [
      "dental-crowns",
      "Dental Crowns",
      "Restorative",
      "Durable, tooth-colored ceramic crowns that protect and restore damaged teeth.",
      "Our precision-milled ceramic and zirconia crowns restore strength, function, and aesthetics to cracked, worn, or root-canal-treated teeth.",
      1100,
      1950,
      60,
      "Crown",
      0,
      6,
    ],
    [
      "root-canal-treatment",
      "Root Canal Treatment",
      "Restorative",
      "Gentle endodontic therapy to relieve tooth pain and save your natural tooth.",
      "Modern rotary endodontics and effective local anesthesia make root canal therapy comfortable and efficient, eliminating infection while preserving your natural tooth.",
      850,
      1600,
      75,
      "HeartPulse",
      0,
      7,
    ],
    [
      "orthodontics",
      "Orthodontics",
      "Orthodontics",
      "Comprehensive bite and alignment solutions for teens and adults.",
      "We evaluate jaw alignment and tooth positioning using digital 3D scans to create efficient, comfortable orthodontic plans for lasting bite health.",
      3500,
      6800,
      45,
      "SlidersHorizontal",
      0,
      8,
    ],
    [
      "invisalign",
      "Invisalign",
      "Orthodontics",
      "Discreet, removable clear aligners custom-engineered for predictable tooth movement.",
      "Straighten your teeth without metal brackets. Our digital iTero scanning maps your custom Invisalign aligner series for comfortable, virtually invisible orthodontic care.",
      3800,
      6500,
      45,
      "Smile",
      1,
      9,
    ],
    [
      "dental-bridges",
      "Dental Bridges",
      "Restorative",
      "Fixed porcelain restorations that seamlessly bridge the gap of one or more missing teeth.",
      "Custom-crafted dental bridges restore your bite alignment, prevent neighboring teeth from shifting, and blend naturally with your surrounding smile.",
      2200,
      4500,
      60,
      "Layers",
      0,
      10,
    ],
    [
      "tooth-extractions",
      "Tooth Extractions",
      "Oral Surgery & Emergency",
      "Comfortable, atraumatic tooth removal when a tooth cannot be saved.",
      "Performed with gentle techniques and tailored comfort options, our extractions prioritize fast healing and clear post-operative guidance.",
      220,
      550,
      45,
      "Shield",
      0,
      11,
    ],
    [
      "wisdom-teeth-removal",
      "Wisdom Teeth Removal",
      "Oral Surgery & Emergency",
      "Safe evaluation and removal of impacted or crowded third molars.",
      "Using 3D panoramic imaging, we plan wisdom teeth extractions to protect surrounding nerves and minimize recovery time.",
      350,
      850,
      60,
      "Activity",
      0,
      12,
    ],
    [
      "dental-fillings",
      "Dental Fillings",
      "Preventive & General",
      "Mercury-free, tooth-colored composite fillings that blend invisibly with your enamel.",
      "We gently remove decay and restore your tooth with durable, BPA-free composite resin matched precisely to your natural tooth shade.",
      180,
      420,
      45,
      "CheckCircle2",
      0,
      13,
    ],
    [
      "gum-disease-treatment",
      "Gum Disease Treatment",
      "Preventive & General",
      "Targeted periodontal therapy to halt gum inflammation and protect supporting bone.",
      "From deep scaling and root planing to ongoing periodontal maintenance, we treat gingivitis and periodontitis gently to safeguard your gums and overall health.",
      280,
      1200,
      60,
      "Droplets",
      0,
      14,
    ],
    [
      "pediatric-dentistry",
      "Pediatric Dentistry",
      "Preventive & General",
      "Warm, kid-friendly dental visits that build lifelong positive habits.",
      "Our gentle team welcomes children with patience, preventive sealants, fluoride treatments, and age-appropriate education in a calm environment.",
      110,
      300,
      40,
      "Baby",
      0,
      15,
    ],
    [
      "emergency-dental-care",
      "Emergency Dental Care",
      "Oral Surgery & Emergency",
      "Same-day urgent appointments for toothaches, broken teeth, or dental trauma.",
      "Dental emergencies can't wait. We reserve daily slots for urgent pain relief, lost crowns, chipped teeth, and swelling.",
      150,
      600,
      45,
      "AlertCircle",
      1,
      16,
    ],
    [
      "dentures",
      "Dentures",
      "Restorative",
      "Custom full and partial dentures engineered for natural comfort and clear speech.",
      "Modern lightweight dentures and implant-supported overdentures restore facial support, chewing comfort, and a natural-looking smile.",
      1400,
      3800,
      60,
      "Award",
      0,
      17,
    ],
    [
      "dental-cleaning-and-examination",
      "Dental Cleaning and Examination",
      "Preventive & General",
      "Thorough plaque and tartar removal paired with a complete oral health checkup.",
      "Routine hygiene visits keep your gums healthy, polish away surface stains, and allow early detection of cavities or bite changes.",
      130,
      260,
      45,
      "Sparkle",
      1,
      18,
    ],
  ];

  for (const s of services) {
    insertService.run(...s);
  }

  const insertDentist = db.prepare(`
    INSERT INTO dentists (name, specialty, qualifications, experience_years, bio, image_url, available_days)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertDentist.run(
    "Dr. [Dentist Name Placeholder 1]",
    "General & Cosmetic Dentistry",
    "DDS, FAGD (Editable Placeholder)",
    12,
    "Dedicated to conservative, patient-centered care with a focus on digital smile design and comfortable restorative dentistry. Replace this sample bio in the Admin Dashboard.",
    "/images/dentist-placeholder-1.jpg",
    "[1,2,3,4,5]"
  );

  insertDentist.run(
    "Dr. [Dentist Name Placeholder 2]",
    "Implant & Restorative Dentistry",
    "DMD, MS (Editable Placeholder)",
    10,
    "Specializes in 3D-guided dental implants, full-mouth rehabilitation, and gentle oral surgery. Replace this sample bio in the Admin Dashboard.",
    "/images/dentist-placeholder-2.jpg",
    "[1,2,3,4,5,6]"
  );

  const insertTestimonial = db.prepare(`
    INSERT INTO testimonials (patient_first_name, rating, quote, is_sample, published)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertTestimonial.run(
    "Sarah M. (Sample)",
    5,
    "The calmest dental visit I have ever had. Everything was explained clearly, and the online booking took less than two minutes.",
    1,
    1
  );
  insertTestimonial.run(
    "David R. (Sample)",
    5,
    "Modern technology, zero rush, and transparent pricing before any treatment began. Truly feels like a boutique hospitality experience.",
    1,
    1
  );
  insertTestimonial.run(
    "Emily K. (Sample)",
    5,
    "I came in for an emergency chipped tooth and was seen the same afternoon. The repair is completely invisible.",
    1,
    1
  );
}

export interface ClinicSettings {
  clinic_name: string;
  tagline: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  whatsapp_number: string;
  email: string;
  hours_mon_thu: string;
  hours_fri: string;
  hours_sat: string;
  hours_sun: string;
  hero_headline: string;
  hero_subheadline: string;
  cta_headline: string;
  cta_subheadline: string;
}

export function getClinicSettings(): ClinicSettings {
  const db = getDb();
  const rows = db
    .prepare("SELECT key, value FROM clinic_settings")
    .all() as { key: string; value: string }[];
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map as unknown as ClinicSettings;
}

export interface Service {
  id: number;
  slug: string;
  name: string;
  category: string;
  short_description: string;
  full_description: string;
  price_from: number;
  price_to: number;
  duration_minutes: number;
  icon_name: string;
  featured: number;
  sort_order: number;
}

export interface Dentist {
  id: number;
  name: string;
  specialty: string;
  qualifications: string;
  experience_years: number;
  bio: string;
  image_url: string;
  available_days: string;
}

export interface Testimonial {
  id: number;
  patient_first_name: string;
  rating: number;
  quote: string;
  is_sample: number;
  published: number;
}

export interface Appointment {
  id: number;
  booking_ref: string;
  service_id: number;
  service_name?: string;
  dentist_id: number | null;
  dentist_name?: string | null;
  appointment_date: string;
  appointment_time: string;
  patient_name: string;
  patient_email: string;
  patient_phone: string;
  notes: string;
  status: string;
  created_at: string;
}
